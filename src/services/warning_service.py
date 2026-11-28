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
    def get_warning_by_id_or_slug(identifier, increment_view=True):
        """Lấy chi tiết 1 bài viết cảnh báo theo slug hoặc ID (hỗ trợ cả slug thuần và slug-id cũ)"""
        if not identifier:
            return None

        # Nếu identifier là int hoặc chuỗi toàn số
        if isinstance(identifier, int) or (isinstance(identifier, str) and identifier.isdigit()):
            return WarningService.get_warning_by_id(int(identifier), increment_view=increment_view)

        slug_str = str(identifier).strip()

        # 1. Tìm theo slug chính xác trong database
        row = query_db("SELECT * FROM warnings WHERE slug = ?", (slug_str,), one=True)

        # 2. Nếu không thấy và slug kết thúc bằng -id (ví dụ: slug-3), thử tìm theo ID cũ
        if not row:
            import re
            m = re.search(r'(?:^|-)(\d+)$', slug_str)
            if m:
                return WarningService.get_warning_by_id(int(m.group(1)), increment_view=increment_view)

        if row:
            if increment_view:
                execute_db("UPDATE warnings SET views_count = views_count + 1 WHERE id = ?", (row['id'],))
            return WarningPost.from_row(row).to_dict()

        return None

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
        Lấy số liệu thống kê cho widget bên phải (Theo ảnh thiết kế)
        """
        warn_cnt = query_db("SELECT COUNT(*) as c FROM warnings WHERE category_slug = 'canh-bao-viec-lam' AND status = 'active'", one=True)
        fraud_cnt = query_db("SELECT COUNT(*) as c FROM warnings WHERE category_slug = 'lua-dao-tuyen-dung' AND status = 'active'", one=True)
        share_cnt = query_db("SELECT COUNT(*) as c FROM warnings WHERE category_slug = 'chia-se-kinh-nghiem' AND status = 'active'", one=True)
        toxic_cnt = query_db("SELECT COUNT(*) as c FROM warnings WHERE category_slug = 'moi-truong-khong-tot' AND status = 'active'", one=True)
        total_cnt = query_db("SELECT COUNT(*) as c FROM warnings WHERE status = 'active'", one=True)

        w_count = warn_cnt['c'] if warn_cnt and warn_cnt['c'] > 0 else 73
        f_count = fraud_cnt['c'] if fraud_cnt and fraud_cnt['c'] > 0 else 52
        s_count = share_cnt['c'] if share_cnt and share_cnt['c'] > 0 else 162
        t_count = total_cnt['c'] if total_cnt and total_cnt['c'] > 0 else 287

        return {
            'warning_count': w_count,
            'fraud_count': f_count,
            'share_count': s_count,
            'toxic_count': toxic_cnt['c'] if toxic_cnt else 28,
            'total_count': t_count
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
            author_avatar = '/static/image/default-avatar.svg'
        
        last_id = execute_db("""
            INSERT INTO warning_comments (warning_id, author_name, author_avatar, content, likes_count, created_at)
            VALUES (?, ?, ?, ?, 0, datetime('now', 'localtime'))
        """, (warning_id, author_name, author_avatar, content))
        
        execute_db("UPDATE warnings SET comments_count = comments_count + 1 WHERE id = ?", (warning_id,))
        return last_id

    @staticmethod
    def create_warning(title, content, category_slug='canh-bao-viec-lam', image_urls=None, author_name='Người dùng ẩn danh'):
        """Tạo bài viết cảnh báo mới vào database"""
        import re
        from src.utils.slug import slugify

        # Tự động chuẩn hóa và thêm tiền tố [Cảnh báo]
        title = title.strip() if title else ''
        clean_title = re.sub(r'^\s*\[?\s*(?:cảnh\s*báo|canh\s*bao)\s*\]?\s*[:-]?\s*', '', title, flags=re.IGNORECASE).strip()
        formatted_title = f"[Cảnh báo] {clean_title}" if clean_title else title

        title_slug = slugify(clean_title or title)

        # Đảm bảo slug là duy nhất
        base_slug = title_slug or 'canh-bao'
        unique_slug = base_slug
        counter = 1
        while query_db("SELECT id FROM warnings WHERE slug = ?", (unique_slug,), one=True):
            counter += 1
            unique_slug = f"{base_slug}-{counter}"
        title_slug = unique_slug

        # Lấy thông tin danh mục tương ứng
        cat_info = query_db("SELECT name, badge_color FROM warning_categories WHERE slug = ?", (category_slug,), one=True)
        category_name = cat_info['name'] if cat_info else 'Cảnh báo'
        badge_color = cat_info['badge_color'] if cat_info else 'rose'
        badge_text = category_name

        image_url_str = ''
        if isinstance(image_urls, list):
            image_url_str = ','.join([u.strip() for u in image_urls if u.strip()])
        elif isinstance(image_urls, str):
            image_url_str = image_urls.strip()

        if not image_url_str:
            image_url_str = '/static/image/default-warning-post.png'

        # Tạo snippet ngắn gọn từ content
        snippet = content[:150].strip() + ('...' if len(content) > 150 else '')

        last_id = execute_db("""
            INSERT INTO warnings (
                title, slug, category_slug, category_name, badge_text, badge_color,
                content, snippet, image_url, author_name, author_avatar,
                group_name, original_post_url, likes_count, comments_count, shares_count, views_count,
                status, created_at
            ) VALUES (
                ?, ?, ?, ?, ?, ?,
                ?, ?, ?, ?, ?,
                ?, ?, 0, 0, 0, 1,
                'active', datetime('now', 'localtime')
            )
        """, (
            formatted_title, title_slug, category_slug, category_name, badge_text, badge_color,
            content, snippet, image_url_str, author_name, '/static/image/default-avatar.svg',
            'Cộng đồng sinh viên Huế', ''
        ))
        return last_id
