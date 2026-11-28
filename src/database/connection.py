"""
Database Connection Manager (connection.py)
Quản lý kết nối SQLite3 với Flask Application Context và hỗ trợ truy vấn dạng Dictionary
"""

import sqlite3
import os
from flask import g, current_app

def get_db():
    """
    Lấy kết nối SQLite hiện tại trong context của Flask request.
    Nếu chưa có, tạo kết nối mới và lưu vào flask.g
    """
    if 'db' not in g:
        # Đường dẫn database lấy từ cấu hình ứng dụng
        db_path = current_app.config.get('DATABASE_PATH')
        
        # Đảm bảo thư mục chứa file db tồn tại
        db_dir = os.path.dirname(db_path)
        if db_dir and not os.path.exists(db_dir):
            os.makedirs(db_dir, exist_ok=True)
            
        g.db = sqlite3.connect(
            db_path,
            detect_types=sqlite3.PARSE_DECLTYPES
        )
        # Bật row_factory để truy xuất cột theo tên như dict
        g.db.row_factory = sqlite3.Row
        
        # Bật Foreign Keys pragma cho SQLite
        g.db.execute("PRAGMA foreign_keys = ON;")
        
    return g.db

def close_db(e=None):
    """Đóng kết nối database khi request kết thúc"""
    db = g.pop('db', None)
    if db is not None:
        db.close()

def query_db(query, args=(), one=False):
    """
    Hàm tiện ích thực thi câu lệnh SELECT và trả về danh sách dict hoặc 1 dict
    """
    cur = get_db().execute(query, args)
    rv = cur.fetchall()
    cur.close()
    if one:
        return dict(rv[0]) if rv else None
    return [dict(row) for row in rv]

def execute_db(query, args=(), commit=True):
    """
    Hàm tiện ích thực thi câu lệnh INSERT, UPDATE, DELETE và trả về lastrowid
    """
    db = get_db()
    cur = db.execute(query, args)
    if commit:
        db.commit()
    last_id = cur.lastrowid
    cur.close()
    return last_id
