"""
Database Instance (src/database/db.py)
Khởi tạo instance SQLAlchemy dùng chung cho toàn bộ ứng dụng
"""

from flask_sqlalchemy import SQLAlchemy

db = SQLAlchemy()
