"""
Category Model (models/category.py)
Re-export từ src.database.models để thống nhất định nghĩa bảng trong Python
"""

from src.database.models import Category

__all__ = ['Category']
