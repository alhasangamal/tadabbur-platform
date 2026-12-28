from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from neo4j import GraphDatabase
from neo4j.exceptions import DriverError, Neo4jError
import psycopg2
import os
import threading
import time
import smtplib
import re
from collections import deque
from email.message import EmailMessage
from email.utils import formataddr
from contextlib import contextmanager
from pathlib import Path
from pydantic import BaseModel, Field
from dotenv import load_dotenv

from graph_store import get_store

# SMTP settings live in Scripts/.env, database settings in tadabbur-data/.env
SCRIPTS_DIR = Path(__file__).resolve().parent
load_dotenv(SCRIPTS_DIR / ".env")
load_dotenv(SCRIPTS_DIR.parent / ".env")


app = FastAPI(title="Tadabbur Graph API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.add_middleware(GZipMiddleware, minimum_size=1000)

# Neo4j is optional: when it is not configured, unreachable or empty, the graph
# endpoints are served from the CSV files (see graph_store.py).
NEO4J_RETRY_SECONDS = 300
_neo4j_lock = threading.Lock()
_neo4j_driver = None
_neo4j_retry_at = 0.0


def get_neo4j_driver():
    """Return a working driver or None, retrying a failed connection every few minutes."""
    global _neo4j_driver, _neo4j_retry_at
    uri, password = os.getenv("NEO4J_URI"), os.getenv("NEO4J_PASSWORD")
    if not uri or not password:
        return None
    if _neo4j_driver or time.monotonic() < _neo4j_retry_at:
        return _neo4j_driver
    # One request tries to connect; the others use the CSV data meanwhile.
    if not _neo4j_lock.acquire(blocking=False):
        return None
    driver = None
    try:
        driver = GraphDatabase.driver(
            uri,
            auth=(os.getenv("NEO4J_USER", "neo4j"), password),
            connection_timeout=5,
            connection_acquisition_timeout=10,
            max_transaction_retry_time=5,
        )
        with driver.session() as session:
            if not session.run("MATCH (e:Entity) RETURN 1 AS ok LIMIT 1").single():
                raise ValueError("the database has no entities")
        _neo4j_driver = driver
        print("Connected to Neo4j successfully")
    except (Neo4jError, DriverError, ValueError, OSError) as e:
        print(f"Neo4j unavailable, using CSV graph data: {e}")
        if driver:
            driver.close()
        _neo4j_retry_at = time.monotonic() + NEO4J_RETRY_SECONDS
    finally:
        _neo4j_lock.release()
    return _neo4j_driver


def neo4j_rows(query, **params):
    """Run a query and return its rows, or None when Neo4j cannot answer."""
    global _neo4j_driver, _neo4j_retry_at
    driver = get_neo4j_driver()
    if not driver:
        return None
    try:
        with driver.session() as session:
            return [record.data() for record in session.run(query, **params)]
    except (Neo4jError, DriverError, OSError) as e:
        print(f"Neo4j query failed, using CSV graph data: {e}")
        _neo4j_driver = None
        _neo4j_retry_at = time.monotonic() + NEO4J_RETRY_SECONDS
        return None


# PostgreSQL
@contextmanager
def pg_cursor():
    """Yield a cursor and always close its connection, even when a query fails."""
    try:
        conn = psycopg2.connect(os.environ["DATABASE_URL"], connect_timeout=10)
    except (KeyError, psycopg2.OperationalError) as e:
        print(f"PostgreSQL unavailable: {type(e).__name__}: {e}")
        raise HTTPException(status_code=503, detail="Database connection not available") from e
    try:
        with conn.cursor() as cur:
            yield cur
    finally:
        conn.close()


class ContactMessage(BaseModel):
    type: str = Field("general", max_length=30)
    name: str = Field("", max_length=100)
    email: str = Field("", max_length=254)
    page: str = Field("", max_length=200)
    message: str = Field(max_length=5000)


# Protects the inbox (and the SMTP quota) from being flooded through the form.
CONTACT_WINDOW_SECONDS = 3600
CONTACT_MAX_PER_IP = 5
CONTACT_MAX_TOTAL = 40
_contact_lock = threading.Lock()
_contact_log = deque()  # (time, ip) of the messages accepted in the last window


def allow_contact(ip: str) -> bool:
    now = time.monotonic()
    with _contact_lock:
        while _contact_log and now - _contact_log[0][0] > CONTACT_WINDOW_SECONDS:
            _contact_log.popleft()
        from_ip = sum(1 for _, sender in _contact_log if sender == ip)
        if from_ip >= CONTACT_MAX_PER_IP or len(_contact_log) >= CONTACT_MAX_TOTAL:
            return False
        _contact_log.append((now, ip))
        return True


def send_contact_email(payload: ContactMessage):
    smtp_host = os.getenv("SMTP_HOST")
    smtp_port = int(os.getenv("SMTP_PORT", "587"))
    smtp_username = os.getenv("SMTP_USERNAME")
    smtp_password = os.getenv("SMTP_PASSWORD")
    smtp_from_email = os.getenv("SMTP_FROM_EMAIL", smtp_username or "noreply@example.com")
    contact_email_to = os.getenv("CONTACT_EMAIL_TO", "alhasangamal19@gmail.com")
    smtp_use_tls = os.getenv("SMTP_USE_TLS", "true").lower() != "false"

    if not smtp_host or not smtp_username or not smtp_password or not contact_email_to:
        raise RuntimeError("SMTP settings are not configured")

    subject_map = {
        "bug": "بلاغ عن خطأ",
        "suggestion": "اقتراح جديد",
        "correction": "تصحيح بيانات",
        "general": "رسالة عامة",
    }
    message_type_label = subject_map.get(payload.type, payload.type or "رسالة")

    body_lines = [
        "وصلك نموذج تواصل جديد من منصة تدبر.",
        "",
        f"نوع الرسالة: {message_type_label}",
        f"الاسم: {payload.name.strip() or 'غير مذكور'}",
        f"البريد الإلكتروني: {payload.email.strip() or 'غير مذكور'}",
        f"الصفحة/القسم: {payload.page.strip() or 'غير مذكور'}",
        "",
        "نص الرسالة:",
        payload.message.strip(),
    ]

    email_message = EmailMessage()
    email_message["Subject"] = f"[منصة تدبر] {message_type_label}"
    # Sent from our own address: mail claiming to come from the visitor's domain is
    # treated as forged. Replies still go to the visitor.
    sender_name = " ".join(payload.name.split()) or "زائر منصة تدبر"
    email_message["From"] = formataddr((sender_name, smtp_from_email))
    email_message["To"] = contact_email_to
    if payload.email.strip():
        email_message["Reply-To"] = payload.email.strip()
    email_message.set_content("\n".join(body_lines))

    with smtplib.SMTP(smtp_host, smtp_port, timeout=20) as server:
        if smtp_use_tls:
            server.starttls()
        server.login(smtp_username, smtp_password)
        server.send_message(email_message)

@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/")
def root():
    return {"message": "Tadabbur Graph API is running"}


@app.post("/contact")
def submit_contact_message(payload: ContactMessage, request: Request):
    if not payload.message or not payload.message.strip():
        raise HTTPException(status_code=400, detail="الرسالة مطلوبة")
    
    if not payload.email or not payload.email.strip():
        raise HTTPException(status_code=400, detail="البريد الإلكتروني مطلوب")
        
    # Basic email regex validation
    email_regex = r'^[a-zA-Z0-9_.+-]+@[a-zA-Z0-9-]+\.[a-zA-Z0-9-.]+$'
    if not re.match(email_regex, payload.email.strip()):
        raise HTTPException(status_code=400, detail="يرجى إدخال بريد إلكتروني صحيح")

    # Behind the host's proxy the visitor's address is in X-Forwarded-For
    forwarded = request.headers.get("x-forwarded-for", "").split(",")[0].strip()
    if not allow_contact(forwarded or (request.client.host if request.client else "")):
        raise HTTPException(status_code=429, detail="أرسلت رسائل كثيرة. يرجى المحاولة بعد ساعة.")

    try:
        send_contact_email(payload)
    except RuntimeError as exc:
        print(f"Contact form unavailable: {exc}")
        raise HTTPException(status_code=503, detail="خدمة المراسلة غير متاحة حالياً") from exc
    except Exception as exc:
        print(f"Contact message failed: {type(exc).__name__}: {exc}")
        raise HTTPException(status_code=500, detail="تعذر إرسال الرسالة حالياً") from exc

    return {"success": True, "message": "Contact message sent successfully"}


@app.get("/surahs/map")
def get_surahs_map():
    with pg_cursor() as cur:
        cur.execute("SELECT surah_number, name_ar FROM surahs ORDER BY surah_number")
        rows = cur.fetchall()
    return {str(r[0]): r[1] for r in rows}


def split_theme(theme, other_names):
    """Return (theme, other_names) without the import mix-up.

    The surahs were imported with their theme stored as "other names", and some
    themes with the surah's number, name and English text in front.
    """
    theme, other_names = theme or "", other_names or ""
    if other_names and other_names.strip("' ") in theme:
        return other_names.strip("' "), ""
    return theme, other_names


@app.get("/surahs")
def get_all_surahs():
    with pg_cursor() as cur:
        cur.execute("""
            SELECT s.surah_number, s.name_ar, s.revelation_type, s.verses_count,
                   st.surah_name_en, st.main_theme_ar, st.main_theme_en,
                   s.other_names_ar, s.naming_reason_ar
            FROM surahs s
            LEFT JOIN surah_topics st ON st.surah_number = s.surah_number
            ORDER BY s.surah_number
        """)
        rows = cur.fetchall()
    
    surahs = []
    for r in rows:
        theme_ar, other_names = split_theme(r[5], r[7])
        surahs.append({
            "id": r[0],
            "name_ar": r[1],
            "revelation_type": r[2],
            "verses": r[3],
            "name_en": r[4] or f"Surah {r[0]}",
            "theme_ar": theme_ar,
            "theme_en": r[6] or "",
            "other_names": other_names,
            "naming_reason": r[8] or ""
        })
    return surahs


@app.get("/surahs/{surah_number}/topics")
def get_surah_topics(surah_number: int):
    with pg_cursor() as cur:
        cur.execute("""
            SELECT ss.id, ss.subtopic_order, ss.subtopic_title_ar, ss.subtopic_title_en, ss.verses_raw
            FROM surah_topics st
            JOIN surah_subtopics ss ON st.id = ss.surah_topic_id
            WHERE st.surah_number = %s
            ORDER BY ss.subtopic_order
        """, (surah_number,))
        rows = cur.fetchall()
    
    return {
        "surah_number": surah_number,
        "topics": [
            {
                "id": r[0],
                "order": r[1],
                "title_ar": r[2],
                "title_en": r[3] or "",
                "verses_range": r[4]
            }
            for r in rows
        ]
    }


@app.get("/verses/by-keys")
def get_verses_by_keys_simple(keys: str = Query(..., description="Comma-separated ayah keys like 2:30,7:142")):
    key_list = [k.strip() for k in keys.split(",") if k.strip()]
    if not key_list:
        return {"verses": []}

    with pg_cursor() as cur:
        cur.execute("""
            SELECT v.ayah_key, v.text_uthmani, s.name_ar AS surah_name
            FROM verses v
            JOIN surahs s ON s.id = v.surah_id
            WHERE v.ayah_key = ANY(%s)
        """, (key_list,))
        found = {r[0]: {"ayah_key": r[0], "text_uthmani": r[1], "surah_name": r[2]} for r in cur.fetchall()}

    # Keep the order the keys were asked for
    return {"verses": [found[k] for k in key_list if k in found]}


@app.get("/entities")
def list_entities(limit: int = Query(100, ge=1, le=1000), skip: int = Query(0, ge=0)):
    query = """
    MATCH (e:Entity)
    RETURN e.entity_id AS entity_id,
           e.slug AS slug,
           e.name_ar AS name_ar,
           e.name_en AS name_en,
           e.entity_type AS entity_type
    ORDER BY e.name_ar
    SKIP $skip
    LIMIT $limit
    """
    data = neo4j_rows(query, skip=skip, limit=limit)
    if data is None:
        data = get_store().list_entities(skip, limit)
    return {"count": len(data), "items": data}


@app.get("/entities/search")
def search_entities(q: str):
    query = """
    MATCH (e:Entity)
    WHERE toLower(e.slug) CONTAINS toLower($q)
       OR toLower(e.name_ar) CONTAINS toLower($q)
       OR toLower(e.name_en) CONTAINS toLower($q)
    RETURN e.entity_id AS entity_id,
           e.slug AS slug,
           e.name_ar AS name_ar,
           e.name_en AS name_en,
           e.entity_type AS entity_type
    LIMIT 50
    """
    data = neo4j_rows(query, q=q)
    if data is None:
        data = get_store().search(q)
    return {"query": q, "items": data}


@app.get("/entities/{slug}")
def get_entity_details(slug: str):
    query = """
    MATCH (e:Entity {slug:$slug})
    RETURN e.entity_id AS entity_id,
           e.slug AS slug,
           e.name_ar AS name_ar,
           e.name_en AS name_en,
           e.entity_type AS entity_type
    """
    rows = neo4j_rows(query, slug=slug)
    entity = get_store().entity(slug) if rows is None else (rows[0] if rows else None)
    if not entity:
        return {"found": False, "slug": slug}
    return {"found": True, "entity": entity}


@app.get("/entities/{slug}/verses")
def get_entity_verses(slug: str):
    query = """
    MATCH (v:Verse)-[r:MENTIONS]->(e:Entity {slug:$slug})
    RETURN v.verse_id AS verse_id,
           v.ayah_key AS ayah_key,
           r.mention_text AS mention_text,
           r.mention_type AS mention_type,
           r.confidence_score AS confidence_score
    ORDER BY v.verse_id
    LIMIT 300
    """
    data = neo4j_rows(query, slug=slug)
    if data is None:
        data = get_store().entity_verses(slug, limit=300)
    return {"slug": slug, "count": len(data), "verses": data}


@app.get("/graph/entities")
def get_all_graph_relations():
    # FIX: removed :RELATES - now matches all relationship types
    query = """
    MATCH (s:Entity)-[r]->(t:Entity)
    RETURN
        s.slug AS source_slug,
        s.name_ar AS source_name_ar,
        s.entity_type AS source_type,
        t.slug AS target_slug,
        t.name_ar AS target_name_ar,
        t.entity_type AS target_type,
        type(r) AS relation_type,
        r.source_basis AS relation_label_ar,
        r.evidence_notes AS evidence_notes
    LIMIT 2000
    """
    data = neo4j_rows(query)
    if data is None:
        data = get_store().relations()
    return {"relations": data}


@app.get("/graph/entity/{slug}")
def get_entity_neighbors(slug: str):
    # FIX: removed :RELATES - now matches all relationship types
    query = """
    MATCH (e:Entity {slug:$slug})-[r]->(x:Entity)
    RETURN
        e.slug AS source_slug,
        e.name_ar AS source_name_ar,
        x.slug AS target_slug,
        x.name_ar AS target_name_ar,
        x.entity_type AS target_type,
        type(r) AS relation_type,
        r.source_basis AS relation_label_ar,
        r.evidence_notes AS evidence_notes
    UNION
    MATCH (x:Entity)-[r]->(e:Entity {slug:$slug})
    RETURN
        x.slug AS source_slug,
        x.name_ar AS source_name_ar,
        e.slug AS target_slug,
        e.name_ar AS target_name_ar,
        x.entity_type AS target_type,
        type(r) AS relation_type,
        r.source_basis AS relation_label_ar,
        r.evidence_notes AS evidence_notes
    LIMIT 200
    """
    data = neo4j_rows(query, slug=slug)
    if data is None:
        data = get_store().relations(slug)
    return {"slug": slug, "relations": data}


@app.get("/graph/shortest-path")
def get_shortest_path(from_slug: str = Query(...), to_slug: str = Query(...)):
    query = """
    MATCH (a:Entity {slug:$from_slug}), (b:Entity {slug:$to_slug})
    MATCH p = shortestPath((a)-[*]-(b))
    RETURN [n IN nodes(p) | n {.entity_id, .slug, .name_ar, .name_en, .entity_type}] AS nodes,
           [r IN relationships(p) | {type: type(r), relation_type: r.relation_type}] AS relationships
    """
    # Cypher's shortestPath() raises when both ends are the same node
    rows = neo4j_rows(query, from_slug=from_slug, to_slug=to_slug) if from_slug != to_slug else None
    if rows is None:
        path = get_store().shortest_path(from_slug, to_slug)
        rows = [{
            "nodes": path[0],
            "relationships": [{"type": e["relation_type"], "relation_type": e["relation_type"]} for e in path[1]],
        }] if path else []

    result = rows[0] if rows else {"nodes": [], "relationships": []}
    return {"from": from_slug, "to": to_slug, "path_found": bool(rows), **result}


@app.get("/graph/entity-verses/{slug}")
def get_entity_verses_by_slug(slug: str):
    query = """
    MATCH (v:Verse)-[r:MENTIONS]->(e:Entity {slug:$slug})
    RETURN v.verse_id AS verse_id,
           v.ayah_key AS ayah_key,
           r.mention_text AS mention_text,
           r.mention_type AS mention_type,
           r.confidence_score AS confidence_score
    ORDER BY v.verse_id
    LIMIT 200
    """
    data = neo4j_rows(query, slug=slug)
    if data is None:
        data = get_store().entity_verses(slug, limit=200)
    return {"slug": slug, "verses": data}


@app.get("/graph")
def get_graph_data():
    query = """
    MATCH (s:Entity)-[r]->(t:Entity)
    RETURN
        s.slug AS source_slug, s.name_ar AS source_name_ar, s.name_en AS source_name_en, s.entity_type AS source_type,
        t.slug AS target_slug, t.name_ar AS target_name_ar, t.name_en AS target_name_en, t.entity_type AS target_type,
        r.source_basis AS relation_label_ar,
        type(r) AS relation_type,
        r.evidence_notes AS evidence_notes
    LIMIT 2000
    """
    relations = neo4j_rows(query)
    if relations is None:
        relations = get_store().relations()

    nodes = {}
    links = []
    for rel in relations:
        if not rel["source_slug"] or not rel["target_slug"]:
            continue
        for end in ("source", "target"):
            slug = rel[f"{end}_slug"]
            if slug not in nodes:
                nodes[slug] = {
                    "id": slug,
                    "label": rel[f"{end}_name_ar"] or slug,
                    "name_en": rel[f"{end}_name_en"] or "",
                    "type": rel[f"{end}_type"] or "default",
                    "x": None, "y": None,
                }
        links.append({
            "source": rel["source_slug"],
            "target": rel["target_slug"],
            "label": rel["relation_label_ar"] or rel["relation_type"] or "",
            "relation_type": rel["relation_type"],
            "evidence_notes": rel["evidence_notes"],
        })
    return {"nodes": list(nodes.values()), "links": links}


@app.get("/topics/entity/{slug}")
def get_topics_for_entity(slug: str):
    with pg_cursor() as cur:
        cur.execute("""
            SELECT st.surah_number, st.surah_name_ar, ss.subtopic_order,
                   ss.subtopic_title_ar, se.occurrence_count
            FROM subtopic_entities se
            JOIN surah_subtopics ss ON ss.id = se.subtopic_id
            JOIN surah_topics st ON st.id = ss.surah_topic_id
            JOIN entities e ON e.id = se.entity_id
            WHERE e.slug = %s
            ORDER BY se.occurrence_count DESC, st.surah_number, ss.subtopic_order
        """, (slug,))
        rows = cur.fetchall()
    return {"slug": slug, "items": [
        {"surah_number": r[0], "surah_name_ar": r[1], "subtopic_order": r[2],
         "subtopic_title_ar": r[3], "occurrence_count": r[4]} for r in rows
    ]}


@app.get("/topics/{subtopic_id}/verses")
def get_subtopic_verses(subtopic_id: int):
    with pg_cursor() as cur:
        cur.execute("""
            SELECT v.ayah_key, v.text_uthmani, v.text_simple
            FROM surah_subtopic_verses ssv
            JOIN verses v ON v.id = ssv.verse_id
            WHERE ssv.subtopic_id = %s
            ORDER BY v.surah_id, v.ayah_number
        """, (subtopic_id,))
        rows = cur.fetchall()
    return {"subtopic_id": subtopic_id, "verses": [
        {"ayah_key": r[0], "text_uthmani": r[1], "text_simple": r[2]} for r in rows
    ]}


@app.get("/verses/by-keys-full")
def get_verses_by_keys_full(keys: str = Query(...)):
    key_list = [k.strip() for k in keys.split(",") if k.strip()]
    if not key_list:
        return {"verses": []}

    with pg_cursor() as cur:
        placeholders = ",".join(["%s"] * len(key_list))
        cur.execute(f"""
            SELECT v.ayah_key, v.text_uthmani, v.text_simple, s.name_ar AS surah_name
            FROM verses v
            JOIN surahs s ON s.surah_number = v.surah_id
            WHERE v.ayah_key IN ({placeholders})
            ORDER BY v.surah_id, v.ayah_number
        """, key_list)
        rows = cur.fetchall()
    return {"verses": [
        {"ayah_key": r[0], "text_uthmani": r[1], "text_simple": r[2], "surah_name": r[3]} for r in rows
    ]}
