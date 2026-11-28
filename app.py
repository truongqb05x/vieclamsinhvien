"""
PartTime Hue - Điểm khởi chạy ứng dụng (app.py)
Tập tin duy nhất ở root có nhiệm vụ đăng ký và khởi chạy máy chủ web Flask
Mọi logic backend được phân tách rõ ràng trong thư mục src/
"""

import os
from src import create_app

# Khởi tạo instance ứng dụng thông qua Application Factory
env = os.environ.get('FLASK_ENV', 'development')
app = create_app(config_name=env)

if __name__ == '__main__':
    port = int(os.environ.get('PORT', 5000))
    app.run(host='127.0.0.1', port=port, debug=True)
