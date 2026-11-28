"""
Job Service (services/job_service.py)
Xử lý toàn bộ logic nghiệp vụ liên quan đến công việc: tìm kiếm, lọc, phân trang, lấy chi tiết
"""

import math
from src.database.connection import query_db, execute_db
from src.models.job import Job

class JobService:
    @staticmethod
    def get_jobs(q=None, location=None, shift=None, category=None, sort='latest', page=1, limit=10):
        """
        Lấy danh sách công việc theo bộ lọc (tìm kiếm từ khóa, khu vực, buổi làm việc, danh mục, sắp xếp)
        và phân trang chuyên nghiệp.
        """
        page = max(1, int(page))
        limit = max(1, min(100, int(limit)))
        offset = (page - 1) * limit

        where_clauses = ["(status = 'active' OR status IS NULL)"]
        params = []

        # 1. Lọc từ khóa tìm kiếm
        if q and q.strip():
            kw = f"%{q.strip().lower()}%"
            where_clauses.append("(LOWER(title) LIKE ? OR LOWER(description) LIKE ? OR LOWER(group_name) LIKE ?)")
            params.extend([kw, kw, kw])

        # 2. Lọc khu vực
        if location and location.strip():
            where_clauses.append("location = ?")
            params.append(location.strip())

        # 3. Lọc buổi làm việc
        if shift and shift.strip():
            where_clauses.append("shift = ?")
            params.append(shift.strip())

        # 4. Lọc danh mục
        if category and category.strip() and category.strip() != 'all':
            where_clauses.append("category_slug = ?")
            params.append(category.strip())

        # 5. Xử lý logic lọc và sắp xếp theo tab
        if sort == 'popular':
            # Phổ biến: sắp xếp theo lượt xem nhiều nhất, điều kiện trong vòng 7 ngày gần nhất
            where_clauses.append("created_at >= datetime('now', '-7 days', 'localtime')")
            order_by_sql = "views_count DESC, created_at DESC, id DESC"
        elif sort == 'salary':
            # Lương cao: sắp xếp theo mức lương ước tính giảm dần
            order_by_sql = """
                CASE 
                    WHEN LOWER(salary) LIKE '%triệu%' OR LOWER(salary) LIKE '%tr%' THEN CAST(salary AS REAL) * 1000000
                    WHEN LOWER(salary) LIKE '%k/ngày%' OR LOWER(salary) LIKE '%k / ngày%' THEN CAST(salary AS REAL) * 1000 * 26
                    WHEN LOWER(salary) LIKE '%k/tháng%' OR LOWER(salary) LIKE '%k / tháng%' THEN CAST(salary AS REAL) * 1000
                    WHEN LOWER(salary) LIKE '%k/giờ%' OR LOWER(salary) LIKE '%k/h%' OR LOWER(salary) LIKE '%k / giờ%' THEN CAST(salary AS REAL) * 1000 * 150
                    WHEN LOWER(salary) LIKE '%k%' THEN CAST(salary AS REAL) * 1000
                    ELSE CAST(salary AS REAL)
                END DESC, created_at DESC, id DESC
            """
        else:
            # Mới nhất (mặc định): sắp xếp theo thời gian đăng giảm dần
            order_by_sql = "created_at DESC, id DESC"

        where_sql = " AND ".join(where_clauses)

        # Đếm tổng số bản ghi khớp tiêu chí
        count_sql = f"SELECT COUNT(*) as total FROM jobs WHERE {where_sql}"
        count_res = query_db(count_sql, params, one=True)
        total = count_res['total'] if count_res else 0
        total_pages = math.ceil(total / limit) if total > 0 else 1

        # Lấy danh sách công việc theo trang
        data_sql = f"""
            SELECT * FROM jobs 
            WHERE {where_sql} 
            ORDER BY {order_by_sql}
            LIMIT ? OFFSET ?
        """
        rows = query_db(data_sql, params + [limit, offset])
        jobs = [Job.from_row(r).to_dict() for r in rows]

        return {
            'items': jobs,
            'pagination': {
                'page': page,
                'limit': limit,
                'total': total,
                'total_items': total,
                'pages': total_pages,
                'total_pages': total_pages,
                'has_prev': page > 1,
                'has_next': page < total_pages,
                'start_index': offset + 1 if total > 0 else 0,
                'end_index': min(offset + limit, total)
            }
        }

    @staticmethod
    def get_job_by_id(job_id, increment_view=False):
        """Lấy thông tin chi tiết một công việc theo ID, tùy chọn tăng view count"""
        if increment_view:
            execute_db("UPDATE jobs SET views_count = views_count + 1 WHERE id = ?", (job_id,))

        job_row = query_db("SELECT * FROM jobs WHERE id = ?", (job_id,), one=True)
        if not job_row:
            return None
        
        return Job.from_row(job_row).to_dict()

    @staticmethod
    def increment_view(job_id):
        """Tăng số lượt xem của công việc thêm 1"""
        execute_db("UPDATE jobs SET views_count = views_count + 1 WHERE id = ?", (job_id,))
        row = query_db("SELECT views_count FROM jobs WHERE id = ?", (job_id,), one=True)
        return row['views_count'] if row else 0

    @staticmethod
    def get_related_jobs(job_id, limit=4):
        """Lấy danh sách các công việc liên quan (cùng danh mục hoặc khu vực)"""
        current = query_db("SELECT category_slug, location FROM jobs WHERE id = ?", (job_id,), one=True)
        if not current:
            rows = query_db("SELECT * FROM jobs WHERE id != ? LIMIT ?", (job_id, limit))
        else:
            rows = query_db("""
                SELECT * FROM jobs 
                WHERE id != ? AND (category_slug = ? OR location = ?)
                ORDER BY id ASC
                LIMIT ?
            """, (job_id, current['category_slug'], current['location'], limit))
            
            # Fallback nếu chưa đủ số lượng
            if len(rows) < limit:
                existing_ids = [job_id] + [r['id'] for r in rows]
                placeholders = ','.join(['?'] * len(existing_ids))
                needed = limit - len(rows)
                more_rows = query_db(f"SELECT * FROM jobs WHERE id NOT IN ({placeholders}) LIMIT ?", existing_ids + [needed])
                rows = list(rows) + list(more_rows)

        return [Job.from_row(r).to_dict() for r in rows]

    @staticmethod
    def get_system_stats():
        """Lấy số liệu thống kê hệ thống thực tế từ Database"""
        total_row = query_db("SELECT COUNT(*) as count FROM jobs WHERE status = 'active'", one=True)
        total_jobs = total_row['count'] if total_row else 0

        today_row = query_db(
            "SELECT COUNT(*) as count FROM jobs WHERE status = 'active' AND date(created_at) = date('now', 'localtime')",
            one=True
        )
        today_jobs = today_row['count'] if today_row else 0

        return {
            'total_jobs': total_jobs,
            'today_jobs': today_jobs
        }
