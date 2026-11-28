"""
Views Blueprint (routes/views.py)
Phục vụ các trang HTML giao diện người dùng thuần Việt (Server-Side Rendering)
Đường dẫn sạch sẽ, thân thiện SEO, không có phần mở rộng .html
"""

import re
from flask import Blueprint, render_template, request, abort
from src.services.job_service import JobService
from src.services.category_service import CategoryService
from src.services.group_service import GroupService
from src.utils.slug import slugify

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
@views_bp.route('/chi-tiet-viec-lam/<path:slug>')
@views_bp.route('/chi-tiet/<int:job_id>')
@views_bp.route('/chi-tiet/<path:slug>')
@views_bp.route('/viec-lam/<int:job_id>')
@views_bp.route('/viec-lam/<path:slug>')
def detail(job_id=None, slug=None):
    """Trang chi tiết công việc theo ID hoặc slug thân thiện SEO"""
    if not job_id and slug:
        m = re.search(r'(?:^|-)(\d+)$', slug)
        if m:
            job_id = int(m.group(1))
        elif slug.isdigit():
            job_id = int(slug)

    if not job_id:
        abort(404)

    job = JobService.get_job_by_id(job_id, increment_view=False)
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

@views_bp.route('/canh-bao')
@views_bp.route('/canh-bao-viec-lam')
def warning():
    """Trang cảnh báo việc làm (Bố cục theo ảnh thiết kế)"""
    from src.services.warning_service import WarningService
    q = request.args.get('q', '').strip()
    category = request.args.get('category', '').strip()
    page = request.args.get('page', 1, type=int)

    warnings_data = WarningService.get_warnings(q=q, category=category, page=page, limit=6)
    categories_data = WarningService.get_warning_categories()
    stats = WarningService.get_warning_stats()
    recent_posts = WarningService.get_recent_warnings(limit=5)
    groups = GroupService.get_featured_and_extra_groups()

    # Lấy bài viết đầu tiên làm bài hiển thị chi tiết mặc định
    post = warnings_data['items'][0] if warnings_data['items'] else WarningService.get_warning_by_id(1)
    if not post:
        post = WarningService.get_warning_by_id(1)

    post_id = post['id'] if post else 1
    related_posts = WarningService.get_related_warnings(post_id, limit=4)
    comments = WarningService.get_comments(post_id)

    return render_template(
        'canh-bao.html',
        post=post,
        related_posts=related_posts,
        comments=comments,
        warnings=warnings_data['items'],
        pagination=warnings_data['pagination'],
        categories_data=categories_data,
        stats=stats,
        recent_posts=recent_posts,
        groups=groups,
        current_category=category,
        current_q=q
    )

@views_bp.route('/canh-bao/<int:warning_id>')
@views_bp.route('/canh-bao/<path:slug>')
@views_bp.route('/canh-bao-viec-lam/<int:warning_id>')
@views_bp.route('/canh-bao-viec-lam/<path:slug>')
def warning_detail(warning_id=None, slug=None):
    """Trang chi tiết bài viết cảnh báo việc làm (Giao diện Ảnh 2)"""
    from src.services.warning_service import WarningService
    
    identifier = warning_id if warning_id is not None else slug
    if not identifier:
        abort(404)

    post = WarningService.get_warning_by_id_or_slug(identifier, increment_view=True)
    if not post:
        abort(404)

    warning_id = post['id']
    related_posts = WarningService.get_related_warnings(warning_id, post.get('category_slug'), limit=4)
    comments = WarningService.get_comments(warning_id)
    groups = GroupService.get_featured_and_extra_groups()
    stats = WarningService.get_warning_stats()

    return render_template(
        'canh-bao-detail.html',
        post=post,
        related_posts=related_posts,
        comments=comments,
        groups=groups,
        stats=stats
    )
