"""
Database Models (src/database/models.py)
================================================================================
Định nghĩa toàn bộ cấu trúc các bảng Database bằng Python (Flask-SQLAlchemy).
KHI MUỐN THÊM CỘT MỚI VÀO BẢNG:
  -> Bạn chỉ cần thêm 1 dòng thuộc tính vào class tương ứng dưới đây.
  -> Ví dụ: my_new_column = db.Column(db.String(100), nullable=True)
  -> Hệ thống sẽ tự động cập nhật (Auto-Sync) cột mới vào SQLite Database khi khởi chạy!
================================================================================
"""

from datetime import datetime
from src.database.db import db


class Category(db.Model):
    """
    Bảng danh mục công việc (categories)
    """
    __tablename__ = 'categories'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    slug = db.Column(db.String(50), unique=True, nullable=False, index=True)
    name = db.Column(db.String(100), nullable=False)
    icon = db.Column(db.String(50), nullable=False)
    job_count = db.Column(db.Integer, default=0)
    sort_order = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Thêm các cột mới cho Category tại đây (nếu cần)...

    def to_dict(self):
        return {
            c.name: getattr(self, c.name, None).isoformat() if isinstance(getattr(self, c.name, None), datetime) else getattr(self, c.name, None)
            for c in self.__table__.columns
        }

    @classmethod
    def from_row(cls, row):
        if not row:
            return None
        d = dict(row)
        return cls(**{k: v for k, v in d.items() if hasattr(cls, k)})


class FacebookGroup(db.Model):
    """
    Bảng nhóm Facebook nguồn tuyển dụng (facebook_groups)
    """
    __tablename__ = 'facebook_groups'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    name = db.Column(db.String(150), nullable=False)
    link = db.Column(db.String(255), default='https://facebook.com')
    avatar = db.Column(db.String(255), nullable=True)
    avatar_type = db.Column(db.String(20), default='image')  # 'image', 'letter', 'icon'
    letter = db.Column(db.String(5), nullable=True)
    letter_bg = db.Column(db.String(20), nullable=True)
    icon = db.Column(db.String(50), nullable=True)
    icon_bg = db.Column(db.String(20), nullable=True)
    is_extra = db.Column(db.Boolean, default=False)          # False: hiển thị 4 nhóm đầu, True: hiển thị khi bấm Xem thêm
    sort_order = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Thêm các cột mới cho FacebookGroup tại đây (nếu cần)...

    def to_dict(self):
        res = {}
        for c in self.__table__.columns:
            val = getattr(self, c.name, None)
            if isinstance(val, datetime):
                res[c.name] = val.isoformat()
            elif c.name == 'is_extra':
                res[c.name] = bool(val)
            else:
                res[c.name] = val
        return res

    @classmethod
    def from_row(cls, row):
        if not row:
            return None
        d = dict(row)
        if 'is_extra' in d:
            d['is_extra'] = bool(d['is_extra'])
        return cls(**{k: v for k, v in d.items() if hasattr(cls, k)})


class Job(db.Model):
    """
    Bảng công việc (jobs)
    """
    __tablename__ = 'jobs'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    title = db.Column(db.String(255), nullable=False)
    description = db.Column(db.Text, nullable=False)
    requirements = db.Column(db.Text, nullable=True)
    benefits = db.Column(db.Text, nullable=True)
    salary = db.Column(db.String(100), nullable=False)
    salary_detail = db.Column(db.String(150), nullable=True)
    
    # Khu vực: 'bo-nam', 'bo-bac', 'truong-bia', 'pho-tay', 'huong-thuy', 'huong-tra'
    location = db.Column(db.String(50), nullable=False, index=True)
    location_detail = db.Column(db.String(255), nullable=True)
    
    # Buổi làm việc: 'sang', 'trua', 'toi', 'ca-ngay'
    shift = db.Column(db.String(50), nullable=False, index=True)
    shift_detail = db.Column(db.String(255), nullable=True)
    
    # Khóa ngoại và quan hệ
    category_slug = db.Column(db.String(50), db.ForeignKey('categories.slug', ondelete='SET NULL'), nullable=True, index=True)
    group_id = db.Column(db.Integer, db.ForeignKey('facebook_groups.id', ondelete='SET NULL'), nullable=True)
    group_name = db.Column(db.String(150), nullable=True)
    
    time_ago = db.Column(db.String(50), default='Vừa xong')
    image_url = db.Column(db.String(255), nullable=True)
    avatar_type = db.Column(db.String(20), default='image')  # 'image', 'letter', 'icon', 'dog'
    avatar_letter = db.Column(db.String(5), nullable=True)
    avatar_letter_bg = db.Column(db.String(20), nullable=True)
    avatar_icon = db.Column(db.String(50), nullable=True)
    avatar_icon_bg = db.Column(db.String(20), nullable=True)
    
    contact_zalo = db.Column(db.String(255), default='https://zalo.me/0901234567')
    contact_facebook = db.Column(db.String(255), default='https://m.me/parttimehue')
    original_post_url = db.Column(db.String(255), default='https://facebook.com')
    status = db.Column(db.String(20), default='active', server_default='active', index=True)  # 'active', 'closed'
    views_count = db.Column(db.Integer, default=0, server_default='0')
    created_at = db.Column(db.DateTime, default=datetime.utcnow, index=True)

    # =========================================================================
    # THÊM CỘT MỚI TẠI ĐÂY:
    # Bạn chỉ cần thêm thuộc tính theo cú pháp:
    #   ten_cot = db.Column(db.LoaiDuLieu, nullable=True, default=GiaTriMacDinh)
    # Ví dụ:
    #   contact_phone = db.Column(db.String(20), nullable=True)
    #   deadline = db.Column(db.String(50), nullable=True)
    # =========================================================================

    def to_dict(self):
        res = {}
        for c in self.__table__.columns:
            val = getattr(self, c.name, None)
            if isinstance(val, datetime):
                res[c.name] = val.strftime('%Y-%m-%d %H:%M:%S')
            else:
                res[c.name] = val
        return res

    @classmethod
    def from_row(cls, row):
        if not row:
            return None
        d = dict(row)
        return cls(**{k: v for k, v in d.items() if hasattr(cls, k)})


class SystemStat(db.Model):
    """
    Bảng số liệu thống kê hệ thống (system_stats)
    """
    __tablename__ = 'system_stats'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    stat_key = db.Column(db.String(50), unique=True, nullable=False)
    stat_value = db.Column(db.String(50), nullable=False)
    stat_label = db.Column(db.String(100), nullable=False)
    icon = db.Column(db.String(50), nullable=True)
    updated_at = db.Column(db.DateTime, default=datetime.utcnow)

    # Thêm các cột mới cho SystemStat tại đây (nếu cần)...

    def to_dict(self):
        return {
            c.name: getattr(self, c.name, None).isoformat() if isinstance(getattr(self, c.name, None), datetime) else getattr(self, c.name, None)
            for c in self.__table__.columns
        }

    @classmethod
    def from_row(cls, row):
        if not row:
            return None
        d = dict(row)
        return cls(**{k: v for k, v in d.items() if hasattr(cls, k)})
