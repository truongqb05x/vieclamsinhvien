"""
Views Blueprint (routes/views.py)
Phục vụ các trang HTML giao diện người dùng thuần Việt (Server-Side Rendering)
Đường dẫn sạch sẽ, thân thiện SEO, không có phần mở rộng .html
"""

from flask import Blueprint, render_template, request, abort
from src.services.job_service import JobService
from src.services.category_service import CategoryService
from src.services.group_service import GroupService

views_bp = Blueprint('views', __name__)

@views_bp.route('/')
@views_bp.route('/trang-chu')
def index():
    """Trang chủ danh sách việc làm"""
    q = request.args.get('q', '').strip()
    location = request.args.get('location', '').strip()
    shift = request.args.get('shift', '').strip()
    category = request.args.get('category', '').strip()
    sort = request.args.get('sort', 'latest').strip()
    page = request.args.get('page', 1, type=int)

    # Lấy dữ liệu công việc, danh mục và nhóm nguồn từ Database
    jobs_data = JobService.get_jobs(q=q, location=location, shift=shift, category=category, sort=sort, page=page, limit=10)
    categories = CategoryService.get_all_categories()
    groups = GroupService.get_featured_and_extra_groups()
    stats = JobService.get_system_stats()

    return render_template(
        'index.html',
        jobs=jobs_data['items'],
        pagination=jobs_data['pagination'],
        categories=categories,
        groups=groups,
        stats=stats,
        current_filters={'q': q, 'location': location, 'shift': shift, 'category': category, 'sort': sort}
    )

@views_bp.route('/chi-tiet-viec-lam/<int:job_id>')
@views_bp.route('/chi-tiet/<int:job_id>')
@views_bp.route('/viec-lam/<int:job_id>')
def detail(job_id):
    """Trang chi tiết công việc theo ID (Đường dẫn thuần Việt)"""
    job = JobService.get_job_by_id(job_id)
    if not job:
        abort(404)
        
    related_jobs = JobService.get_related_jobs(job_id, limit=5)
    categories = CategoryService.get_all_categories()
    groups = GroupService.get_featured_and_extra_groups()
    stats = JobService.get_system_stats()
    
    return render_template(
        'detail.html',
        job=job,
        related_jobs=related_jobs,
        categories=categories,
        groups=groups,
        stats=stats
    )

@views_bp.route('/gioi-thieu')
def about():
    """Trang giới thiệu PartTime Hue (Đường dẫn thuần Việt)"""
    return render_template('about.html')
