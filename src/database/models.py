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
    created_at = db.Column(db.DateTime, default=datetime.now)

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
    is_extra = db.Column(db.Boolean, default=False)
    sort_order = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.now)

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
    
    location = db.Column(db.String(50), nullable=False, index=True)
    location_detail = db.Column(db.String(255), nullable=True)
    
    shift = db.Column(db.String(50), nullable=False, index=True)
    shift_detail = db.Column(db.String(255), nullable=True)
    
    category_slug = db.Column(db.String(50), db.ForeignKey('categories.slug', ondelete='SET NULL'), nullable=True, index=True)
    group_id = db.Column(db.Integer, db.ForeignKey('facebook_groups.id', ondelete='SET NULL'), nullable=True)
    group_name = db.Column(db.String(150), nullable=True)
    
    time_ago = db.Column(db.String(50), default='Vừa xong')
    image_url = db.Column(db.String(255), nullable=True)
    avatar_type = db.Column(db.String(20), default='image')
    avatar_letter = db.Column(db.String(5), nullable=True)
    avatar_letter_bg = db.Column(db.String(20), nullable=True)
    avatar_icon = db.Column(db.String(50), nullable=True)
    avatar_icon_bg = db.Column(db.String(20), nullable=True)
    
    contact_zalo = db.Column(db.String(255), default='https://zalo.me/0901234567')
    contact_facebook = db.Column(db.String(255), default='https://m.me/parttimehue')
    original_post_url = db.Column(db.String(255), default='https://facebook.com')
    status = db.Column(db.String(20), default='active', server_default='active', index=True)
    views_count = db.Column(db.Integer, default=0, server_default='0')
    created_at = db.Column(db.DateTime, default=datetime.now, index=True)

    def to_dict(self):
        from src.utils.slug import slugify
        from src.utils.time_ago import format_time_ago
        from src.utils.format_views import format_views
        res = {}
        for c in self.__table__.columns:
            val = getattr(self, c.name, None)
            if isinstance(val, datetime):
                res[c.name] = val.strftime('%Y-%m-%d %H:%M:%S')
            else:
                res[c.name] = val
        title_slug = slugify(self.title) if hasattr(self, 'title') and self.title else ''
        res['slug'] = title_slug
        res['detail_url'] = f"/chi-tiet-viec-lam/{title_slug}-{self.id}" if title_slug else f"/chi-tiet-viec-lam/{self.id}"
        res['time_ago'] = format_time_ago(self.created_at)
        res['views_formatted'] = format_views(self.views_count)
        
        # Danh sách nhiều ảnh (hỗ trợ phân tách bằng dấu phẩy)
        img_raw = getattr(self, 'image_url', '') or ''
        if img_raw:
            res['images'] = [u.strip() for u in img_raw.split(',') if u.strip()]
        else:
            res['images'] = []
            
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
    updated_at = db.Column(db.DateTime, default=datetime.now)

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


class WarningCategory(db.Model):
    """
    Bảng danh mục cảnh báo (warning_categories)
    """
    __tablename__ = 'warning_categories'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    slug = db.Column(db.String(50), unique=True, nullable=False, index=True)
    name = db.Column(db.String(100), nullable=False)
    icon = db.Column(db.String(50), default='fa-solid fa-triangle-exclamation')
    badge_color = db.Column(db.String(30), default='rose')
    sort_order = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.now)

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


class WarningPost(db.Model):
    """
    Bảng bài viết cảnh báo (warnings)
    """
    __tablename__ = 'warnings'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    title = db.Column(db.String(255), nullable=False)
    slug = db.Column(db.String(255), nullable=True, index=True)
    category_slug = db.Column(db.String(50), db.ForeignKey('warning_categories.slug'), nullable=True, index=True)
    category_name = db.Column(db.String(100), default='Cảnh báo')
    badge_text = db.Column(db.String(50), default='Cảnh báo')
    badge_color = db.Column(db.String(30), default='rose')
    
    content = db.Column(db.Text, nullable=False)
    snippet = db.Column(db.String(500), nullable=True)
    image_url = db.Column(db.String(255), nullable=True)
    
    author_name = db.Column(db.String(100), default='Cộng đồng sinh viên')
    author_avatar = db.Column(db.String(255), nullable=True)
    group_name = db.Column(db.String(150), default='Việc Làm Sinh Viên Huế')
    group_id = db.Column(db.Integer, nullable=True)
    original_post_url = db.Column(db.String(255), default='https://facebook.com')
    
    likes_count = db.Column(db.Integer, default=0)
    comments_count = db.Column(db.Integer, default=0)
    shares_count = db.Column(db.Integer, default=0)
    views_count = db.Column(db.Integer, default=0)
    
    status = db.Column(db.String(20), default='active', index=True)
    created_at = db.Column(db.DateTime, default=datetime.now, index=True)

    def to_dict(self):
        import re
        from src.utils.slug import slugify
        from src.utils.time_ago import format_time_ago
        from src.utils.format_views import format_views
        res = {}
        for c in self.__table__.columns:
            val = getattr(self, c.name, None)
            if isinstance(val, datetime):
                res[c.name] = val.strftime('%Y-%m-%d %H:%M:%S')
            else:
                res[c.name] = val

        # Đảm bảo tiêu đề cảnh báo luôn có tiền tố [Cảnh báo]
        raw_title = getattr(self, 'title', '') or ''
        clean_title = re.sub(r'^\s*\[?\s*(?:cảnh\s*báo|canh\s*bao)\s*\]?\s*[:-]?\s*', '', raw_title, flags=re.IGNORECASE).strip()
        res['title'] = f"[Cảnh báo] {clean_title}" if clean_title else raw_title

        title_slug = self.slug or (slugify(clean_title or self.title) if hasattr(self, 'title') and self.title else '')
        res['slug'] = title_slug
        res['detail_url'] = f"/canh-bao/{title_slug}" if title_slug else f"/canh-bao/{self.id}"
        res['time_ago'] = format_time_ago(self.created_at)
        res['views_formatted'] = format_views(self.views_count)
        
        # Danh sách nhiều ảnh (hỗ trợ phân tách bằng dấu phẩy)
        img_raw = getattr(self, 'image_url', '') or ''
        if img_raw:
            res['images'] = [u.strip() for u in img_raw.split(',') if u.strip()]
            res['image_url'] = res['images'][0] if res['images'] else '/static/image/default-warning-post.png'
        else:
            res['images'] = ['/static/image/default-warning-post.png']
            res['image_url'] = '/static/image/default-warning-post.png'
            
        return res

    @classmethod
    def from_row(cls, row):
        if not row:
            return None
        d = dict(row)
        return cls(**{k: v for k, v in d.items() if hasattr(cls, k)})


class WarningComment(db.Model):
    """
    Bảng bình luận bài viết cảnh báo (warning_comments)
    """
    __tablename__ = 'warning_comments'

    id = db.Column(db.Integer, primary_key=True, autoincrement=True)
    warning_id = db.Column(db.Integer, db.ForeignKey('warnings.id', ondelete='CASCADE'), nullable=False, index=True)
    author_name = db.Column(db.String(100), nullable=False)
    author_avatar = db.Column(db.String(255), nullable=True)
    content = db.Column(db.Text, nullable=False)
    likes_count = db.Column(db.Integer, default=0)
    created_at = db.Column(db.DateTime, default=datetime.now)

    def to_dict(self):
        from src.utils.time_ago import format_time_ago
        res = {}
        for c in self.__table__.columns:
            val = getattr(self, c.name, None)
            if isinstance(val, datetime):
                res[c.name] = val.strftime('%Y-%m-%d %H:%M:%S')
            else:
                res[c.name] = val
        res['time_ago'] = format_time_ago(self.created_at)
        return res

    @classmethod
    def from_row(cls, row):
        if not row:
            return None
        d = dict(row)
        return cls(**{k: v for k, v in d.items() if hasattr(cls, k)})
