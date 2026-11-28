"""
Facebook Group Model (models/facebook_group.py)
Re-export từ src.database.models để thống nhất định nghĩa bảng trong Python
"""

from src.database.models import FacebookGroup

__all__ = ['FacebookGroup']
