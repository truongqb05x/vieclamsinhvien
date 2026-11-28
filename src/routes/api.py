"""
RESTful API Blueprint (routes/api.py)
Cung cấp các endpoints JSON phục vụ ứng dụng frontend, tìm kiếm realtime và các tương tác động
"""

from flask import Blueprint, jsonify, request
from src.services.job_service import JobService
from src.services.category_service import CategoryService
from src.services.group_service import GroupService

api_bp = Blueprint('api', __name__, url_prefix='/api')

@api_bp.route('/jobs', methods=['GET'])
def get_jobs():
    """
    API lấy danh sách việc làm có hỗ trợ tìm kiếm từ khóa, lọc theo khu vực,
    buổi làm việc, danh mục và phân trang
    """
    q = request.args.get('q', '').strip()
    location = request.args.get('location', '').strip()
    shift = request.args.get('shift', '').strip()
    category = request.args.get('category', '').strip()
    sort = request.args.get('sort', 'latest').strip()
    page = request.args.get('page', 1, type=int)
    limit = request.args.get('limit', 10, type=int)

    result = JobService.get_jobs(
        q=q,
        location=location,
        shift=shift,
        category=category,
        sort=sort,
        page=page,
        limit=limit
    )

    return jsonify({
        'success': True,
        'data': result['items'],
        'pagination': result['pagination']
    }), 200

@api_bp.route('/jobs/<int:job_id>', methods=['GET'])
def get_job_detail(job_id):
    """API lấy chi tiết công việc theo ID kèm danh sách công việc liên quan"""
    job = JobService.get_job_by_id(job_id)
    if not job:
        return jsonify({
            'success': False,
            'message': f'Không tìm thấy công việc có ID {job_id}'
        }), 404

    related_jobs = JobService.get_related_jobs(job_id, limit=5)

    return jsonify({
        'success': True,
        'data': job,
        'related_jobs': related_jobs
    }), 200

@api_bp.route('/categories', methods=['GET'])
def get_categories():
    """API lấy danh sách các danh mục việc làm"""
    categories = CategoryService.get_all_categories()
    return jsonify({
        'success': True,
        'data': categories
    }), 200

@api_bp.route('/groups', methods=['GET'])
def get_groups():
    """API lấy danh sách các nhóm Facebook nguồn tuyển dụng"""
    groups_data = GroupService.get_featured_and_extra_groups()
    return jsonify({
        'success': True,
        'data': groups_data
    }), 200

@api_bp.route('/stats', methods=['GET'])
def get_stats():
    """API lấy số liệu thống kê hệ thống"""
    stats = JobService.get_system_stats()
    return jsonify({
        'success': True,
        'data': stats
    }), 200
