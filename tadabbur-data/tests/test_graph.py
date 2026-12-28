"""Run from tadabbur-data:  python -m unittest discover tests"""
import sys
import unittest
from pathlib import Path
from unittest.mock import MagicMock, patch

sys.path.insert(0, str(Path(__file__).resolve().parent.parent / "Scripts"))

import main  # noqa: E402
from fastapi import HTTPException  # noqa: E402
from neo4j.exceptions import ServiceUnavailable  # noqa: E402


class GraphWithoutNeo4j(unittest.TestCase):
    def setUp(self):
        patcher = patch.object(main, "get_neo4j_driver", return_value=None)
        patcher.start()
        self.addCleanup(patcher.stop)

    def test_graph_is_complete_and_consistent(self):
        graph = main.get_graph_data()
        ids = {n["id"] for n in graph["nodes"]}
        self.assertEqual(len(graph["links"]), 1506)
        self.assertEqual(len(ids), len(graph["nodes"]))
        for link in graph["links"]:
            self.assertIn(link["source"], ids)
            self.assertIn(link["target"], ids)
            self.assertTrue(link["label"])

    def test_neighbours_all_touch_the_entity(self):
        relations = main.get_entity_neighbors("adam")["relations"]
        self.assertTrue(relations)
        for r in relations:
            self.assertIn("adam", (r["source_slug"], r["target_slug"]))

    def test_entity_lookup_search_and_verses(self):
        self.assertEqual(main.get_entity_details("adam")["entity"]["name_ar"], "آدم")
        self.assertFalse(main.get_entity_details("no-such")["found"])
        self.assertIn("adam", [e["slug"] for e in main.search_entities("ADAM")["items"]])
        self.assertTrue(main.get_entity_verses("allah")["verses"])
        self.assertEqual(main.get_entity_verses_by_slug("no-such")["verses"], [])

    def test_shortest_path(self):
        path = main.get_shortest_path("adam", "allah")
        self.assertTrue(path["path_found"])
        self.assertEqual((path["nodes"][0]["slug"], path["nodes"][-1]["slug"]), ("adam", "allah"))
        self.assertEqual(len(path["relationships"]), len(path["nodes"]) - 1)
        self.assertEqual(len(main.get_shortest_path("adam", "adam")["nodes"]), 1)
        self.assertFalse(main.get_shortest_path("adam", "no-such")["path_found"])


class Failures(unittest.TestCase):
    def test_query_failure_falls_back_to_csv(self):
        driver = MagicMock()
        driver.session.return_value.__enter__.return_value.run.side_effect = ServiceUnavailable("down")
        with patch.object(main, "get_neo4j_driver", return_value=driver), \
             patch.object(main, "_neo4j_retry_at", 0.0), patch.object(main, "_neo4j_driver", driver):
            self.assertEqual(len(main.get_graph_data()["links"]), 1506)

    def test_postgres_connection_closed_when_query_fails(self):
        conn = MagicMock()
        with patch.dict(main.os.environ, {"DATABASE_URL": "x"}), \
             patch.object(main.psycopg2, "connect", return_value=conn):
            with self.assertRaises(ValueError):
                with main.pg_cursor():
                    raise ValueError
        conn.close.assert_called_once()

    def test_missing_postgres_is_503(self):
        with patch.dict(main.os.environ):
            main.os.environ.pop("DATABASE_URL", None)
            with self.assertRaises(HTTPException) as ctx:
                main.get_surahs_map()
        self.assertEqual(ctx.exception.status_code, 503)


if __name__ == "__main__":
    unittest.main()
