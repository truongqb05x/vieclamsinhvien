"""
Module Quản lý Cơ sở dữ liệu (src/database)
Cung cấp tiện ích kết nối, Python models (Flask-SQLAlchemy) và engine đồng bộ bảng tự động
"""

from .db import db
from .models import Job, Category, FacebookGroup, SystemStat
from .connection import get_db, close_db, query_db, execute_db
from .init_db import init_db

__all__ = [
    'db',
    'Job',
    'Category',
    'FacebookGroup',
    'SystemStat',
    'get_db',
    'close_db',
    'query_db',
    'execute_db',
    'init_db'
]
