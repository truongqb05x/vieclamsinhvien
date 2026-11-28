"""
Facebook Group Service (services/group_service.py)
Xử lý dữ liệu các nhóm Facebook nguồn tuyển dụng
"""

from src.database.connection import query_db
from src.models.facebook_group import FacebookGroup

class GroupService:
    @staticmethod
    def get_all_groups(include_extra=True):
        """
        Lấy danh sách nhóm Facebook nguồn tuyển dụng
        :param include_extra: Nếu False chỉ lấy 4 nhóm chính, nếu True lấy toàn bộ
        """
        if include_extra:
            rows = query_db("SELECT * FROM facebook_groups ORDER BY sort_order ASC, id ASC")
        else:
            rows = query_db("SELECT * FROM facebook_groups WHERE is_extra = 0 ORDER BY sort_order ASC, id ASC")
        return [FacebookGroup.from_row(r).to_dict() for r in rows]

    @staticmethod
    def get_featured_and_extra_groups():
        """Lấy danh sách nhóm tách biệt thành 2 mảng: nhóm chính (4) và nhóm mở rộng (4)"""
        all_groups = GroupService.get_all_groups(include_extra=True)
        main_groups = [g for g in all_groups if not g.get('is_extra')]
        extra_groups = [g for g in all_groups if g.get('is_extra')]
        return {
            'main': main_groups,
            'extra': extra_groups
        }
