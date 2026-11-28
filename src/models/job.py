"""
Job Model (models/job.py)
Re-export từ src.database.models để thống nhất định nghĩa bảng trong Python
"""

from src.database.models import Job

__all__ = ['Job']
