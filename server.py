"""Local Flask + SQLite server for the NIU campus marketplace demo."""
from __future__ import annotations

import os
import sqlite3
import uuid
from contextlib import contextmanager
from datetime import datetime, timezone
from pathlib import Path

from flask import Flask, jsonify, request, send_from_directory

ROOT = Path(__file__).resolve().parent
DATA = ROOT / "data"
UPLOADS = ROOT / "uploads"
DATA.mkdir(exist_ok=True)
UPLOADS.mkdir(exist_ok=True)
DB_PATH = DATA / "marketplace.sqlite3"
app = Flask(__name__, static_folder=None)
app.config["MAX_CONTENT_LENGTH"] = 1024 * 1024
MAX_MEDIA_BYTES = 80 * 1024 * 1024
MULTIPART_OVERHEAD = 64 * 1024
MEDIA_EXTENSIONS = {
    "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp",
    "image/gif": "gif", "video/mp4": "mp4", "video/webm": "webm",
    "video/quicktime": "mov",
}
PRODUCT_OPTIONAL_TEXT = ("location", "description", "image", "emoji", "department", "ownerId", "mediaType")


@contextmanager
def db():
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    try:
        yield conn
        conn.commit()
    except Exception:
        conn.rollback()
        raise
    finally:
        conn.close()


def init_db():
    with db() as conn:
        conn.execute("""CREATE TABLE IF NOT EXISTS products (
            id TEXT PRIMARY KEY, title TEXT NOT NULL, price INTEGER NOT NULL,
            category TEXT NOT NULL, condition TEXT NOT NULL, seller TEXT NOT NULL,
            contact TEXT NOT NULL, location TEXT, description TEXT, image TEXT,
            emoji TEXT, status TEXT NOT NULL DEFAULT 'available', createdAt INTEGER NOT NULL,
            department TEXT DEFAULT '', ownerId TEXT DEFAULT '', mediaType TEXT DEFAULT '')""")
        cols = {r[1] for r in conn.execute("PRAGMA table_info(products)")}
        for name in ("department", "ownerId", "mediaType"):
            if name not in cols:
                conn.execute(f"ALTER TABLE products ADD COLUMN {name} TEXT DEFAULT ''")
        conn.execute("""CREATE TABLE IF NOT EXISTS messages (
            id TEXT PRIMARY KEY, product_id TEXT NOT NULL, sender_id TEXT NOT NULL,
            sender_name TEXT NOT NULL, sender_department TEXT DEFAULT '', body TEXT DEFAULT '',
            media_url TEXT DEFAULT '', media_type TEXT DEFAULT '', created_at TEXT NOT NULL)""")
        conn.execute("CREATE INDEX IF NOT EXISTS messages_by_product_time ON messages(product_id, created_at)")


@app.get("/")
def home():
    return send_from_directory(ROOT, "index.html")


@app.get("/<any(app.js, styles.css, features.css, manifest.webmanifest):asset>")
def public_asset(asset):
    return send_from_directory(ROOT, asset)


@app.get("/api/products")
def get_products():
    with db() as conn:
        rows = conn.execute("SELECT * FROM products ORDER BY createdAt DESC").fetchall()
    return jsonify([dict(row) for row in rows])


@app.post("/api/products")
def upsert_product():
    item = request.get_json(silent=True)
    required_text = ("id", "title", "category", "condition", "seller", "contact")
    if not isinstance(item, dict) or any(
        not isinstance(item.get(key), str) or not item[key].strip()
        for key in required_text
    ):
        return jsonify(error="商品資料不完整"), 400
    price = item.get("price")
    if type(price) is not int or not 0 <= price <= 2**53 - 1:
        return jsonify(error="售價須為 0 元以上的整數"), 400
    if any(item.get(key) is not None and not isinstance(item[key], str) for key in PRODUCT_OPTIONAL_TEXT):
        return jsonify(error="商品欄位格式錯誤"), 400
    status = item.get("status")
    if status in (None, ""):
        status = "available"
    if status not in ("available", "reserved", "sold"):
        return jsonify(error="交易狀態不正確"), 400
    created_at = item.get("createdAt")
    if created_at in (None, ""):
        created_at = int(datetime.now(timezone.utc).timestamp() * 1000)
    if type(created_at) is not int or not 0 <= created_at <= 2**53 - 1:
        return jsonify(error="商品日期格式錯誤"), 400
    item = {**item, "title": item["title"].strip(), "status": status, "createdAt": created_at}
    fields = ("id", "title", "price", "category", "condition", "seller", "contact", "location", "description", "image", "emoji", "status", "createdAt", "department", "ownerId", "mediaType")
    values = [item[key] if item.get(key) is not None else "" for key in fields]
    columns = ",".join(fields)
    updates = ",".join(f"{key}=excluded.{key}" for key in fields[1:])
    with db() as conn:
        conn.execute(f"INSERT INTO products ({columns}) VALUES ({','.join('?' for _ in fields)}) ON CONFLICT(id) DO UPDATE SET {updates}", values)
    return jsonify(ok=True)


@app.delete("/api/products/<product_id>")
def delete_product(product_id):
    with db() as conn:
        conn.execute("DELETE FROM products WHERE id=?", (product_id,))
        conn.execute("DELETE FROM messages WHERE product_id=?", (product_id,))
    return jsonify(ok=True)


@app.get("/api/chats/<product_id>")
def get_chat(product_id):
    with db() as conn:
        if not conn.execute("SELECT 1 FROM products WHERE id=?", (product_id,)).fetchone():
            return jsonify(error="商品不存在"), 404
        rows = conn.execute("SELECT * FROM messages WHERE product_id=? ORDER BY created_at, id", (product_id,)).fetchall()
    return jsonify([dict(row) for row in rows])


@app.post("/api/chats/<product_id>")
def post_chat(product_id):
    body = request.get_json(silent=True)
    fields = ("sender_id", "sender_name", "sender_department", "body", "media_url", "media_type")
    if not isinstance(body, dict) or any(not isinstance(body.get(key, ""), str) for key in fields):
        return jsonify(error="訊息格式錯誤"), 400
    if not body.get("sender_id", "").strip():
        return jsonify(error="請登入後再傳送訊息"), 400
    message = body.get("body", "").strip()
    media_url = body.get("media_url", "").strip()
    if not message and not media_url:
        return jsonify(error="請輸入訊息或選擇媒體"), 400
    item = {"id": uuid.uuid4().hex, "product_id": product_id,
            "sender_id": str(body.get("sender_id", "")),
            "sender_name": str(body.get("sender_name", "訪客"))[:30],
            "sender_department": str(body.get("sender_department", ""))[:60],
            "body": message[:2000], "media_url": media_url,
            "media_type": str(body.get("media_type", "")),
            "created_at": datetime.now(timezone.utc).isoformat()}
    with db() as conn:
        if not conn.execute("SELECT 1 FROM products WHERE id=?", (product_id,)).fetchone():
            return jsonify(error="商品不存在"), 404
        conn.execute("INSERT INTO messages VALUES (:id,:product_id,:sender_id,:sender_name,:sender_department,:body,:media_url,:media_type,:created_at)", item)
    return jsonify(item), 201


@app.get("/api/inbox")
def inbox():
    user_id = request.args.get("user_id", "").strip()
    if not user_id:
        return jsonify([])
    with db() as conn:
        rows = conn.execute("""SELECT p.id, p.title, p.seller, p.department, p.image,
            p.mediaType, p.ownerId, m.created_at AS last_message, m.body AS last_text
            FROM products p JOIN messages m ON m.id=(
                SELECT id FROM messages WHERE product_id=p.id ORDER BY created_at DESC, id DESC LIMIT 1
            )
            WHERE p.ownerId=? OR EXISTS (
                SELECT 1 FROM messages WHERE product_id=p.id AND sender_id=?
            )
            ORDER BY last_message DESC, p.id""", (user_id, user_id)).fetchall()
    return jsonify([dict(row) for row in rows])


@app.post("/api/upload")
def upload_media():
    request.max_content_length = MAX_MEDIA_BYTES + MULTIPART_OVERHEAD
    expected_size = None
    if request.mimetype == "multipart/form-data":
        media = request.files.get("file")
        if not media or not media.filename:
            return jsonify(error="沒有選擇檔案"), 400
        mime, stream = media.mimetype, media.stream
    else:
        mime = request.mimetype
        expected_size = request.content_length
        size_header = request.headers.get("X-Upload-Size")
        if size_header is not None:
            if not size_header.isascii() or not size_header.isdigit() or len(size_header) > 15:
                return jsonify(error="上傳檔案大小格式錯誤"), 400
            if expected_size is not None and int(size_header) != expected_size:
                return jsonify(error="上傳檔案大小不一致，請重新選擇"), 400
            expected_size = int(size_header)
        if expected_size is not None and expected_size > MAX_MEDIA_BYTES:
            return too_large(None)
        stream = request.stream
    if mime not in MEDIA_EXTENSIONS:
        return jsonify(error="僅支援 JPG、PNG、WebP、GIF、MP4、WebM 或 MOV"), 415
    filename = f"{uuid.uuid4().hex}.{MEDIA_EXTENSIONS[mime]}"
    pending = UPLOADS / (filename + ".part")
    size = 0
    try:
        with pending.open("xb") as output:
            while chunk := stream.read(256 * 1024):
                size += len(chunk)
                if size > MAX_MEDIA_BYTES:
                    return too_large(None)
                output.write(chunk)
        if size == 0:
            return jsonify(error="檔案是空的，請重新選擇"), 400
        if expected_size is not None and expected_size != size:
            return jsonify(error="上傳中斷，請再試一次"), 400
        pending.replace(UPLOADS / filename)
    finally:
        pending.unlink(missing_ok=True)
    return jsonify(url=f"/uploads/{filename}", media_type="video" if mime.startswith("video/") else "image")


@app.get("/uploads/<path:filename>")
def uploaded_file(filename):
    response = send_from_directory(UPLOADS, filename)
    response.headers["Accept-Ranges"] = "bytes"
    response.headers["X-Content-Type-Options"] = "nosniff"
    return response


@app.errorhandler(413)
def too_large(_error):
    message = "檔案超過 80 MB，請先壓縮後再上傳" if request.endpoint == "upload_media" else "資料量超出限制"
    return jsonify(error=message), 413


if __name__ == "__main__":
    init_db()
    app.run(host="0.0.0.0", port=int(os.environ.get("PORT", "8000")), debug=False)
