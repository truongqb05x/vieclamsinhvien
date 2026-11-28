"""
Warning Service (src/services/warning_service.py)
Quản lý truy vấn dữ liệu bài viết cảnh báo, danh mục, thống kê và bình luận
"""

import math
from src.database.connection import query_db, execute_db
from src.database.models import WarningPost, WarningCategory, WarningComment
from src.utils.time_ago import format_time_ago


class WarningService:
    @staticmethod
    def get_warnings(q='', category='', page=1, limit=10):
        """
        Lấy danh sách bài viết cảnh báo có phân trang, tìm kiếm và lọc danh mục
        """
        where_clauses = ["status = 'active'"]
        params = []

        if q:
            where_clauses.append("(title LIKE ? OR content LIKE ? OR snippet LIKE ?)")
            search_param = f"%{q}%"
            params.extend([search_param, search_param, search_param])

        if category:
            where_clauses.append("category_slug = ?")
            params.append(category)

        where_sql = f"WHERE {' AND '.join(where_clauses)}"

        # Đếm tổng số bài viết
        count_sql = f"SELECT COUNT(*) as total FROM warnings {where_sql}"
        count_res = query_db(count_sql, tuple(params), one=True)
        total_items = count_res['total'] if count_res else 0

        total_pages = math.ceil(total_items / limit) if total_items > 0 else 1
        page = max(1, min(page, total_pages)) if total_pages > 0 else 1
        offset = (page - 1) * limit

        # Lấy danh sách bài viết theo trang
        sql = f"""
            SELECT * FROM warnings
            {where_sql}
            ORDER BY created_at DESC, id DESC
            LIMIT ? OFFSET ?
        """
        query_params = list(params) + [limit, offset]
        rows = query_db(sql, tuple(query_params))

        items = [WarningPost.from_row(r).to_dict() for r in rows]

        return {
            'items': items,
            'pagination': {
                'page': page,
                'limit': limit,
                'total': total_items,
                'total_pages': total_pages,
                'has_prev': page > 1,
                'has_next': page < total_pages
            }
        }

    @staticmethod
    def get_warning_by_id(warning_id, increment_view=True):
        """Lấy chi tiết 1 bài viết cảnh báo theo ID"""
        if increment_view:
            execute_db("UPDATE warnings SET views_count = views_count + 1 WHERE id = ?", (warning_id,))

        row = query_db("SELECT * FROM warnings WHERE id = ?", (warning_id,), one=True)
        if not row:
            return None
        return WarningPost.from_row(row).to_dict()

    @staticmethod
    def get_related_warnings(warning_id, category_slug=None, limit=5):
        """Lấy danh sách các bài viết cảnh báo liên quan"""
        if category_slug:
            rows = query_db("""
                SELECT * FROM warnings 
                WHERE id != ? AND status = 'active' AND category_slug = ?
                ORDER BY created_at DESC, id DESC
                LIMIT ?
            """, (warning_id, category_slug, limit))
        else:
            rows = []

        if len(rows) < limit:
            existing_ids = [warning_id] + [r['id'] for r in rows]
            placeholders = ','.join(['?'] * len(existing_ids))
            needed = limit - len(rows)
            more_rows = query_db(f"""
                SELECT * FROM warnings 
                WHERE id NOT IN ({placeholders}) AND status = 'active'
                ORDER BY created_at DESC, id DESC
                LIMIT ?
            """, existing_ids + [needed])
            rows = list(rows) + list(more_rows)

        return [WarningPost.from_row(r).to_dict() for r in rows]

    @staticmethod
    def get_recent_warnings(limit=5):
        """Lấy danh sách bài viết cảnh báo gần đây cho sidebar bên phải"""
        rows = query_db("""
            SELECT id, title, created_at, category_slug 
            FROM warnings 
            WHERE status = 'active'
            ORDER BY created_at DESC, id DESC
            LIMIT ?
        """, (limit,))
        
        result = []
        for r in rows:
            post = WarningPost.from_row(r).to_dict()
            result.append(post)
        return result

    @staticmethod
    def get_warning_categories():
        """
        Lấy danh sách danh mục cảnh báo kèm số lượng bài viết tương ứng
        """
        cats = query_db("SELECT * FROM warning_categories ORDER BY sort_order ASC, id ASC")
        result = []
        total_all = 0

        for c in cats:
            slug = c['slug']
            count_res = query_db(
                "SELECT COUNT(*) as count FROM warnings WHERE category_slug = ? AND status = 'active'",
                (slug,),
                one=True
            )
            count = count_res['count'] if count_res else 0
            total_all += count

            result.append({
                'id': c['id'],
                'slug': c['slug'],
                'name': c['name'],
                'icon': c['icon'],
                'badge_color': c['badge_color'],
                'post_count': count
            })

        return {
            'total_all': total_all,
            'categories': result
        }

    @staticmethod
    def get_warning_stats():
        """
        Lấy số liệu thống kê cho widget bên phải (Ảnh 1)
        """
        # Đếm theo danh mục cảnh báo
        warn_cnt = query_db("SELECT COUNT(*) as c FROM warnings WHERE category_slug = 'canh-bao-viec-lam' AND status = 'active'", one=True)
        fraud_cnt = query_db("SELECT COUNT(*) as c FROM warnings WHERE category_slug = 'lua-dao-tuyen-dung' AND status = 'active'", one=True)
        toxic_cnt = query_db("SELECT COUNT(*) as c FROM warnings WHERE category_slug = 'moi-truong-khong-tot' AND status = 'active'", one=True)
        total_cnt = query_db("SELECT COUNT(*) as c FROM warnings WHERE status = 'active'", one=True)

        return {
            'warning_count': warn_cnt['c'] if warn_cnt else 0,
            'fraud_count': fraud_cnt['c'] if fraud_cnt else 0,
            'toxic_count': toxic_cnt['c'] if toxic_cnt else 0,
            'total_count': total_cnt['c'] if total_cnt else 0
        }

    @staticmethod
    def get_comments(warning_id):
        """Lấy danh sách bình luận của 1 bài viết cảnh báo"""
        rows = query_db("""
            SELECT * FROM warning_comments 
            WHERE warning_id = ?
            ORDER BY created_at DESC, id DESC
        """, (warning_id,))
        return [WarningComment.from_row(r).to_dict() for r in rows]

    @staticmethod
    def add_comment(warning_id, author_name, content, author_avatar=None):
        """Thêm bình luận mới vào bài viết cảnh báo"""
        if not author_avatar:
            author_avatar = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop'
        
        last_id = execute_db("""
            INSERT INTO warning_comments (warning_id, author_name, author_avatar, content, likes_count, created_at)
            VALUES (?, ?, ?, ?, 0, datetime('now', 'localtime'))
        """, (warning_id, author_name, author_avatar, content))
        
        execute_db("UPDATE warnings SET comments_count = comments_count + 1 WHERE id = ?", (warning_id,))
        return last_id
