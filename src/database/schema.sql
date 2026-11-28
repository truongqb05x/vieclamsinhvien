-- ==========================================================
-- PartTime Hue - Database Schema (schema.sql)
-- Khởi tạo cấu trúc các bảng cho nền tảng việc làm sinh viên Huế
-- ==========================================================

-- 1. BẢNG DANH MỤC CÔNG VIỆC
CREATE TABLE IF NOT EXISTS categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    icon VARCHAR(50) NOT NULL,
    job_count INTEGER DEFAULT 0,
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 2. BẢNG NHÓM FACEBOOK NGUỒN
CREATE TABLE IF NOT EXISTS facebook_groups (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name VARCHAR(150) NOT NULL,
    link VARCHAR(255) DEFAULT 'https://facebook.com',
    is_extra BOOLEAN DEFAULT 0, -- 0: 4 nhóm hiển thị mặc định, 1: 4 nhóm hiển thị khi bấm Xem thêm
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 3. BẢNG CÔNG VIỆC (JOBS)
CREATE TABLE IF NOT EXISTS jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    requirements TEXT,
    benefits TEXT,
    salary VARCHAR(100) NOT NULL,
    salary_detail VARCHAR(150),
    location VARCHAR(50) NOT NULL,       -- 'bo-nam', 'bo-bac', 'truong-bia', 'pho-tay', 'huong-thuy', 'huong-tra'
    location_detail VARCHAR(255),
    shift VARCHAR(50) NOT NULL,          -- 'sang', 'trua', 'toi', 'ca-ngay'
    shift_detail VARCHAR(255),
    category_slug VARCHAR(50),
    group_id INTEGER,
    group_name VARCHAR(150),
    time_ago VARCHAR(50) DEFAULT 'Vừa xong',
    image_url VARCHAR(255),
    avatar_type VARCHAR(20) DEFAULT 'image', -- 'image', 'letter', 'icon', 'dog'
    avatar_letter VARCHAR(5),
    avatar_letter_bg VARCHAR(20),
    avatar_icon VARCHAR(50),
    avatar_icon_bg VARCHAR(20),
    contact_zalo VARCHAR(255) DEFAULT 'https://zalo.me/0901234567',
    contact_facebook VARCHAR(255) DEFAULT 'https://m.me/parttimehue',
    original_post_url VARCHAR(255) DEFAULT 'https://facebook.com',
    status VARCHAR(20) DEFAULT 'active', -- 'active', 'closed'
    views_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_slug) REFERENCES categories (slug) ON DELETE SET NULL,
    FOREIGN KEY (group_id) REFERENCES facebook_groups (id) ON DELETE SET NULL
);

-- 4. BẢNG THỐNG KÊ HỆ THỐNG
CREATE TABLE IF NOT EXISTS system_stats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    stat_key VARCHAR(50) UNIQUE NOT NULL,
    stat_value VARCHAR(50) NOT NULL,
    stat_label VARCHAR(100) NOT NULL,
    icon VARCHAR(50),
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Chỉ mục (Indexes) tối ưu hóa truy vấn tìm kiếm và lọc
CREATE INDEX IF NOT EXISTS idx_jobs_location ON jobs (location);
CREATE INDEX IF NOT EXISTS idx_jobs_shift ON jobs (shift);
CREATE INDEX IF NOT EXISTS idx_jobs_category ON jobs (category_slug);
CREATE INDEX IF NOT EXISTS idx_jobs_status ON jobs (status);
CREATE INDEX IF NOT EXISTS idx_jobs_created_at ON jobs (created_at DESC);

-- 5. BẢNG DANH MỤC CẢNH BÁO
CREATE TABLE IF NOT EXISTS warning_categories (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    slug VARCHAR(50) UNIQUE NOT NULL,
    name VARCHAR(100) NOT NULL,
    icon VARCHAR(50) DEFAULT 'fa-solid fa-triangle-exclamation',
    badge_color VARCHAR(30) DEFAULT 'rose',
    sort_order INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 6. BẢNG BÀI VIẾT CẢNH BÁO
CREATE TABLE IF NOT EXISTS warnings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255),
    category_slug VARCHAR(50),
    category_name VARCHAR(100) DEFAULT 'Cảnh báo',
    badge_text VARCHAR(50) DEFAULT 'Cảnh báo',
    badge_color VARCHAR(30) DEFAULT 'rose',
    content TEXT NOT NULL,
    snippet VARCHAR(500),
    image_url VARCHAR(255),
    author_name VARCHAR(100) DEFAULT 'Cộng đồng sinh viên',
    author_avatar VARCHAR(255),
    group_name VARCHAR(150) DEFAULT 'Việc Làm Sinh Viên Huế',
    group_id INTEGER,
    original_post_url VARCHAR(255) DEFAULT 'https://facebook.com',
    likes_count INTEGER DEFAULT 0,
    comments_count INTEGER DEFAULT 0,
    shares_count INTEGER DEFAULT 0,
    views_count INTEGER DEFAULT 0,
    status VARCHAR(20) DEFAULT 'active',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_slug) REFERENCES warning_categories (slug) ON DELETE SET NULL
);

-- 7. BẢNG BÌNH LUẬN BÀI VIẾT CẢNH BÁO
CREATE TABLE IF NOT EXISTS warning_comments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    warning_id INTEGER NOT NULL,
    author_name VARCHAR(100) NOT NULL,
    author_avatar VARCHAR(255),
    content TEXT NOT NULL,
    likes_count INTEGER DEFAULT 0,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (warning_id) REFERENCES warnings (id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_warnings_category ON warnings (category_slug);
CREATE INDEX IF NOT EXISTS idx_warnings_status ON warnings (status);
CREATE INDEX IF NOT EXISTS idx_warnings_created_at ON warnings (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_warning_comments_warning_id ON warning_comments (warning_id);
