"""
Application Factory (src/__init__.py)
Khởi tạo và cấu hình ứng dụng Flask chuyên nghiệp theo mô hình Factory
"""

import os
from flask import Flask, jsonify, render_template, request
from flask_cors import CORS
from src.config import config_by_name, Config
from src.database.db import db
from src.database.connection import close_db
from src.database.init_db import init_db
from src.routes.views import views_bp
from src.routes.api import api_bp

def create_app(config_name='default'):
    """
    Hàm khởi tạo ứng dụng Flask (Application Factory Pattern)
    """
    app_config = config_by_name.get(config_name, Config)
    
    app = Flask(
        __name__,
        template_folder=app_config.TEMPLATE_FOLDER,
        static_folder=app_config.STATIC_FOLDER
    )
    
    # Nạp cấu hình
    app.config.from_object(app_config)
    
    # Cấu hình CORS cho phép gọi API an toàn
    CORS(app, resources={r"/api/*": {"origins": "*"}})
    
    # Khởi tạo SQLAlchemy với Flask App
    db.init_app(app)

    # Đăng ký teardown request để tự động đóng kết nối SQLite
    app.teardown_appcontext(close_db)
    
    # Tự động đồng bộ cấu trúc database từ Python Models
    with app.app_context():
        init_db(app)
            
    # Đăng ký các Blueprints
    app.register_blueprint(views_bp)
    app.register_blueprint(api_bp)

    # Đăng ký custom Jinja filters
    from src.utils.format_views import format_views
    app.jinja_env.filters['format_views'] = format_views
    
    # Xử lý lỗi 404
    @app.errorhandler(404)
    def page_not_found(e):
        if request.path.startswith('/api/'):
            return jsonify({'success': False, 'message': 'API endpoint không tồn tại'}), 404
        return render_template('index.html', categories=[], groups={'main': [], 'extra': []}, stats={}), 404

    # Xử lý lỗi 500
    @app.errorhandler(500)
    def internal_server_error(e):
        if request.path.startswith('/api/'):
            return jsonify({'success': False, 'message': 'Lỗi máy chủ nội bộ', 'error': str(e)}), 500
        return render_template('index.html', categories=[], groups={'main': [], 'extra': []}, stats={}), 500
        
    return app
