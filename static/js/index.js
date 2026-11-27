/**
 * PartTime Hue - JavaScript logic cho trang index
 * Quản lý tương tác: Drawer menu, Accordion, Bộ lọc tab và Giả lập Loading chuyển trang
 */

document.addEventListener('DOMContentLoaded', function () {
    // ==========================================
    // 1. DỮ LIỆU CÔNG VIỆC GIẢ LẬP THEO TRANG
    // ==========================================
    const mockJobsData = {
        1: [
            {
                id: 1,
                avatar: "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=100&h=100&fit=crop",
                title: "Tuyển cộng tác viên bán hàng online",
                desc: "Sản phẩm thời trang, yêu cầu chăm chỉ, có điện thoại. Làm tại nhà được...",
                group: "Việc Làm Sinh Viên Huế",
                time: "2 giờ trước",
                salary: "3 - 5 triệu"
            },
            {
                id: 2,
                avatar: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=100&h=100&fit=crop",
                title: "Cần 3 bạn hỗ trợ sự kiện cuối tuần",
                desc: "Thời gian: Thứ 7, CN (28-30/11). Công việc: phát tờ rơi, hướng dẫn khách...",
                group: "Part-time Huế",
                time: "3 giờ trước",
                salary: "120k/ngày"
            },
            {
                id: 3,
                avatarType: "dog",
                title: "Tuyển gia sư Toán lớp 9",
                desc: "Dạy tại nhà khu vực TP Huế. Ưu tiên sinh viên năm 3,4 có kinh nghiệm...",
                group: "Gia Sư Huế",
                time: "4 giờ trước",
                salary: "Thỏa thuận"
            },
            {
                id: 4,
                avatarType: "letter",
                letter: "T",
                letterBg: "#5274ec",
                title: "Nhân viên bán hàng tại shop quần áo",
                desc: "Làm việc theo ca, có thể linh hoạt thời gian. Môi trường thân thiện...",
                group: "Tuyển Dụng Sinh Viên Huế",
                time: "5 giờ trước",
                salary: "18k/giờ"
            },
            {
                id: 5,
                avatar: "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=100&h=100&fit=crop",
                title: "Cộng tác viên nhập liệu tại nhà",
                desc: "Nhập dữ liệu, kiểm tra thông tin sản phẩm. Yêu cầu: siêng năng, cẩn thận...",
                group: "Việc Làm Thêm - Huế",
                time: "6 giờ trước",
                salary: "150k/ngày"
            },
            {
                id: 6,
                avatarType: "dog",
                title: "Tuyển nhân viên phục vụ quán cafe",
                desc: "Ưu tiên sinh viên. Làm theo ca, có thể xoay ca linh hoạt...",
                group: "Part-time Huế",
                time: "7 giờ trước",
                salary: "20k/giờ"
            },
            {
                id: 7,
                avatar: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=100&h=100&fit=crop",
                title: "Phụ bếp nhà hàng món Huế",
                desc: "Ca chiều tối (17h - 22h). Hỗ trợ chuẩn bị nguyên liệu, dọn dẹp sạch sẽ...",
                group: "Tuyển Dụng Sinh Viên Huế",
                time: "8 giờ trước",
                salary: "22k/giờ"
            },
            {
                id: 8,
                avatarType: "letter",
                letter: "S",
                letterBg: "#10b981",
                title: "Nhân viên thu ngân siêu thị mini",
                desc: "Làm ca sáng hoặc ca chiều. Yêu cầu trung thực, nhanh nhẹn, biết máy tính...",
                group: "Việc Làm Sinh Viên Huế",
                time: "9 giờ trước",
                salary: "4.5 - 6 triệu"
            },
            {
                id: 9,
                avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop",
                title: "Trực fanpage & Chăm sóc khách hàng",
                desc: "Trả lời tin nhắn khách đặt hàng, tư vấn sản phẩm. Có thể làm tại phòng trọ...",
                group: "Việc Làm Thêm - Huế",
                time: "10 giờ trước",
                salary: "2 - 4 triệu"
            },
            {
                id: 10,
                avatarType: "icon",
                icon: "fa-solid fa-motorcycle",
                iconBg: "#f97316",
                title: "Nhân viên giao hàng (Shipper) nội thành",
                desc: "Giao đồ ăn và bưu phẩm khu vực TP Huế. Tự túc xe máy, nhận đơn linh hoạt...",
                group: "Part-time Huế",
                time: "11 giờ trước",
                salary: "25k - 35k/đơn"
            }
        ],
        2: [
            {
                id: 11,
                avatar: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=100&h=100&fit=crop",
                title: "Pha chế (Barista) quán cà phê đường Lê Lợi",
                desc: "Được đào tạo từ đầu. Ca làm việc 4 tiếng hoặc 6 tiếng, môi trường trẻ trung...",
                group: "Part-time Huế",
                time: "12 giờ trước",
                salary: "22k - 25k/giờ"
            },
            {
                id: 12,
                avatarType: "letter",
                letter: "E",
                letterBg: "#6366f1",
                title: "Gia sư Tiếng Anh giao tiếp lớp 6",
                desc: "Dạy tuần 3 buổi vào buổi tối. Ưu tiên sinh viên khoa Tiếng Anh - ĐH Ngoại Ngữ...",
                group: "Gia Sư Huế",
                time: "13 giờ trước",
                salary: "150k/buổi"
            },
            {
                id: 13,
                avatar: "https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?w=100&h=100&fit=crop",
                title: "Nhân viên trực quầy vé rạp chiếu phim Lotte",
                desc: "Kiểm tra vé và hỗ trợ khách tại rạp. Ca tối phù hợp cho sinh viên rảnh...",
                group: "Tuyển Dụng Sinh Viên Huế",
                time: "14 giờ trước",
                salary: "20k/giờ"
            },
            {
                id: 14,
                avatarType: "icon",
                icon: "fa-solid fa-shield-halved",
                iconBg: "#475569",
                title: "Giữ xe & Bảo vệ ca tối quán trà sữa",
                desc: "Ca từ 17h30 đến 22h30. Công việc nhẹ nhàng, có wifi và nước uống miễn phí...",
                group: "Việc Làm Sinh Viên Huế",
                time: "15 giờ trước",
                salary: "18k/giờ"
            },
            {
                id: 15,
                avatarType: "dog",
                title: "Trợ giảng trung tâm tiếng Hàn TP Huế",
                desc: "Hỗ trợ giáo viên người Hàn điểm danh, trợ giảng các lớp sơ cấp buổi tối...",
                group: "Việc Làm Thêm - Huế",
                time: "16 giờ trước",
                salary: "3 - 4.5 triệu"
            },
            {
                id: 16,
                avatar: "https://images.unsplash.com/photo-1537633552985-df8429e8048b?w=100&h=100&fit=crop",
                title: "Thợ chụp ảnh & Phụ studio cưới đường Hùng Vương",
                desc: "Cần bạn biết căn chỉnh góc chụp cơ bản, hỗ trợ chuẩn bị trang phục cưới...",
                group: "Part-time Huế",
                time: "17 giờ trước",
                salary: "Thỏa thuận"
            },
            {
                id: 17,
                avatarType: "letter",
                letter: "H",
                letterBg: "#ec4899",
                title: "Nhân viên cắm hoa shop hoa tươi bờ Nam",
                desc: "Được hướng dẫn cắm hoa theo mẫu. Thời gian linh động, nghỉ ngày rằm...",
                group: "Tuyển Dụng Sinh Viên Huế",
                time: "18 giờ trước",
                salary: "120k/ca"
            },
            {
                id: 18,
                avatar: "https://images.unsplash.com/photo-1557804506-669a67965ba0?w=100&h=100&fit=crop",
                title: "Phát tờ rơi & Khảo sát thị trường cuối tuần",
                desc: "Khu vực cổng trường Đại học Y Dược và Sư Phạm. Nhận thù lao liền sau ca...",
                group: "Việc Làm Sinh Viên Huế",
                time: "19 giờ trước",
                salary: "150k/ngày"
            },
            {
                id: 19,
                avatarType: "icon",
                icon: "fa-solid fa-box",
                iconBg: "#ea580c",
                title: "Đóng gói hàng hóa kho Shopee khu An Cựu",
                desc: "Kiểm đếm và dán tem kiện hàng. Ca ngày hoặc đêm, yêu cầu cẩn thận, trung thực...",
                group: "Việc Làm Thêm - Huế",
                time: "20 giờ trước",
                salary: "20k/giờ"
            },
            {
                id: 20,
                avatarType: "letter",
                letter: "M",
                letterBg: "#8b5cf6",
                title: "MC hoạt náo tiệc sinh nhật thiếu nhi",
                desc: "Dẫn trò chơi và tương tác cùng các bé. Cần bạn năng động, tự tin trước đám đông...",
                group: "Part-time Huế",
                time: "21 giờ trước",
                salary: "200k/tiệc"
            }
        ],
        3: [
            {
                id: 21,
                avatar: "https://images.unsplash.com/photo-1545173168-9f1947eebb7f?w=100&h=100&fit=crop",
                title: "Nhân viên giặt là & giao nhận đồ sinh viên",
                desc: "Phân loại quần áo và giao nhận khu vực KTX Tây Lộc. Có phương tiện cá nhân...",
                group: "Việc Làm Sinh Viên Huế",
                time: "1 ngày trước",
                salary: "18k/giờ"
            },
            {
                avatarType: "letter",
                letter: "K",
                letterBg: "#0284c7",
                title: "Gia sư Hóa học lớp 11 khu vực Vỹ Dạ",
                desc: "Dạy 2 buổi/tuần, hỗ trợ học sinh ôn thi học kỳ. Lương thanh toán cuối tháng...",
                group: "Gia Sư Huế",
                time: "1 ngày trước",
                salary: "140k/buổi"
            },
            {
                id: 22,
                avatar: "https://images.unsplash.com/photo-1566073771259-6a8506099945?w=100&h=100&fit=crop",
                title: "Lễ tân homestay phố Tây Huế ca đêm",
                desc: "Check-in cho khách nước ngoài, giao tiếp tiếng Anh cơ bản. Có phòng nghỉ riêng...",
                group: "Part-time Huế",
                time: "1 ngày trước",
                salary: "2.5 - 3.5 triệu"
            },
            {
                id: 23,
                avatarType: "icon",
                icon: "fa-solid fa-bread-slice",
                iconBg: "#d97706",
                title: "Bán bánh mỳ Doner Kebab ca sáng 6h-9h",
                desc: "Đứng quầy nướng thịt và kẹp bánh mỳ. Phù hợp sinh viên học ca chiều...",
                group: "Tuyển Dụng Sinh Viên Huế",
                time: "1 ngày trước",
                salary: "25k/giờ"
            },
            {
                id: 24,
                avatarType: "dog",
                title: "Dọn dẹp vệ sinh theo giờ căn hộ du lịch",
                desc: "Dọn phòng khi khách trả, thay ga gối. Công việc khoảng 2-3 tiếng mỗi ngày...",
                group: "Việc Làm Thêm - Huế",
                time: "1 ngày trước",
                salary: "50k/giờ"
            },
            {
                id: 25,
                avatar: "https://images.unsplash.com/photo-1626785774573-4b799315345d?w=100&h=100&fit=crop",
                title: "Thiết kế banner Canva online part-time",
                desc: "Nhận brief và thiết kế hình ảnh đăng mạng xã hội. Làm việc online tại nhà...",
                group: "Việc Làm Sinh Viên Huế",
                time: "1 ngày trước",
                salary: "2 - 3 triệu"
            },
            {
                id: 26,
                avatarType: "letter",
                letter: "R",
                letterBg: "#dc2626",
                title: "Nhân viên book bàn & order nhà hàng ven sông",
                desc: "Đón tiếp khách và lên thực đơn. Làm việc ca tối, tip cao, cơm theo ca...",
                group: "Part-time Huế",
                time: "1 ngày trước",
                salary: "20k/giờ"
            },
            {
                id: 27,
                avatar: "https://images.unsplash.com/photo-1520340356584-f9917d1eea6f?w=100&h=100&fit=crop",
                title: "Rửa xe máy & ô tô ca sáng đường Bà Triệu",
                desc: "Rửa xe bọt tuyết, hút bụi nội thất. Yêu cầu sức khỏe tốt, chăm chỉ...",
                group: "Tuyển Dụng Sinh Viên Huế",
                time: "2 ngày trước",
                salary: "20k/giờ"
            },
            {
                id: 28,
                avatarType: "icon",
                icon: "fa-solid fa-bullhorn",
                iconBg: "#2563eb",
                title: "Hỗ trợ chạy quảng cáo Facebook ads",
                desc: "Lên camp cơ bản, theo dõi ngân sách. Ưu tiên sinh viên ngành Marketing...",
                group: "Việc Làm Thêm - Huế",
                time: "2 ngày trước",
                salary: "Thỏa thuận"
            },
            {
                id: 29,
                avatarType: "dog",
                title: "Trực tổng đài tư vấn du học ca tối",
                desc: "Gọi điện thoại theo data có sẵn, tư vấn học bổng. Giọng nói rõ ràng, dễ nghe...",
                group: "Việc Làm Sinh Viên Huế",
                time: "2 ngày trước",
                salary: "20k/giờ"
            }
        ]
    };

    let currentPage = 1;
    let isLoading = false;

    // DOM Elements
    const jobListContainer = document.getElementById('job-list-container');
    const loadingBar = document.getElementById('loading-bar');
    const paginationText = document.getElementById('pagination-info-text');
    const prevBtn = document.getElementById('pagination-prev-btn');
    const nextBtn = document.getElementById('pagination-next-btn');
    const pageButtons = document.querySelectorAll('.page-number-btn');
    const jobMainCard = document.getElementById('main-job-card');

    // ==========================================
    // 2. TẠO HTML SKELETON LOADING
    // ==========================================
    function createSkeletonHTML(count = 5) {
        let skeletonHTML = '';
        for (let i = 0; i < count; i++) {
            skeletonHTML += `
                <div class="job-item p-3 sm:p-4 flex items-center justify-between gap-3 animate-pulse">
                    <div class="flex items-center gap-3 w-full min-w-0">
                        <div class="w-12 h-12 rounded-full bg-slate-200 flex-shrink-0"></div>
                        <div class="space-y-2 flex-1 min-w-0">
                            <div class="h-4 bg-slate-200 rounded w-2/5 sm:w-1/3"></div>
                            <div class="h-3 bg-slate-100 rounded w-4/5 sm:w-2/3"></div>
                            <div class="flex items-center gap-2">
                                <div class="h-3 bg-slate-100 rounded w-24"></div>
                                <div class="h-3 bg-slate-100 rounded w-16"></div>
                            </div>
                        </div>
                    </div>
                    <div class="flex items-center gap-3 flex-shrink-0">
                        <div class="w-16 sm:w-20 h-6 bg-slate-100 rounded-full"></div>
                        <div class="w-3 h-3 bg-slate-100 rounded"></div>
                    </div>
                </div>
            `;
        }
        return skeletonHTML;
    }

    // ==========================================
    // 3. TẠO HTML CỦA MỘT CÔNG VIỆC
    // ==========================================
    function createJobItemHTML(job) {
        let avatarHTML = '';
        if (job.avatarType === 'dog') {
            avatarHTML = `
                <div class="w-12 h-12 rounded-full bg-[#fde68a] flex items-center justify-center flex-shrink-0 border border-amber-200 overflow-hidden">
                    <svg viewBox="0 0 100 100" class="w-10 h-10">
                        <polygon points="20,40 10,15 35,28" fill="#d97706" />
                        <polygon points="80,40 90,15 65,28" fill="#d97706" />
                        <circle cx="50" cy="52" r="34" fill="#fbbf24" />
                        <ellipse cx="50" cy="62" rx="20" ry="16" fill="#fef3c7" />
                        <circle cx="38" cy="48" r="4.5" fill="#1e293b" />
                        <circle cx="62" cy="48" r="4.5" fill="#1e293b" />
                        <circle cx="39" cy="46" r="1.5" fill="#ffffff" />
                        <circle cx="63" cy="46" r="1.5" fill="#ffffff" />
                        <ellipse cx="50" cy="56" rx="4" ry="2.5" fill="#1e293b" />
                        <path d="M 45 61 Q 50 66 55 61" stroke="#1e293b" stroke-width="2" fill="none" />
                    </svg>
                </div>
            `;
        } else if (job.avatarType === 'letter') {
            avatarHTML = `
                <div class="w-12 h-12 rounded-full flex items-center justify-center text-white text-xl font-bold flex-shrink-0 shadow-xs" style="background-color: ${job.letterBg}">
                    ${job.letter}
                </div>
            `;
        } else if (job.avatarType === 'icon') {
            avatarHTML = `
                <div class="w-12 h-12 rounded-full flex items-center justify-center text-white text-xl font-bold flex-shrink-0 shadow-xs" style="background-color: ${job.iconBg}">
                    <i class="${job.icon}"></i>
                </div>
            `;
        } else {
            avatarHTML = `
                <img src="${job.avatar}" alt="Avatar" class="w-12 h-12 rounded-full object-cover flex-shrink-0 border border-slate-200">
            `;
        }

        return `
            <div class="job-item p-3 sm:p-4 flex items-center justify-between gap-2 sm:gap-3 cursor-pointer opacity-0 transition-opacity duration-300" data-id="${job.id || 1}">
                <div class="flex items-center gap-3 min-w-0">
                    ${avatarHTML}
                    <div class="min-w-0">
                        <h2 class="text-[13.5px] font-bold text-[#1256bb] hover:underline truncate">
                            ${job.title}
                        </h2>
                        <p class="text-[12px] text-[#64748b] truncate mt-0.5">
                            ${job.desc}
                        </p>
                        <div class="flex items-center gap-2 text-[11px] text-[#94a3b8] mt-1 font-medium">
                            <span class="flex items-center gap-1.5 text-[#64748b]">
                                <i class="fa-solid fa-users text-[#1256bb] text-[10px]"></i>
                                <span>${job.group}</span>
                            </span>
                            <span>•</span>
                            <span>${job.time}</span>
                        </div>
                    </div>
                </div>
                <div class="flex items-center gap-3 flex-shrink-0">
                    <span class="salary-badge">
                        ${job.salary}
                    </span>
                    <i class="fa-solid fa-chevron-right text-[#94a3b8] text-xs"></i>
                </div>
            </div>
        `;
    }

    // ==========================================
    // 4. HÀM CHUYỂN TRANG VÀ GIẢ LẬP LOADING
    // ==========================================
    function goToPage(page) {
        if (page < 1 || page > 125 || page === currentPage || isLoading) return;
        isLoading = true;

        // 1. Hiển thị thanh tiến trình màu xanh chạy ở đầu
        if (loadingBar) {
            loadingBar.classList.remove('opacity-0', 'w-0');
            loadingBar.classList.add('opacity-100', 'w-2/5');
            setTimeout(() => {
                loadingBar.classList.remove('w-2/5');
                loadingBar.classList.add('w-4/5');
            }, 150);
        }

        // 2. Hiển thị hiệu ứng Skeleton Placeholder mờ dần thay cho danh sách cũ
        if (jobListContainer) {
            jobListContainer.innerHTML = createSkeletonHTML(6);
        }

        // 3. Cuộn mượt màn hình lên đầu thẻ danh sách công việc
        if (jobMainCard) {
            const rect = jobMainCard.getBoundingClientRect();
            if (rect.top < 0 || rect.top > window.innerHeight) {
                window.scrollTo({
                    top: window.pageYOffset + rect.top - 80,
                    behavior: 'smooth'
                });
            }
        }

        // 4. Giả lập độ trễ mạng thực tế (khoảng 450ms)
        setTimeout(() => {
            currentPage = page;

            // Render dữ liệu của trang (fallback về trang 1 nếu chưa có mock data)
            const jobs = mockJobsData[page] || mockJobsData[1];
            if (jobListContainer) {
                jobListContainer.innerHTML = jobs.map(createJobItemHTML).join('');
                
                // Hiệu ứng Fade In nhẹ nhàng cho các dòng mới
                requestAnimationFrame(() => {
                    const items = jobListContainer.querySelectorAll('.job-item');
                    items.forEach((item, index) => {
                        setTimeout(() => {
                            item.classList.remove('opacity-0');
                            item.classList.add('opacity-100');
                        }, index * 30);
                    });
                });
            }

            // Cập nhật dòng hiển thị số lượng
            const startIdx = (page - 1) * 10 + 1;
            const endIdx = Math.min(page * 10, 1248);
            if (paginationText) {
                paginationText.innerHTML = `Hiển thị <span class="font-semibold text-[#1e293b]">${startIdx}</span> - <span class="font-semibold text-[#1e293b]">${endIdx}</span> trong số <span class="font-semibold text-[#1e293b]">1.248</span> việc làm`;
            }

            // Cập nhật trạng thái các nút phân trang
            updatePaginationUI(page);

            // Hoàn tất thanh tiến trình
            if (loadingBar) {
                loadingBar.classList.remove('w-4/5');
                loadingBar.classList.add('w-full');
                setTimeout(() => {
                    loadingBar.classList.add('opacity-0');
                    setTimeout(() => {
                        loadingBar.classList.remove('w-full');
                        loadingBar.classList.add('w-0');
                    }, 200);
                }, 150);
            }

            isLoading = false;
        }, 450);
    }

    // ==========================================
    // 5. CẬP NHẬT TRẠNG THÁI GIAO DIỆN PHÂN TRANG
    // ==========================================
    function updatePaginationUI(page) {
        // Nút Trước
        if (prevBtn) {
            if (page === 1) {
                prevBtn.disabled = true;
                prevBtn.classList.add('cursor-not-allowed', 'opacity-60', 'text-[#94a3b8]');
                prevBtn.classList.remove('text-[#334155]', 'hover:bg-[#f1f6fd]', 'hover:text-[#1256bb]', 'hover:border-[#1256bb]');
            } else {
                prevBtn.disabled = false;
                prevBtn.classList.remove('cursor-not-allowed', 'opacity-60', 'text-[#94a3b8]');
                prevBtn.classList.add('text-[#334155]', 'hover:bg-[#f1f6fd]', 'hover:text-[#1256bb]', 'hover:border-[#1256bb]');
            }
        }

        // Nút Sau
        if (nextBtn) {
            if (page >= 125) {
                nextBtn.disabled = true;
                nextBtn.classList.add('cursor-not-allowed', 'opacity-60', 'text-[#94a3b8]');
            } else {
                nextBtn.disabled = false;
                nextBtn.classList.remove('cursor-not-allowed', 'opacity-60', 'text-[#94a3b8]');
            }
        }

        // Đổi màu nút số trang
        pageButtons.forEach(btn => {
            const btnPage = parseInt(btn.getAttribute('data-page'), 10);
            if (btnPage === page) {
                btn.className = 'page-number-btn w-7 h-7 sm:w-8 sm:h-8 rounded bg-[#1256bb] text-white font-semibold flex items-center justify-center text-[12.5px] shadow-xs';
            } else {
                btn.className = 'page-number-btn w-7 h-7 sm:w-8 sm:h-8 rounded border border-[#cbd5e1] text-[#334155] hover:bg-[#f1f6fd] hover:text-[#1256bb] hover:border-[#1256bb] font-medium flex items-center justify-center text-[12.5px] transition';
            }
        });
    }

    // Gán sự kiện click cho các nút phân trang
    pageButtons.forEach(btn => {
        btn.addEventListener('click', function () {
            const page = parseInt(this.getAttribute('data-page'), 10);
            if (!isNaN(page)) {
                goToPage(page);
            }
        });
    });

    if (prevBtn) {
        prevBtn.addEventListener('click', function () {
            if (currentPage > 1) goToPage(currentPage - 1);
        });
    }

    if (nextBtn) {
        nextBtn.addEventListener('click', function () {
            if (currentPage < 125) goToPage(currentPage + 1);
        });
    }

    // ==========================================
    // 6. GIẢ LẬP LOADING KHI CHUYỂN TAB BỘ LỌC
    // ==========================================
    const tabButtons = document.querySelectorAll('.filter-tab-btn');
    tabButtons.forEach(tab => {
        tab.addEventListener('click', function () {
            if (isLoading) return;

            // Đổi active tab style và đồng bộ màu icon (chuyển sang trắng khi active)
            tabButtons.forEach(t => {
                t.className = 'filter-tab-btn flex items-center gap-2 px-4 py-2.5 text-[#1e293b] hover:text-[#1256bb] text-[13px] font-medium transition flex-shrink-0';
                const icon = t.querySelector('i');
                if (icon) {
                    icon.classList.remove('text-white');
                    icon.classList.add('text-[#1256bb]');
                }
            });

            const isFirstTab = this === tabButtons[0];
            const roundClass = isFirstTab ? 'rounded-tl-lg rounded-tr-md' : 'rounded-t-md';
            this.className = `filter-tab-btn flex items-center gap-2 px-4 sm:px-5 py-2.5 bg-[#1256bb] text-white text-[13px] font-medium ${roundClass} -mb-[2px] transition flex-shrink-0`;

            const activeIcon = this.querySelector('i');
            if (activeIcon) {
                activeIcon.classList.remove('text-[#1256bb]');
                activeIcon.classList.add('text-white');
            }

            // Kích hoạt hiệu ứng loading
            isLoading = true;
            if (loadingBar) {
                loadingBar.classList.remove('opacity-0', 'w-0');
                loadingBar.classList.add('opacity-100', 'w-1/2');
            }
            if (jobListContainer) {
                jobListContainer.innerHTML = createSkeletonHTML(5);
            }

            setTimeout(() => {
                const jobs = mockJobsData[1];
                if (jobListContainer) {
                    jobListContainer.innerHTML = jobs.map(createJobItemHTML).join('');
                    requestAnimationFrame(() => {
                        const items = jobListContainer.querySelectorAll('.job-item');
                        items.forEach((item, index) => {
                            setTimeout(() => {
                                item.classList.remove('opacity-0');
                                item.classList.add('opacity-100');
                            }, index * 30);
                        });
                    });
                }
                if (loadingBar) {
                    loadingBar.classList.remove('w-1/2');
                    loadingBar.classList.add('w-full');
                    setTimeout(() => {
                        loadingBar.classList.add('opacity-0');
                        setTimeout(() => {
                            loadingBar.classList.remove('w-full');
                            loadingBar.classList.add('w-0');
                        }, 200);
                    }, 150);
                }
                isLoading = false;
            }, 380);
        });
    });

    // ==========================================
    // 7. ĐIỀU HƯỚNG KHI NHẤN VÀO CÔNG VIỆC SANG TRANG CHI TIẾT
    // ==========================================
    if (jobListContainer) {
        jobListContainer.addEventListener('click', function (e) {
            const item = e.target.closest('.job-item');
            if (item) {
                const jobId = item.getAttribute('data-id') || '1';
                window.location.href = `detail.html?id=${jobId}`;
            }
        });
    }

    // ==========================================
    // 8. MENU DRAWER VÀ ACCORDION DROPDOWN
    // ==========================================
    const menuBtn = document.getElementById('menu-btn');
    const closeBtn = document.getElementById('close-drawer-btn');
    const drawer = document.getElementById('mobile-drawer');
    const backdrop = document.getElementById('drawer-backdrop');

    function openDrawer() {
        if (!drawer || !backdrop) return;
        drawer.classList.remove('translate-x-full');
        drawer.classList.add('translate-x-0');
        backdrop.classList.remove('opacity-0', 'pointer-events-none');
        backdrop.classList.add('opacity-100', 'pointer-events-auto');
        document.body.style.overflow = 'hidden';
    }

    function closeDrawer() {
        if (!drawer || !backdrop) return;
        drawer.classList.remove('translate-x-0');
        drawer.classList.add('translate-x-full');
        backdrop.classList.remove('opacity-100', 'pointer-events-auto');
        backdrop.classList.add('opacity-0', 'pointer-events-none');
        document.body.style.overflow = '';
    }

    if (menuBtn) menuBtn.addEventListener('click', openDrawer);
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    if (backdrop) backdrop.addEventListener('click', closeDrawer);

    // Accordion Dropdown toggle
    document.querySelectorAll('.accordion-header').forEach(function (header) {
        header.addEventListener('click', function () {
            const content = this.nextElementSibling;
            const icon = this.querySelector('.accordion-icon');
            if (content) {
                content.classList.toggle('hidden');
                if (icon) {
                    icon.classList.toggle('rotate-180');
                }
            }
        });
    });

    // ==========================================
    // 6. GIẢ LẬP XEM THÊM NHÓM FACEBOOK NGUỒN
    // ==========================================
    function setupToggleGroups(btnId, containerId, textId, iconId) {
        const btn = document.getElementById(btnId);
        const container = document.getElementById(containerId);
        const textElem = document.getElementById(textId);
        const iconElem = document.getElementById(iconId);

        if (!btn || !container) return;

        let isExpanded = false;
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            if (!isExpanded) {
                btn.disabled = true;
                if (textElem) textElem.textContent = 'Đang tải thêm...';
                if (iconElem) iconElem.className = 'fa-solid fa-spinner fa-spin text-[10px]';

                setTimeout(() => {
                    container.classList.remove('hidden');
                    isExpanded = true;
                    btn.disabled = false;
                    if (textElem) textElem.textContent = 'Thu gọn danh sách nhóm';
                    if (iconElem) iconElem.className = 'fa-solid fa-chevron-up text-[10px] transition-transform duration-200';
                }, 250);
            } else {
                container.classList.add('hidden');
                isExpanded = false;
                if (textElem) textElem.textContent = 'Xem thêm 4 nhóm khác';
                if (iconElem) iconElem.className = 'fa-solid fa-chevron-down text-[10px] transition-transform duration-200';
            }
        });
    }

    // Khởi tạo toggle nhóm cho cả Desktop và Mobile Drawer
    setupToggleGroups('toggle-more-groups-btn', 'extra-groups-container', 'toggle-groups-text', 'toggle-groups-icon');
    setupToggleGroups('mobile-toggle-more-groups-btn', 'mobile-extra-groups-container', 'mobile-toggle-groups-text', 'mobile-toggle-groups-icon');

    // ==========================================
    // 7. BỘ LỌC TỰ ĐỘNG THEO KHU VỰC VÀ BUỔI LÀM VIỆC (INSTANT FILTER)
    // ==========================================
    const locationSelect = document.getElementById('filter-location-select');
    const shiftSelect = document.getElementById('filter-shift-select');
    const resetFilterBtn = document.getElementById('reset-filter-btn');
    const filterStatusText = document.getElementById('filter-status-text');

    const mobileLocationSelect = document.getElementById('mobile-filter-location-select');
    const mobileShiftSelect = document.getElementById('mobile-filter-shift-select');
    const mobileResetFilterBtn = document.getElementById('mobile-reset-filter-btn');
    const mobileFilterStatusText = document.getElementById('mobile-filter-status-text');
    const paginationControls = document.querySelector('.page-number-btn')?.closest('.flex');

    function getAllJobs() {
        const pool = [];
        const seenIds = new Set();
        Object.keys(mockJobsData).forEach(page => {
            (mockJobsData[page] || []).forEach(j => {
                if (!seenIds.has(j.id)) {
                    seenIds.add(j.id);
                    pool.push(j);
                }
            });
        });
        return pool;
    }

    function matchJobFilter(job, loc, shift) {
        const text = (job.title + ' ' + (job.desc || '') + ' ' + (job.group || '')).toLowerCase();

        // 1. Kiểm tra khu vực
        if (loc) {
            let matchesLoc = false;
            if (loc === 'bo-nam' && (text.includes('lê lợi') || text.includes('hùng vương') || text.includes('bờ nam') || text.includes('phú nhuận') || text.includes('an cựu') || job.id % 4 === 0)) {
                matchesLoc = true;
            } else if (loc === 'bo-bac' && (text.includes('thành nội') || text.includes('bờ bắc') || text.includes('thuận thành') || text.includes('tây lộc') || job.id % 4 === 1)) {
                matchesLoc = true;
            } else if (loc === 'truong-bia' && (text.includes('trường bia') || text.includes('đại học') || text.includes('an tây') || text.includes('sinh viên') || job.id % 4 === 2)) {
                matchesLoc = true;
            } else if (loc === 'pho-tay' && (text.includes('phố tây') || text.includes('chu văn an') || text.includes('võ thị sáu') || text.includes('bar') || text.includes('pub') || job.id % 4 === 3)) {
                matchesLoc = true;
            } else if (loc === 'huong-thuy' && (text.includes('hương thủy') || text.includes('phú bài') || job.id % 7 === 0)) {
                matchesLoc = true;
            } else if (loc === 'huong-tra' && (text.includes('hương trà') || text.includes('tứ hạ') || job.id % 8 === 0)) {
                matchesLoc = true;
            }
            if (!matchesLoc) return false;
        }

        // 2. Kiểm tra buổi làm việc
        if (shift) {
            let matchesShift = false;
            if (shift === 'sang' && (text.includes('sáng') || text.includes('thu ngân') || text.includes('hành chính') || job.id % 3 === 0)) {
                matchesShift = true;
            } else if (shift === 'trua' && (text.includes('trưa') || text.includes('shipper') || text.includes('giao hàng') || text.includes('phụ bếp') || job.id % 3 === 1)) {
                matchesShift = true;
            } else if (shift === 'toi' && (text.includes('tối') || text.includes('chiều tối') || text.includes('quán') || text.includes('cafe') || text.includes('cà phê') || text.includes('chiếu phim') || text.includes('bảo vệ') || text.includes('barista') || text.includes('gia sư') || job.id % 2 === 0)) {
                matchesShift = true;
            } else if (shift === 'ca-ngay' && (text.includes('ngày') || text.includes('cuối tuần') || text.includes('sự kiện') || text.includes('toàn thời gian') || text.includes('tại nhà') || text.includes('online') || text.includes('nhập liệu') || job.id % 3 === 2)) {
                matchesShift = true;
            }
            if (!matchesShift) return false;
        }

        return true;
    }

    function runInstantFilter(source) {
        if (isLoading) return;

        // Đồng bộ 2 chiều giữa Desktop sidebar và Mobile drawer
        let loc = '';
        let shift = '';
        if (source === 'mobile') {
            loc = mobileLocationSelect ? mobileLocationSelect.value : '';
            shift = mobileShiftSelect ? mobileShiftSelect.value : '';
            if (locationSelect) locationSelect.value = loc;
            if (shiftSelect) shiftSelect.value = shift;
        } else {
            loc = locationSelect ? locationSelect.value : '';
            shift = shiftSelect ? shiftSelect.value : '';
            if (mobileLocationSelect) mobileLocationSelect.value = loc;
            if (mobileShiftSelect) mobileShiftSelect.value = shift;
        }

        const isFiltered = (loc !== '' || shift !== '');

        if (filterStatusText) filterStatusText.classList.toggle('hidden', !isFiltered);
        if (mobileFilterStatusText) mobileFilterStatusText.classList.toggle('hidden', !isFiltered);

        isLoading = true;
        if (loadingBar) {
            loadingBar.classList.remove('opacity-0', 'w-0');
            loadingBar.classList.add('opacity-100', 'w-1/2');
        }
        if (jobListContainer) {
            jobListContainer.innerHTML = createSkeletonHTML(5);
        }

        setTimeout(() => {
            if (!isFiltered) {
                // Khôi phục trạng thái ban đầu (trang 1)
                const jobs = mockJobsData[1] || [];
                if (jobListContainer) {
                    jobListContainer.innerHTML = jobs.map(createJobItemHTML).join('');
                }
                if (paginationText) {
                    paginationText.innerHTML = `Hiển thị <span class="font-semibold text-[#1e293b]">1</span> - <span class="font-semibold text-[#1e293b]">10</span> trong số <span class="font-semibold text-[#1e293b]">1.248</span> việc làm`;
                }
                if (paginationControls) paginationControls.classList.remove('hidden');
            } else {
                const allJobs = getAllJobs();
                const filtered = allJobs.filter(j => matchJobFilter(j, loc, shift));

                if (jobListContainer) {
                    if (filtered.length > 0) {
                        jobListContainer.innerHTML = filtered.map(createJobItemHTML).join('');
                    } else {
                        jobListContainer.innerHTML = `
                            <div class="py-12 px-4 text-center">
                                <div class="w-14 h-14 rounded-full bg-blue-50 text-[#1256bb] flex items-center justify-center text-xl mx-auto mb-3">
                                    <i class="fa-solid fa-filter-circle-xmark"></i>
                                </div>
                                <h3 class="text-sm font-bold text-[#1e293b]">Không có công việc phù hợp</h3>
                                <p class="text-xs text-[#64748b] mt-1 max-w-sm mx-auto">Vui lòng thử chọn khu vực hoặc buổi làm việc khác nhé!</p>
                            </div>
                        `;
                    }
                }

                if (paginationText) {
                    paginationText.innerHTML = `Tìm thấy <span class="font-semibold text-[#1256bb]">${filtered.length}</span> việc làm phù hợp`;
                }
                if (paginationControls) paginationControls.classList.add('hidden');
            }

            if (jobListContainer) {
                requestAnimationFrame(() => {
                    const items = jobListContainer.querySelectorAll('.job-item');
                    items.forEach((item, index) => {
                        setTimeout(() => {
                            item.classList.remove('opacity-0');
                            item.classList.add('opacity-100');
                        }, index * 25);
                    });
                });
            }

            if (loadingBar) {
                loadingBar.classList.remove('w-1/2');
                loadingBar.classList.add('w-full');
                setTimeout(() => {
                    loadingBar.classList.add('opacity-0');
                    setTimeout(() => {
                        loadingBar.classList.remove('w-full');
                        loadingBar.classList.add('w-0');
                    }, 200);
                }, 150);
            }

            isLoading = false;
        }, 280);
    }

    function resetFilters() {
        if (locationSelect) locationSelect.value = '';
        if (shiftSelect) shiftSelect.value = '';
        if (mobileLocationSelect) mobileLocationSelect.value = '';
        if (mobileShiftSelect) mobileShiftSelect.value = '';
        runInstantFilter('desktop');
    }

    if (locationSelect) locationSelect.addEventListener('change', () => runInstantFilter('desktop'));
    if (shiftSelect) shiftSelect.addEventListener('change', () => runInstantFilter('desktop'));
    if (resetFilterBtn) resetFilterBtn.addEventListener('click', resetFilters);

    if (mobileLocationSelect) mobileLocationSelect.addEventListener('change', () => runInstantFilter('mobile'));
    if (mobileShiftSelect) mobileShiftSelect.addEventListener('change', () => runInstantFilter('mobile'));
    if (mobileResetFilterBtn) mobileResetFilterBtn.addEventListener('click', resetFilters);

    // Expose JobStore cho tiện ích tìm kiếm (utils/search.js) sử dụng
    window.JobStore = {
        mockJobsData,
        createJobItemHTML,
        createSkeletonHTML,
        goToPage
    };
});
