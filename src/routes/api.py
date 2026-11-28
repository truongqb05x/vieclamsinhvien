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
    """API lấy chi tiết công việc theo ID kèm danh sách công việc liên quan (tự động tăng view +1)"""
    job = JobService.get_job_by_id(job_id, increment_view=True)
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

@api_bp.route('/jobs/<int:job_id>/view', methods=['POST'])
def increment_job_view(job_id):
    """API tăng lượt xem (+1 view) cho công việc"""
    views_count = JobService.increment_view(job_id)
    if not views_count:
        return jsonify({
            'success': False,
            'message': f'Không tìm thấy công việc có ID {job_id}'
        }), 404
    return jsonify({
        'success': True,
        'views_count': views_count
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

# ================= CÁC API BÀI VIẾT CẢNH BÁO =================

@api_bp.route('/warnings', methods=['GET'])
def get_warnings():
    """API lấy danh sách bài viết cảnh báo"""
    from src.services.warning_service import WarningService
    q = request.args.get('q', '').strip()
    category = request.args.get('category', '').strip()
    page = request.args.get('page', 1, type=int)
    limit = request.args.get('limit', 10, type=int)

    result = WarningService.get_warnings(q=q, category=category, page=page, limit=limit)
    categories = WarningService.get_warning_categories()
    stats = WarningService.get_warning_stats()

    return jsonify({
        'success': True,
        'data': result['items'],
        'pagination': result['pagination'],
        'categories': categories,
        'stats': stats
    }), 200

@api_bp.route('/warnings', methods=['POST'])
def create_warning():
    """API gửi bài viết cảnh báo mới với hỗ trợ tải lên nhiều ảnh"""
    import os
    import uuid
    from werkzeug.utils import secure_filename
    from src.services.warning_service import WarningService

    # Hỗ trợ cả multipart/form-data và application/json
    if request.is_json:
        data = request.get_json() or {}
        title = data.get('title', '').strip()
        category = data.get('category', 'canh-bao-viec-lam').strip()
        content = data.get('content', '').strip()
        image_urls = data.get('images', [])
    else:
        title = request.form.get('title', '').strip()
        category = request.form.get('category', 'canh-bao-viec-lam').strip()
        content = request.form.get('content', '').strip()
        
        # Xử lý các file ảnh được tải lên
        image_urls = []
        uploaded_files = request.files.getlist('images') or request.files.getlist('image')
        upload_folder = os.path.join('static', 'uploads', 'warnings')
        os.makedirs(upload_folder, exist_ok=True)

        for file in uploaded_files:
            if file and file.filename:
                orig_name = secure_filename(file.filename) or 'image.jpg'
                ext = os.path.splitext(orig_name)[1].lower() or '.jpg'
                unique_name = f"{uuid.uuid4().hex[:12]}_{orig_name}"
                save_path = os.path.join(upload_folder, unique_name)
                file.save(save_path)
                image_urls.append(f"/static/uploads/warnings/{unique_name}")

    if not title:
        return jsonify({'success': False, 'message': 'Vui lòng nhập tiêu đề cảnh báo'}), 400

    if not content:
        return jsonify({'success': False, 'message': 'Vui lòng nhập nội dung chi tiết cảnh báo'}), 400

    new_id = WarningService.create_warning(
        title=title,
        content=content,
        category_slug=category,
        image_urls=image_urls,
        author_name='Người dùng ẩn danh'
    )

    new_post = WarningService.get_warning_by_id(new_id, increment_view=False)
    redirect_url = new_post['detail_url'] if new_post else f'/canh-bao/{new_id}'

    return jsonify({
        'success': True,
        'message': 'Đã gửi bài viết cảnh báo thành công',
        'warning_id': new_id,
        'redirect_url': redirect_url
    }), 201

@api_bp.route('/warnings/<int:warning_id>', methods=['GET'])
def get_warning_detail(warning_id):
    """API lấy chi tiết bài viết cảnh báo kèm bài liên quan và bình luận"""
    from src.services.warning_service import WarningService
    post = WarningService.get_warning_by_id(warning_id, increment_view=True)
    if not post:
        return jsonify({
            'success': False,
            'message': f'Không tìm thấy bài viết cảnh báo có ID {warning_id}'
        }), 404

    related = WarningService.get_related_warnings(warning_id, post.get('category_slug'), limit=5)
    comments = WarningService.get_comments(warning_id)

    return jsonify({
        'success': True,
        'data': post,
        'related_posts': related,
        'comments': comments
    }), 200

@api_bp.route('/warnings/<int:warning_id>/comments', methods=['POST'])
def add_warning_comment(warning_id):
    """API gửi bình luận bài viết cảnh báo"""
    from src.services.warning_service import WarningService
    data = request.get_json(silent=True) or request.form
    author_name = data.get('author_name', '').strip() or 'Người dùng ẩn danh'
    content = data.get('content', '').strip()

    if not content:
        return jsonify({
            'success': False,
            'message': 'Nội dung bình luận không được để trống'
        }), 400

    comment_id = WarningService.add_comment(
        warning_id=warning_id,
        author_name=author_name,
        content=content
    )

    return jsonify({
        'success': True,
        'message': 'Đã gửi bình luận thành công',
        'comment_id': comment_id
    }), 201
