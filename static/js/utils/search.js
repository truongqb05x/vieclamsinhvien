/**
 * Search Utility - PartTime Hue
 * Logic tìm kiếm công việc thời gian thực & Điều hướng thông minh xuyên trang
 * - Trên trang index.html: Tìm kiếm trực tiếp real-time, lọc danh sách công việc, hiển thị số lượng kết quả.
 * - Trên các trang khác (detail, about...):
 *   + Khi gõ tìm kiếm: Hiển thị popup gợi ý kết quả nhanh và tự động chuyển về index.html sau 1.2s.
 *   + Khi nhấn Enter hoặc bấm nút Kính lúp: Lập tức chuyển về index.html?q=... để xem toàn bộ kết quả.
 *   + Khi đến index.html có ?q=...: Tự động điền ô tìm kiếm, lọc danh sách và cuộn mượt đến bảng công việc.
 */

(function () {
    // 1. Hàm chuẩn hóa chuỗi tiếng Việt (bỏ dấu, chuyển chữ thường)
    function removeVietnameseTones(str) {
        if (!str) return '';
        return str
            .normalize('NFD')
            .replace(/[\u0300-\u036f]/g, '')
            .replace(/đ/g, 'd')
            .replace(/Đ/g, 'D')
            .toLowerCase()
            .trim();
    }

    // 2. Dữ liệu công việc dự phòng (đầy đủ để trang detail/about vẫn gợi ý mượt mà)
    const fallbackJobs = [
        {
            id: 1,
            title: "Tuyển cộng tác viên bán hàng online",
            desc: "Sản phẩm thời trang, yêu cầu chăm chỉ, có điện thoại. Làm tại nhà được...",
            group: "Việc Làm Sinh Viên Huế",
            salary: "3 - 5 triệu",
            category: "Bán hàng - Online"
        },
        {
            id: 2,
            title: "Cần 3 bạn hỗ trợ sự kiện cuối tuần",
            desc: "Thời gian: Thứ 7, CN. Công việc: phát tờ rơi, hướng dẫn khách check-in...",
            group: "Part-time Huế",
            salary: "120k/ngày",
            category: "Part-time"
        },
        {
            id: 3,
            title: "Tuyển gia sư Toán lớp 9 tại nhà",
            desc: "Dạy tại nhà khu vực TP Huế. Ưu tiên sinh viên năm 3, 4 có kinh nghiệm...",
            group: "Gia Sư Huế",
            salary: "Thỏa thuận",
            category: "Gia sư"
        },
        {
            id: 4,
            title: "Nhân viên bán hàng tại shop quần áo",
            desc: "Làm việc theo ca, có thể linh hoạt thời gian theo lịch học sinh viên...",
            group: "Tuyển Dụng Sinh Viên Huế",
            salary: "18k/giờ",
            category: "Bán hàng"
        },
        {
            id: 5,
            title: "Phục vụ quán cafe ca sáng / tối",
            desc: "Ca sáng 6h30-11h30, ca tối 17h30-22h30. Bao ăn theo ca làm việc...",
            group: "Part-time Huế",
            salary: "20k/giờ",
            category: "Phục vụ"
        },
        {
            id: 6,
            title: "Phụ bếp nhà hàng ẩm thực Huế",
            desc: "Công việc: sơ chế nguyên liệu, dọn dẹp vệ sinh bếp cuối ca. Không cần kinh nghiệm...",
            group: "Việc Làm Thêm - Huế",
            salary: "22k/giờ",
            category: "Phụ bếp"
        },
        {
            id: 7,
            title: "Pha chế trà sữa & cafe take-away",
            desc: "Được đào tạo công thức bài bản từ đầu, yêu cầu sạch sẽ, đúng giờ...",
            group: "Tuyển Dụng Sinh Viên Huế",
            salary: "22k/giờ",
            category: "Pha chế"
        },
        {
            id: 8,
            title: "Nhân viên thu ngân siêu thị mini",
            desc: "Làm ca sáng hoặc ca chiều. Yêu cầu trung thực, nhanh nhẹn, biết máy tính...",
            group: "Việc Làm Sinh Viên Huế",
            salary: "4.5 - 6 triệu",
            category: "Thu ngân"
        },
        {
            id: 9,
            title: "Trực fanpage & Chăm sóc khách hàng",
            desc: "Trả lời tin nhắn khách mua hàng trên Facebook/Shopee. Làm tại phòng trọ...",
            group: "Việc Làm Sinh Viên Huế",
            salary: "25k/giờ",
            category: "CSKH"
        },
        {
            id: 10,
            title: "Cộng tác viên viết bài content SEO",
            desc: "Viết bài chuẩn SEO theo outline có sẵn, nhận nhuận bút theo từng bài viết...",
            group: "Part-time Huế",
            salary: "100k/bài",
            category: "Content"
        },
        {
            id: 11,
            title: "Gia sư Tiếng Anh giao tiếp cho học sinh THCS",
            desc: "Dạy 3 buổi/tuần tại đường Hùng Vương. Phát âm chuẩn, nhiệt tình, kiên nhẫn...",
            group: "Gia Sư Huế",
            salary: "150k/buổi",
            category: "Gia sư"
        },
        {
            id: 12,
            title: "Nhân viên trực phòng máy Cyber Game",
            desc: "Ca đêm 22h - 6h sáng hoặc ca ngày. Phù hợp sinh viên thích môi trường công nghệ...",
            group: "Việc Làm Thêm - Huế",
            salary: "20k/giờ",
            category: "Trực net"
        }
    ];

    // Lấy toàn bộ danh sách việc làm (từ window.JobStore hoặc fallbackJobs)
    function getAllJobsPool() {
        if (window.JobStore && window.JobStore.mockJobsData) {
            const pool = [];
            const data = window.JobStore.mockJobsData;
            Object.keys(data).forEach(page => {
                if (Array.isArray(data[page])) {
                    pool.push(...data[page]);
                }
            });
            if (pool.length > 0) return pool;
        }
        return fallbackJobs;
    }

    // Kiểm tra xem hiện tại có đang ở trang index hay không
    function checkIsIndexPage() {
        return !!document.getElementById('job-list-container');
    }

    // Tạo HTML thông báo không tìm thấy kết quả trên trang index
    function createNoResultHTML(keyword) {
        return `
            <div class="py-12 px-4 text-center">
                <div class="w-14 h-14 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400 text-xl mb-3 shadow-xs">
                    <i class="fa-solid fa-magnifying-glass"></i>
                </div>
                <h3 class="text-[14px] font-bold text-[#1e293b]">Không tìm thấy công việc phù hợp</h3>
                <p class="text-[12.5px] text-[#64748b] mt-1 max-w-sm mx-auto leading-relaxed">
                    Không có việc làm nào khớp với từ khóa "<span class="font-semibold text-[#1256bb]">${keyword}</span>". Thử tìm với các từ khóa phổ biến: <b class="text-[#1e293b]">gia sư</b>, <b class="text-[#1e293b]">cafe</b>, <b class="text-[#1e293b]">bán hàng</b>, <b class="text-[#1e293b]">online</b>...
                </p>
                <button type="button" id="reset-search-btn" class="mt-4 px-4 py-2 bg-[#1256bb] hover:bg-[#0e4da8] active:scale-95 text-white text-[12px] font-semibold rounded-md shadow-xs transition inline-flex items-center gap-1.5 cursor-pointer">
                    <i class="fa-solid fa-rotate-left text-xs"></i>
                    <span>Xem lại tất cả việc làm</span>
                </button>
            </div>
        `;
    }

    // =========================================================================
    // XỬ LÝ TÌM KIẾM TRÊN TRANG INDEX
    // =========================================================================
    function searchJobsOnIndex(keyword) {
        const jobListContainer = document.getElementById('job-list-container');
        const paginationText = document.getElementById('pagination-info-text');
        const paginationContainer = paginationText ? paginationText.closest('.border-t') : null;
        const loadingBar = document.getElementById('loading-bar');

        const cleanKeyword = keyword ? keyword.trim() : '';
        const normalizedKeyword = removeVietnameseTones(cleanKeyword);

        // Cập nhật URL tham số ?q= mà không tải lại trang
        try {
            const currentUrl = new URL(window.location.href);
            if (cleanKeyword) {
                currentUrl.searchParams.set('q', cleanKeyword);
            } else {
                currentUrl.searchParams.delete('q');
            }
            window.history.replaceState({}, '', currentUrl.toString());
        } catch (e) {
            // bỏ qua nếu browser cũ
        }

        // Nếu từ khóa rỗng -> Khôi phục lại trang 1
        if (!normalizedKeyword) {
            if (window.JobStore && typeof window.JobStore.goToPage === 'function') {
                window.JobStore.goToPage(1);
            }
            if (paginationContainer) paginationContainer.classList.remove('hidden');
            return;
        }

        // Kích hoạt thanh tiến trình giả lập tìm kiếm nhanh
        if (loadingBar) {
            loadingBar.classList.remove('opacity-0', 'w-0');
            loadingBar.classList.add('opacity-100', 'w-3/5');
            setTimeout(() => {
                loadingBar.classList.remove('w-3/5');
                loadingBar.classList.add('w-full');
                setTimeout(() => {
                    loadingBar.classList.add('opacity-0');
                    setTimeout(() => {
                        loadingBar.classList.remove('w-full');
                        loadingBar.classList.add('w-0');
                    }, 200);
                }, 150);
            }, 100);
        }

        const pool = getAllJobsPool();
        const results = pool.filter(job => {
            const titleNorm = removeVietnameseTones(job.title || '');
            const descNorm = removeVietnameseTones(job.desc || '');
            const groupNorm = removeVietnameseTones(job.group || '');
            const salaryNorm = removeVietnameseTones(job.salary || '');
            const catNorm = removeVietnameseTones(job.category || '');

            return titleNorm.includes(normalizedKeyword) ||
                   descNorm.includes(normalizedKeyword) ||
                   groupNorm.includes(normalizedKeyword) ||
                   salaryNorm.includes(normalizedKeyword) ||
                   catNorm.includes(normalizedKeyword);
        });

        // Cập nhật DOM kết quả
        if (jobListContainer) {
            if (results.length > 0) {
                if (window.JobStore && typeof window.JobStore.createJobItemHTML === 'function') {
                    jobListContainer.innerHTML = results.map(window.JobStore.createJobItemHTML).join('');
                } else {
                    // Fallback render nếu JobStore chưa nạp xong
                    jobListContainer.innerHTML = results.map(j => `
                        <div class="job-item p-3 sm:p-4 flex items-center justify-between gap-3 cursor-pointer hover:bg-slate-50 transition border-b border-slate-100 last:border-0" data-id="${j.id}">
                            <div class="flex items-center gap-3 min-w-0">
                                <div class="w-11 h-11 rounded-full bg-[#1256bb] text-white flex items-center justify-center font-bold text-sm flex-shrink-0">
                                    ${(j.title || 'V')[0]}
                                </div>
                                <div class="min-w-0">
                                    <h2 class="text-[13.5px] font-bold text-[#1256bb] hover:underline truncate">${j.title}</h2>
                                    <p class="text-[12px] text-[#64748b] truncate mt-0.5">${j.desc}</p>
                                    <div class="flex items-center gap-2 text-[11px] text-[#94a3b8] mt-1 font-medium">
                                        <span class="text-[#1256bb] font-semibold">${j.group || 'PartTime Hue'}</span>
                                    </div>
                                </div>
                            </div>
                            <span class="px-2.5 py-1 bg-blue-50 text-[#1256bb] text-[11.5px] font-bold rounded flex-shrink-0">${j.salary}</span>
                        </div>
                    `).join('');
                }

                // Gán sự kiện click chuyển đến trang chi tiết cho các item vừa render
                jobListContainer.querySelectorAll('.job-item').forEach(item => {
                    item.addEventListener('click', function () {
                        const id = this.getAttribute('data-id') || 1;
                        window.location.href = `detail.html?id=${id}`;
                    });
                });

                // Hiệu ứng Fade In nhẹ nhàng cho kết quả
                requestAnimationFrame(() => {
                    const items = jobListContainer.querySelectorAll('.job-item');
                    items.forEach((item, index) => {
                        setTimeout(() => {
                            item.classList.remove('opacity-0');
                            item.classList.add('opacity-100');
                        }, index * 25);
                    });
                });
            } else {
                jobListContainer.innerHTML = createNoResultHTML(cleanKeyword);
                const resetBtn = document.getElementById('reset-search-btn');
                if (resetBtn) {
                    resetBtn.addEventListener('click', clearSearchOnIndex);
                }
            }
        }

        // Cập nhật dòng thông báo số lượng tìm thấy
        if (paginationText) {
            paginationText.innerHTML = `Tìm thấy <span class="font-bold text-[#1256bb]">${results.length}</span> việc làm phù hợp với từ khóa "<span class="font-semibold text-[#1e293b]">${cleanKeyword}</span>"`;
        }

        // Ẩn các nút chuyển trang số khi đang ở chế độ lọc tìm kiếm
        if (paginationContainer) {
            const paginationBtns = paginationContainer.querySelector('.flex.items-center.gap-1\\.5');
            if (paginationBtns) {
                paginationBtns.style.display = 'none';
            }
        }
    }

    // Xóa tìm kiếm và quay về trang mặc định trên index
    function clearSearchOnIndex() {
        const desktopInput = document.getElementById('desktop-search-input');
        const mobileInput = document.getElementById('mobile-search-input');
        
        if (desktopInput) desktopInput.value = '';
        if (mobileInput) mobileInput.value = '';

        try {
            const currentUrl = new URL(window.location.href);
            currentUrl.searchParams.delete('q');
            window.history.replaceState({}, '', currentUrl.pathname);
        } catch (e) {}

        if (window.JobStore && typeof window.JobStore.goToPage === 'function') {
            window.JobStore.goToPage(1);
        }

        const paginationText = document.getElementById('pagination-info-text');
        const paginationContainer = paginationText ? paginationText.closest('.border-t') : null;
        const paginationBtns = paginationContainer ? paginationContainer.querySelector('.flex.items-center.gap-1\\.5') : null;
        if (paginationBtns) {
            paginationBtns.style.display = 'flex';
        }
    }

    // =========================================================================
    // XỬ LÝ TÌM KIẾM TRÊN CÁC TRANG KHÁC (DETAIL, ABOUT...)
    // =========================================================================
    let redirectTimer = null;
    let countdownInterval = null;

    // Chuyển hướng về trang index.html cùng tham số tìm kiếm ?q=
    function redirectToIndex(query) {
        clearTimeout(redirectTimer);
        clearInterval(countdownInterval);
        const cleanQuery = query ? query.trim() : '';
        const targetUrl = cleanQuery ? `index.html?q=${encodeURIComponent(cleanQuery)}` : 'index.html';
        window.location.href = targetUrl;
    }

    // Tạo popup gợi ý kết quả nổi bên dưới thanh tìm kiếm Desktop
    function getOrCreateSuggestionDropdown(parentForm) {
        let dropdown = document.getElementById('search-suggestion-dropdown');
        if (!dropdown && parentForm) {
            dropdown = document.createElement('div');
            dropdown.id = 'search-suggestion-dropdown';
            dropdown.className = 'absolute left-0 right-0 top-full mt-2 bg-white rounded-xl shadow-2xl border border-[#cbdff8] overflow-hidden z-50 text-left transition-all animate-fade-in';
            parentForm.appendChild(dropdown);
        }
        return dropdown;
    }

    // Đóng dropdown gợi ý
    function closeSuggestionDropdown() {
        clearTimeout(redirectTimer);
        clearInterval(countdownInterval);
        const dropdown = document.getElementById('search-suggestion-dropdown');
        if (dropdown) {
            dropdown.remove();
        }
    }

    // Hiển thị gợi ý tìm kiếm trên các trang phụ
    function showSuggestionsOnNonIndex(keyword, desktopForm) {
        const cleanKeyword = keyword ? keyword.trim() : '';
        if (!cleanKeyword) {
            closeSuggestionDropdown();
            return;
        }

        const norm = removeVietnameseTones(cleanKeyword);
        const pool = getAllJobsPool();
        const matched = pool.filter(j => {
            return removeVietnameseTones(j.title || '').includes(norm) ||
                   removeVietnameseTones(j.desc || '').includes(norm) ||
                   removeVietnameseTones(j.group || '').includes(norm) ||
                   removeVietnameseTones(j.category || '').includes(norm);
        }).slice(0, 4);

        const dropdown = getOrCreateSuggestionDropdown(desktopForm);
        if (!dropdown) return;

        let itemsHtml = '';
        if (matched.length > 0) {
            itemsHtml = matched.map(job => `
                <a href="detail.html?id=${job.id}" class="p-2.5 hover:bg-[#f1f6fd] transition flex items-center justify-between gap-2.5 group cursor-pointer block border-b border-slate-100 last:border-0">
                    <div class="min-w-0">
                        <div class="text-[12.5px] font-semibold text-[#1e293b] group-hover:text-[#1256bb] truncate">
                            ${job.title}
                        </div>
                        <div class="text-[11px] text-[#64748b] truncate mt-0.5">
                            ${job.group || 'PartTime Hue'} • <span class="text-[#0f52ba] font-medium">${job.salary}</span>
                        </div>
                    </div>
                    <i class="fa-solid fa-arrow-right text-[#94a3b8] group-hover:text-[#1256bb] text-xs flex-shrink-0 transition-transform group-hover:translate-x-0.5"></i>
                </a>
            `).join('');
        } else {
            itemsHtml = `
                <div class="p-3 text-center text-[12px] text-[#64748b]">
                    Không có bản xem trước khớp, nhấn Enter để tìm trên toàn bộ hệ thống
                </div>
            `;
        }

        dropdown.innerHTML = `
            <div class="p-2.5 bg-[#f8fafc] border-b border-[#e2e8f0] flex items-center justify-between gap-2">
                <span class="text-[11.5px] font-bold text-[#1e293b] flex items-center gap-1.5 truncate">
                    <i class="fa-solid fa-magnifying-glass text-[#0f52ba] text-xs"></i>
                    <span>Tìm: <b class="text-[#0f52ba]">"${cleanKeyword}"</b></span>
                </span>
                <span id="redirect-badge" class="text-[10px] text-[#2563eb] bg-[#eff6ff] px-2 py-0.5 rounded-full font-semibold border border-blue-200 flex items-center gap-1 flex-shrink-0">
                    <span class="w-1.5 h-1.5 rounded-full bg-blue-600 animate-ping"></span>
                    <span id="countdown-text">Tự chuyển sau 1.2s</span>
                </span>
            </div>
            <div class="max-h-[220px] overflow-y-auto divide-y divide-slate-100">
                ${itemsHtml}
            </div>
            <a href="index.html?q=${encodeURIComponent(cleanKeyword)}" class="w-full py-2.5 px-3 bg-[#0f52ba] hover:bg-[#0c4399] active:bg-[#0a3880] text-white text-center text-[12px] font-bold transition flex items-center justify-center gap-1.5">
                <span>Xem tất cả kết quả trên Trang chủ</span>
                <i class="fa-solid fa-arrow-up-right-from-square text-xs"></i>
            </a>
        `;

        // Đếm lùi tự động chuyển trang sau 1.2s nếu người dùng dừng gõ
        clearTimeout(redirectTimer);
        clearInterval(countdownInterval);

        let timeLeft = 1200; // ms
        countdownInterval = setInterval(() => {
            timeLeft -= 200;
            const cdText = document.getElementById('countdown-text');
            if (cdText && timeLeft > 0) {
                cdText.textContent = `Tự chuyển sau ${(timeLeft / 1000).toFixed(1)}s`;
            }
        }, 200);

        redirectTimer = setTimeout(() => {
            redirectToIndex(cleanKeyword);
        }, 1200);
    }

    // =========================================================================
    // KHỞI TẠO TỔNG THỂ
    // =========================================================================
    function initSearch() {
        const isIndex = checkIsIndexPage();
        const desktopForm = document.getElementById('desktop-search-form');
        const desktopInput = document.getElementById('desktop-search-input');
        const mobileForm = document.getElementById('mobile-search-form');
        const mobileInput = document.getElementById('mobile-search-input');

        let debounceTimer = null;

        // -----------------------------------------------------------------
        // NẾU ĐANG Ở TRANG INDEX: Tìm kiếm trực tiếp real-time
        // -----------------------------------------------------------------
        if (isIndex) {
            if (desktopInput) {
                desktopInput.addEventListener('input', function () {
                    const val = this.value;
                    if (mobileInput) mobileInput.value = val;
                    clearTimeout(debounceTimer);
                    debounceTimer = setTimeout(() => {
                        searchJobsOnIndex(val);
                    }, 220);
                });
            }

            if (mobileInput) {
                mobileInput.addEventListener('input', function () {
                    const val = this.value;
                    if (desktopInput) desktopInput.value = val;
                    clearTimeout(debounceTimer);
                    debounceTimer = setTimeout(() => {
                        searchJobsOnIndex(val);
                    }, 220);
                });
            }

            if (desktopForm) {
                desktopForm.addEventListener('submit', function (e) {
                    e.preventDefault();
                    clearTimeout(debounceTimer);
                    if (desktopInput) searchJobsOnIndex(desktopInput.value);
                });
            }

            if (mobileForm) {
                mobileForm.addEventListener('submit', function (e) {
                    e.preventDefault();
                    clearTimeout(debounceTimer);
                    if (mobileInput) {
                        searchJobsOnIndex(mobileInput.value);
                        const closeDrawerBtn = document.getElementById('close-drawer-btn');
                        if (closeDrawerBtn) closeDrawerBtn.click();
                    }
                });
            }

            // Đọc tham số ?q= khi trang index được tải (ví dụ được chuyển từ detail/groups/about)
            try {
                const urlParams = new URLSearchParams(window.location.search);
                const query = urlParams.get('q');
                if (query && query.trim() !== '') {
                    const cleanQ = query.trim();
                    if (desktopInput) desktopInput.value = cleanQ;
                    if (mobileInput) mobileInput.value = cleanQ;

                    // Chờ màn hình loading giả lập (2000ms) kết thúc rồi lọc và cuộn mượt đến danh sách
                    setTimeout(() => {
                        searchJobsOnIndex(cleanQ);

                        // Cuộn mượt đến thẻ việc làm để người dùng thấy ngay kết quả
                        const jobCard = document.getElementById('main-job-card');
                        if (jobCard) {
                            const rect = jobCard.getBoundingClientRect();
                            window.scrollTo({
                                top: window.pageYOffset + rect.top - 70,
                                behavior: 'smooth'
                            });
                        }
                    }, 120);

                    // Thêm một lần cuộn sau khi màn hình loading 2s kết thúc để đảm bảo tầm nhìn hoàn hảo
                    setTimeout(() => {
                        const jobCard = document.getElementById('main-job-card');
                        if (jobCard) {
                            const rect = jobCard.getBoundingClientRect();
                            window.scrollTo({
                                top: window.pageYOffset + rect.top - 70,
                                behavior: 'smooth'
                            });
                        }
                    }, 2100);
                }
            } catch (err) {
                console.warn('Lỗi đọc query search URL:', err);
            }

            return;
        }

        // -----------------------------------------------------------------
        // NẾU KHÔNG Ở TRANG INDEX: Tự động chuyển hướng về index.html
        // -----------------------------------------------------------------
        
        // 1. Xử lý trên Desktop
        if (desktopInput && desktopForm) {
            desktopInput.addEventListener('input', function () {
                const val = this.value;
                if (mobileInput) mobileInput.value = val;

                if (!val || val.trim().length === 0) {
                    closeSuggestionDropdown();
                    return;
                }

                // Hiển thị gợi ý kết quả và kích hoạt bộ đếm tự chuyển sau 1.2s
                showSuggestionsOnNonIndex(val, desktopForm);
            });

            // Khi người dùng bấm Enter hoặc click kính lúp: Chuyển ngay lập tức
            desktopForm.addEventListener('submit', function (e) {
                e.preventDefault();
                redirectToIndex(desktopInput.value);
            });

            // Bấm Escape để đóng dropdown gợi ý và hủy tự chuyển
            desktopInput.addEventListener('keydown', function (e) {
                if (e.key === 'Escape') {
                    closeSuggestionDropdown();
                }
            });
        }

        // Đóng dropdown khi click ra ngoài
        document.addEventListener('click', function (e) {
            if (desktopForm && !desktopForm.contains(e.target)) {
                closeSuggestionDropdown();
            }
        });

        // 2. Xử lý trên Mobile Search
        if (mobileInput && mobileForm) {
            mobileInput.addEventListener('input', function () {
                const val = this.value;
                if (desktopInput) desktopInput.value = val;

                clearTimeout(redirectTimer);
                if (val && val.trim().length >= 2) {
                    // Tự động chuyển sau 1.5s trên mobile nếu đang gõ
                    redirectTimer = setTimeout(() => {
                        redirectToIndex(val);
                    }, 1500);
                }
            });

            mobileForm.addEventListener('submit', function (e) {
                e.preventDefault();
                clearTimeout(redirectTimer);
                redirectToIndex(mobileInput.value);
            });
        }
    }

    // Export module
    if (typeof window !== 'undefined') {
        window.SearchModule = {
            initSearch,
            searchJobsOnIndex,
            clearSearchOnIndex,
            redirectToIndex
        };
    }

    // Tự động khởi chạy
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSearch);
    } else {
        initSearch();
    }
})();
