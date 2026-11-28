"""
Configuration Module (config.py)
Cấu hình các tham số môi trường, đường dẫn database, thư mục static và template
"""

import os

BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), '..'))

class Config:
    """Cấu hình cơ bản của ứng dụng"""
    SECRET_KEY = os.environ.get('SECRET_KEY', 'parttime-hue-secret-key-2026-safe-and-secure')
    
    # Đường dẫn thư mục templates và static
    TEMPLATE_FOLDER = os.path.join(BASE_DIR, 'templates')
    STATIC_FOLDER = os.path.join(BASE_DIR, 'static')
    
    # Đường dẫn database SQLite
    DATA_DIR = os.path.join(BASE_DIR, 'data')
    DATABASE_PATH = os.path.join(DATA_DIR, 'vieclam.db')
    SQLALCHEMY_DATABASE_URI = f"sqlite:///{DATABASE_PATH.replace(os.sep, '/')}"
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # Phân trang mặc định
    ITEMS_PER_PAGE = 10
    
    # JSON encoding UTF-8
    JSON_AS_ASCII = False
    JSON_SORT_KEYS = False

class DevelopmentConfig(Config):
    DEBUG = True

class ProductionConfig(Config):
    DEBUG = False

config_by_name = {
    'development': DevelopmentConfig,
    'production': ProductionConfig,
    'default': DevelopmentConfig
}
