import tempfile
import unittest
from pathlib import Path
from unittest.mock import patch

import server


class BuyerThreads(unittest.TestCase):
    def setUp(self):
        temp = tempfile.TemporaryDirectory()
        self.addCleanup(temp.cleanup)
        db_path = patch.object(server, "DB_PATH", Path(temp.name) / "test.sqlite3")
        db_path.start()
        self.addCleanup(db_path.stop)
        self.client = server.app.test_client()

    def create_product(self, product="book"):
        result = self.client.post("/api/products", json={
            "id": product, "title": "課本", "category": "教科書", "price": 0,
            "condition": "近全新", "ownerId": "seller", "seller": "小林",
            "contact": "seller@example.test",
        })
        self.assertEqual(result.status_code, 200)

    def send(self, sender, text, product="book", **fields):
        return self.client.post(f"/api/chats/{product}", json={
            "sender_id": sender, "sender_name": sender, "body": text, **fields,
        })

    def messages(self, user, product="book", **room):
        response = self.client.get(f"/api/chats/{product}", query_string={"user_id": user, **room})
        self.assertEqual(response.status_code, 200)
        return [message["body"] for message in response.get_json()]

    def inbox(self, user):
        response = self.client.get("/api/inbox", query_string={"user_id": user})
        self.assertEqual(response.status_code, 200)
        return response.get_json()

    def test_seller_can_reply_to_one_buyer_at_a_time(self):
        server.init_db()
        self.create_product()
        self.create_product("lamp")
        self.assertEqual(self.send("a", "三點", sender_name="小江").status_code, 201)
        self.assertEqual(self.messages("b"), [])
        self.assertEqual(self.send("b", "四點").status_code, 201)
        self.assertEqual(self.send("seller", "三點可以", buyer_id="a").status_code, 201)
        self.assertEqual(self.send("a", "檯燈呢", product="lamp").status_code, 201)
        self.assertEqual(self.messages("a"), ["三點", "三點可以"])
        self.assertEqual(self.messages("b"), ["四點"])
        self.assertEqual(self.messages("seller", buyer_id="b"), ["四點"])
        rooms = self.inbox("seller")
        self.assertEqual(len(rooms), 3)
        self.assertEqual({(r["id"], r["buyer_name"], r["last_text"]) for r in rooms},
                         {("book", "小江", "三點可以"), ("book", "b", "四點"), ("lamp", "a", "檯燈呢")})
        self.assertEqual([r["last_text"] for r in self.inbox("b")], ["四點"])
        self.client.delete("/api/products/book")
        self.assertEqual([r["id"] for r in self.inbox("seller")], ["lamp"])
        self.assertEqual(self.inbox("b"), [])

    def test_invalid_or_missing_recipient(self):
        server.init_db()
        self.create_product()
        self.assertEqual(self.client.get("/api/chats/book").status_code, 400)
        self.assertEqual(self.send("seller", "回覆").status_code, 400)
        self.assertEqual(self.send("seller", "回覆", buyer_id="a").status_code, 403)
        self.assertEqual(self.send("a", "", media_url="/uploads/demo.png", media_type="image").status_code, 201)
        self.assertEqual(self.send("b", "測試", buyer_id="a").status_code, 403)
        self.assertEqual(self.client.get("/api/chats/book?user_id=b&buyer_id=a").status_code, 403)
        self.assertEqual(self.inbox("b"), [])
        self.assertEqual(len(self.inbox("seller")), 1)

    def test_upgrade_keeps_ambiguous_replies_unassigned_after_restart(self):
        sql = (server.ROOT / "drizzle/0001_marketplace.sql").read_text(encoding="utf-8")
        with server.db() as conn:
            conn.executescript(sql)
        self.create_product()
        self.create_product("lamp")
        legacy = [
            ("book", "a", "三點"), ("book", "b", "四點"), ("book", "seller", "不確定給誰"),
            ("lamp", "b", "可面交嗎"), ("lamp", "seller", "可以"),
        ]
        with server.db() as conn:
            for i, (product, sender, text) in enumerate(legacy):
                conn.execute("""INSERT INTO messages (id, product_id, sender_id, sender_name, body, created_at)
                    VALUES (?,?,?,?,?,?)""", (str(i), product, sender, sender, text, str(i)))
        server.init_db()
        server.init_db()
        self.assertEqual(self.messages("a"), ["三點"])
        self.assertEqual(self.messages("b"), ["四點"])
        self.assertEqual(self.messages("b", "lamp"), ["可面交嗎", "可以"])
        with server.db() as conn:
            rows = conn.execute("SELECT body FROM messages WHERE buyer_id IS NULL").fetchall()
        self.assertEqual([row["body"] for row in rows], ["不確定給誰"])


if __name__ == "__main__":
    unittest.main()
