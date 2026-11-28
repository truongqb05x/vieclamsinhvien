"""
Category Service (services/category_service.py)
Xử lý dữ liệu danh mục công việc
"""

from src.database.connection import query_db
from src.models.category import Category

class CategoryService:
    @staticmethod
    def get_all_categories():
        """Lấy danh sách tất cả các danh mục việc làm kèm số lượng công việc thực tế từ DB"""
        sql = """
            SELECT c.*, COUNT(j.id) as real_job_count
            FROM categories c
            LEFT JOIN jobs j ON j.category_slug = c.slug AND j.status = 'active'
            GROUP BY c.id
            ORDER BY c.sort_order ASC, c.id ASC
        """
        rows = query_db(sql)
        categories = []
        for r in rows:
            cat_dict = Category.from_row(r).to_dict()
            cat_dict['job_count'] = r['real_job_count']
            categories.append(cat_dict)
        return categories
