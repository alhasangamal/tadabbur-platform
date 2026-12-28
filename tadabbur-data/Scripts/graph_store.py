"""In-memory copy of the entity graph, read from data/raw/*.csv.

These CSVs are what Neo4j was populated from, so the API can keep serving the
graph from here whenever Neo4j is missing or unreachable. Rows use the same
keys as the Cypher queries in main.py.
"""
import csv
from collections import defaultdict, deque
from functools import lru_cache
from pathlib import Path

RAW_DIR = Path(__file__).resolve().parent.parent / "data" / "raw"


def _read(name):
    with open(RAW_DIR / name, encoding="utf-8-sig", newline="") as f:
        return list(csv.DictReader(f))


class GraphStore:
    def __init__(self):
        by_id = {}
        for row in _read("nodes.csv"):
            row["entity_id"] = int(row["entity_id"])
            by_id[row["entity_id"]] = row
        self.entities = {e["slug"]: e for e in by_id.values()}

        self.edges = []
        self.edges_of = defaultdict(list)
        for row in _read("edges.csv"):
            source = by_id.get(int(row["source_entity_id"]))
            target = by_id.get(int(row["target_entity_id"]))
            if not source or not target:
                continue
            edge = {
                "source": source,
                "target": target,
                "relation_type": row["relation_type"],
                "label": row["source_basis"],
                "evidence_notes": row["evidence_notes"],
            }
            self.edges.append(edge)
            self.edges_of[source["slug"]].append(edge)
            if target is not source:
                self.edges_of[target["slug"]].append(edge)

        self.mentions = defaultdict(list)
        for row in _read("verse_links.csv"):
            entity = by_id.get(int(row["entity_id"]))
            if entity:
                self.mentions[entity["slug"]].append({
                    "verse_id": int(row["verse_id"]),
                    "ayah_key": row["ayah_key"],
                    "mention_text": row["mention_text"],
                    "mention_type": row["mention_type"],
                    "confidence_score": row["confidence_score"],
                })
        for rows in self.mentions.values():
            rows.sort(key=lambda r: r["verse_id"])

    def list_entities(self, skip, limit):
        ordered = sorted(self.entities.values(), key=lambda e: e["name_ar"])
        return ordered[skip:skip + limit]

    def search(self, q, limit=50):
        q = q.lower()
        return [
            e for e in self.entities.values()
            if any(q in (e[field] or "").lower() for field in ("slug", "name_ar", "name_en"))
        ][:limit]

    def entity(self, slug):
        return self.entities.get(slug)

    def entity_verses(self, slug, limit):
        return self.mentions.get(slug, [])[:limit]

    def relations(self, slug=None):
        """All relations, or only those touching `slug` (outgoing first)."""
        edges = self.edges
        if slug is not None:
            edges = sorted(self.edges_of.get(slug, []), key=lambda e: e["source"]["slug"] != slug)
        return [
            {
                "source_slug": e["source"]["slug"],
                "source_name_ar": e["source"]["name_ar"],
                "source_name_en": e["source"]["name_en"],
                "source_type": e["source"]["entity_type"],
                "target_slug": e["target"]["slug"],
                "target_name_ar": e["target"]["name_ar"],
                "target_name_en": e["target"]["name_en"],
                "target_type": e["target"]["entity_type"],
                "relation_type": e["relation_type"],
                "relation_label_ar": e["label"],
                "evidence_notes": e["evidence_notes"],
            }
            for e in edges
        ]

    def shortest_path(self, from_slug, to_slug):
        """Undirected BFS. Returns (nodes, edges), or None if there is no path."""
        if from_slug not in self.entities or to_slug not in self.entities:
            return None
        came_from = {from_slug: None}
        queue = deque([from_slug])
        while queue:
            slug = queue.popleft()
            if slug == to_slug:
                break
            for edge in self.edges_of.get(slug, []):
                s, t = edge["source"]["slug"], edge["target"]["slug"]
                other = t if s == slug else s
                if other not in came_from:
                    came_from[other] = (slug, edge)
                    queue.append(other)
        if to_slug not in came_from:
            return None

        nodes, edges, slug = [self.entities[to_slug]], [], to_slug
        while came_from[slug]:
            slug, edge = came_from[slug]
            nodes.append(self.entities[slug])
            edges.append(edge)
        return nodes[::-1], edges[::-1]


@lru_cache(maxsize=1)
def get_store():
    return GraphStore()
