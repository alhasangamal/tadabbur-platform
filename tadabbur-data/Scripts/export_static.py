"""Write the read-only API data to tadabbur-ui/public/data/.

The site reads these files instead of asking the API, so pages open at once even
when the API host has put the server to sleep. Run it again after changing the
surahs, topics or graph, then commit the result:

    python export_static.py
"""
import json
import shutil
from collections import defaultdict
from pathlib import Path

from main import get_all_surahs, get_graph_data, pg_cursor

OUT = Path(__file__).resolve().parents[2] / "tadabbur-ui" / "public" / "data"


def write(name, data):
    path = OUT / name
    path.parent.mkdir(parents=True, exist_ok=True)
    path.write_text(json.dumps(data, ensure_ascii=False, separators=(",", ":")), encoding="utf-8", newline="")


def load_topics_and_verses():
    with pg_cursor() as cur:
        cur.execute("""
            SELECT ssv.subtopic_id, v.ayah_key
            FROM surah_subtopic_verses ssv
            JOIN verses v ON v.id = ssv.verse_id
            ORDER BY v.surah_id, v.ayah_number
        """)
        verses_of = defaultdict(list)
        for topic_id, ayah_key in cur.fetchall():
            verses_of[topic_id].append(ayah_key)

        cur.execute("""
            SELECT st.surah_number, ss.id, ss.subtopic_title_ar, ss.verses_raw
            FROM surah_topics st
            JOIN surah_subtopics ss ON st.id = ss.surah_topic_id
            ORDER BY st.surah_number, ss.subtopic_order
        """)
        topics = defaultdict(list)
        for surah, topic_id, title, verses_range in cur.fetchall():
            topics[surah].append({
                "id": topic_id, "title_ar": title, "verses_range": verses_range, "verses": verses_of[topic_id],
            })

        cur.execute("SELECT ayah_key, text_uthmani FROM verses ORDER BY surah_id, ayah_number")
        verses = defaultdict(dict)
        for ayah_key, text in cur.fetchall():
            verses[int(ayah_key.split(":")[0])][ayah_key] = text
    return topics, verses


def export():
    # Read and check everything first, so a failure leaves the current files alone
    surahs, graph = get_all_surahs(), get_graph_data()
    topics, verses = load_topics_and_verses()
    if len(surahs) != 114 or len(verses) != 114 or not graph["nodes"]:
        raise SystemExit("Incomplete data; nothing was written")

    if OUT.exists():
        shutil.rmtree(OUT)
    write("surahs.json", surahs)
    write("graph.json", graph)
    for surah in surahs:
        number = surah["id"]
        write(f"surahs/{number}.json", {"topics": topics[number], "verses": verses[number]})
    print(f"{len(surahs)} surahs, {sum(map(len, topics.values()))} topics, "
          f"{sum(map(len, verses.values()))} verses, {len(graph['links'])} relations")


if __name__ == "__main__":
    export()
