import sys
import os
import unittest

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), '..')))
import src
from src.database.db import db
from src.database.models import Job, Category, FacebookGroup

class TestPartTimeHueBackend(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.app = src.create_app()
        cls.client = cls.app.test_client()

        # Tạo 1 job và category phục vụ kiểm thử đơn vị
        with cls.app.app_context():
            test_cat = Category(id=999, slug='test-cat', name='Danh mục test', icon='fa-solid fa-briefcase')
            test_group = FacebookGroup(id=999, name='Nhóm test', link='https://facebook.com', is_extra=False)
            test_job = Job(
                id=999,
                title='Tuyển cộng tác viên bán hàng test',
                description='Mô tả công việc bán hàng test',
                salary='3 - 5 triệu',
                location='bo-nam',
                shift='sang',
                contact_zalo='https://zalo.me/0901234567',
                contact_facebook='https://m.me/parttimehue',
                status='active'
            )
            db.session.add(test_cat)
            db.session.add(test_group)
            db.session.add(test_job)
            db.session.commit()

    @classmethod
    def tearDownClass(cls):
        # Dọn dẹp dữ liệu test để đảm bảo database luôn sạch 100%
        with cls.app.app_context():
            Job.query.filter_by(id=999).delete()
            Category.query.filter_by(id=999).delete()
            FacebookGroup.query.filter_by(id=999).delete()
            db.session.commit()

    def test_api_jobs_pagination(self):
        res = self.client.get('/api/jobs?page=1&limit=10')
        self.assertEqual(res.status_code, 200)
        json_data = res.get_json()
        self.assertTrue(json_data['success'])
        self.assertGreaterEqual(json_data['pagination']['total'], 1)

    def test_api_jobs_filter_shift(self):
        res = self.client.get('/api/jobs?shift=sang')
        self.assertEqual(res.status_code, 200)
        json_data = res.get_json()
        self.assertTrue(json_data['success'])
        self.assertGreaterEqual(json_data['pagination']['total'], 1)

    def test_api_jobs_filter_location(self):
        res = self.client.get('/api/jobs?location=bo-nam')
        self.assertEqual(res.status_code, 200)
        json_data = res.get_json()
        self.assertTrue(json_data['success'])
        self.assertGreaterEqual(json_data['pagination']['total'], 1)

    def test_api_jobs_search(self):
        res = self.client.get('/api/jobs?q=bán hàng')
        self.assertEqual(res.status_code, 200)
        json_data = res.get_json()
        self.assertTrue(json_data['success'])
        self.assertGreaterEqual(json_data['pagination']['total'], 1)

    def test_api_job_detail(self):
        res = self.client.get('/api/jobs/999')
        self.assertEqual(res.status_code, 200)
        json_data = res.get_json()
        self.assertTrue(json_data['success'])
        data = json_data['data']
        self.assertEqual(data['id'], 999)
        self.assertIn('title', data)
        self.assertIn('description', data)
        self.assertIn('contact_zalo', data)

    def test_api_job_detail_404(self):
        res = self.client.get('/api/jobs/88888')
        self.assertEqual(res.status_code, 404)

    def test_api_categories(self):
        res = self.client.get('/api/categories')
        self.assertEqual(res.status_code, 200)
        json_data = res.get_json()
        self.assertTrue(json_data['success'])
        self.assertIsInstance(json_data['data'], list)

    def test_api_groups(self):
        res = self.client.get('/api/groups')
        self.assertEqual(res.status_code, 200)
        json_data = res.get_json()
        self.assertTrue(json_data['success'])
        data = json_data['data']
        self.assertIn('main', data)
        self.assertIn('extra', data)

    def test_views_index(self):
        res = self.client.get('/')
        self.assertEqual(res.status_code, 200)
        res_alias = self.client.get('/trang-chu')
        self.assertEqual(res_alias.status_code, 200)

    def test_views_detail_path(self):
        res = self.client.get('/chi-tiet-viec-lam/999')
        self.assertEqual(res.status_code, 200)
        res_alias = self.client.get('/chi-tiet/999')
        self.assertEqual(res_alias.status_code, 200)
        res_alias2 = self.client.get('/viec-lam/999')
        self.assertEqual(res_alias2.status_code, 200)

    def test_views_about(self):
        res = self.client.get('/gioi-thieu')
        self.assertEqual(res.status_code, 200)

    def test_python_models_auto_sync_column(self):
        """Kiểm tra tính năng: thêm cột mới trong Python Model sẽ tự động được thêm vào SQLite"""
        import sqlite3
        from sqlalchemy import Column, String
        from src.database.models import Job
        from src.database.init_db import sync_table_columns

        test_col_name = 'auto_synced_custom_column'
        if test_col_name not in Job.__table__.columns:
            Job.__table__.append_column(Column(test_col_name, String(100), nullable=True))

        conn = sqlite3.connect(self.app.config['DATABASE_PATH'])
        sync_table_columns(conn, Job)

        cur = conn.cursor()
        cur.execute("PRAGMA table_info(jobs);")
        columns = [row[1] for row in cur.fetchall()]
        conn.close()

        self.assertIn(test_col_name, columns)

if __name__ == '__main__':
    unittest.main()
