"""
Database Initializer & Auto-Sync Engine (src/database/init_db.py)
================================================================================
Quản lý vòng đời cơ sở dữ liệu:
1. Tạo bảng tự động từ Python Models (db.create_all)
2. Auto-Sync Column Migration: Khi lập trình viên thêm một cột mới vào class
   trong models.py, hệ thống sẽ tự động đối soát với SQLite và chạy câu lệnh
   ALTER TABLE ADD COLUMN để bổ sung cột mới mà KHÔNG làm mất dữ liệu cũ.
KHÔNG chứa bất kỳ logic nạp dữ liệu mẫu nào (Cơ sở dữ liệu hoàn toàn sạch).
================================================================================
"""

import os
import sqlite3
from src.database.db import db
from src.database.models import Job, Category, FacebookGroup, SystemStat

ALL_MODELS = [Category, FacebookGroup, Job, SystemStat]


def get_sqlite_column_type(column):
    """Ánh xạ kiểu dữ liệu SQLAlchemy sang SQLite syntax"""
    col_type_str = str(column.type).upper()
    if 'INT' in col_type_str:
        return 'INTEGER'
    elif 'BOOL' in col_type_str:
        return 'BOOLEAN'
    elif 'DATE' in col_type_str or 'TIME' in col_type_str:
        return 'DATETIME'
    elif 'TEXT' in col_type_str:
        return 'TEXT'
    else:
        return 'VARCHAR(255)'


def sync_table_columns(connection, model_class):
    """
    So sánh cấu trúc model Python với bảng trong SQLite.
    Nếu phát hiện cột có trong Python nhưng chưa có trong SQLite, tự động ALTER TABLE ADD COLUMN.
    """
    table_name = model_class.__tablename__
    cursor = connection.cursor()

    # Lấy danh sách cột hiện có trong database
    cursor.execute(f"PRAGMA table_info({table_name});")
    existing_columns = {row[1] for row in cursor.fetchall()}

    added_count = 0
    for column in model_class.__table__.columns:
        col_name = column.name
        if col_name not in existing_columns:
            col_type = get_sqlite_column_type(column)
            
            # Xử lý default value nếu có
            default_clause = ""
            if column.default is not None:
                default_arg = column.default.arg
                if callable(default_arg):
                    pass
                elif isinstance(default_arg, str):
                    default_clause = f" DEFAULT '{default_arg}'"
                elif isinstance(default_arg, bool):
                    default_clause = f" DEFAULT {1 if default_arg else 0}"
                elif isinstance(default_arg, (int, float)):
                    default_clause = f" DEFAULT {default_arg}"

            alter_sql = f"ALTER TABLE {table_name} ADD COLUMN {col_name} {col_type}{default_clause};"
            try:
                cursor.execute(alter_sql)
                connection.commit()
                added_count += 1
                print(f"[Auto-Sync] Đã tự động thêm cột mới '{col_name}' ({col_type}) vào bảng '{table_name}'.")
            except Exception as e:
                print(f"[Auto-Sync] Lỗi khi thêm cột '{col_name}' vào '{table_name}': {e}")

    return added_count


def seed_master_data():
    """Khởi tạo danh mục ngành nghề và nhóm nguồn hệ thống nếu bảng còn trống (Master Data)"""
    # 1. Danh mục công việc
    if Category.query.count() == 0:
        default_categories = [
            Category(slug='part-time', name='Part-time', icon='fa-brands fa-facebook-f', sort_order=1),
            Category(slug='full-time', name='Full-time (thực tập)', icon='fa-solid fa-graduation-cap', sort_order=2),
            Category(slug='gia-su', name='Gia sư - Trợ giảng', icon='fa-solid fa-chalkboard-user', sort_order=3),
            Category(slug='ban-hang', name='Bán hàng - CSKH', icon='fa-solid fa-basket-shopping', sort_order=4),
            Category(slug='khac', name='Khác', icon='fa-solid fa-life-ring', sort_order=5),
        ]
        db.session.add_all(default_categories)
        db.session.commit()

    # 2. Nhóm Facebook nguồn
    if FacebookGroup.query.count() == 0:
        default_groups = [
            FacebookGroup(name='Việc Làm Sinh Viên Huế', avatar='https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=80&h=80&fit=crop', is_extra=False, sort_order=1),
            FacebookGroup(name='Part-time Huế', avatar='https://images.unsplash.com/photo-1517486808906-6ca8b3f04846?w=80&h=80&fit=crop', is_extra=False, sort_order=2),
            FacebookGroup(name='Tuyển Dụng Sinh Viên Huế', avatar_type='letter', letter='TD', letter_bg='#1e40af', is_extra=False, sort_order=3),
            FacebookGroup(name='Việc Làm Thêm - Huế', avatar='https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=80&h=80&fit=crop', is_extra=False, sort_order=4),
            FacebookGroup(name='Gia Sư Sư Phạm Huế', avatar_type='letter', letter='GS', letter_bg='#059669', is_extra=True, sort_order=5),
            FacebookGroup(name='Tuyển Dụng Cafe & Nhà Hàng', avatar_type='letter', letter='CF', letter_bg='#d97706', is_extra=True, sort_order=6),
            FacebookGroup(name='PG - PB & Sự Kiện Cố Đô', avatar_type='letter', letter='SK', letter_bg='#7c3aed', is_extra=True, sort_order=7),
            FacebookGroup(name='Việc Làm Online Sinh Viên', avatar_type='letter', letter='OL', letter_bg='#0284c7', is_extra=True, sort_order=8),
        ]
        db.session.add_all(default_groups)
        db.session.commit()


def init_db(app=None, force=False):
    """
    Khởi tạo và đồng bộ database từ Python Models (Chỉ tạo bảng & đồng bộ cột, không nạp data mẫu)
    """
    # 1. Tạo các bảng theo định nghĩa Python Models nếu chưa có
    db.create_all()

    # 2. Lấy đường dẫn file SQLite thực tế để đồng bộ cột
    engine = db.engine
    db_path = str(engine.url.database) if hasattr(engine.url, 'database') else None

    # 3. Đồng bộ các cột mới nếu đã có bảng từ trước (Auto-Sync Column Migration)
    if db_path and os.path.exists(db_path):
        conn = sqlite3.connect(db_path)
        try:
            total_added = 0
            for model in ALL_MODELS:
                total_added += sync_table_columns(conn, model)
            if total_added > 0:
                print(f"[Auto-Sync] Hoàn tất đồng bộ {total_added} cột mới từ Python models vào SQLite.")
        except Exception as e:
            print(f"[Database] Lỗi trong quá trình kiểm tra đồng bộ cột: {e}")
        finally:
            conn.close()

    # 4. Nạp danh mục ngành nghề và nhóm nguồn hệ thống nếu bảng còn trống
    try:
        seed_master_data()
    except Exception as e:
        print(f"[Database] Lỗi khi nạp master data: {e}")
