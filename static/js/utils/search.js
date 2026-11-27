/**
 * Search Utility - PartTime Hue
 * Logic tìm kiếm công việc thời gian thực (Live Search)
 * Tự động chuẩn hóa tiếng Việt không dấu, tìm kiếm trên tiêu đề, mô tả, nhóm nguồn và mức lương.
 */

(function () {
    // Hàm chuẩn hóa chuỗi tiếng Việt (bỏ dấu tiếng Việt, đưa về chữ thường)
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

    // Kho dữ liệu tìm kiếm tổng hợp
    function getAllJobsPool() {
        if (window.JobStore && window.JobStore.mockJobsData) {
            const pool = [];
            const data = window.JobStore.mockJobsData;
            Object.keys(data).forEach(page => {
                if (Array.isArray(data[page])) {
                    pool.push(...data[page]);
                }
            });
            return pool;
        }
        return [];
    }

    // Tạo HTML thông báo không tìm thấy kết quả
    function createNoResultHTML(keyword) {
        return `
            <div class="py-12 px-4 text-center">
                <div class="w-14 h-14 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400 text-xl mb-3">
                    <i class="fa-solid fa-magnifying-glass"></i>
                </div>
                <h3 class="text-[14px] font-bold text-[#1e293b]">Không tìm thấy công việc phù hợp</h3>
                <p class="text-[12.5px] text-[#64748b] mt-1 max-w-sm mx-auto">
                    Không có việc làm nào khớp với từ khóa "<span class="font-semibold text-[#1256bb]">${keyword}</span>". Thử tìm với từ khóa ngắn hơn như "gia sư", "cafe", "bán hàng", "online"...
                </p>
                <button type="button" id="reset-search-btn" class="mt-4 px-4 py-2 bg-[#1256bb] hover:bg-[#0e4da8] active:scale-95 text-white text-[12px] font-semibold rounded-md shadow-xs transition inline-flex items-center gap-1.5">
                    <i class="fa-solid fa-rotate-left text-xs"></i>
                    <span>Xem lại tất cả việc làm</span>
                </button>
            </div>
        `;
    }

    // Hàm thực hiện tìm kiếm
    function searchJobs(keyword) {
        const jobListContainer = document.getElementById('job-list-container');
        const paginationText = document.getElementById('pagination-info-text');
        const paginationContainer = paginationText ? paginationText.closest('.border-t') : null;
        const loadingBar = document.getElementById('loading-bar');

        const cleanKeyword = keyword ? keyword.trim() : '';
        const normalizedKeyword = removeVietnameseTones(cleanKeyword);

        // Nếu từ khóa rỗng -> Khôi phục lại trạng thái ban đầu của trang 1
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

            return titleNorm.includes(normalizedKeyword) ||
                   descNorm.includes(normalizedKeyword) ||
                   groupNorm.includes(normalizedKeyword) ||
                   salaryNorm.includes(normalizedKeyword);
        });

        // Cập nhật DOM kết quả
        if (jobListContainer) {
            if (results.length > 0) {
                if (window.JobStore && typeof window.JobStore.createJobItemHTML === 'function') {
                    jobListContainer.innerHTML = results.map(window.JobStore.createJobItemHTML).join('');
                }
                
                // Hiệu ứng Fade In nhẹ nhàng cho kết quả tìm kiếm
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
                
                // Gán sự kiện cho nút Xem lại tất cả việc làm
                const resetBtn = document.getElementById('reset-search-btn');
                if (resetBtn) {
                    resetBtn.addEventListener('click', clearSearch);
                }
            }
        }

        // Cập nhật dòng thông báo số lượng tìm thấy
        if (paginationText) {
            paginationText.innerHTML = `Tìm thấy <span class="font-bold text-[#1256bb]">${results.length}</span> việc làm phù hợp với từ khóa "<span class="font-semibold text-[#1e293b]">${cleanKeyword}</span>"`;
        }

        // Ẩn thanh chuyển trang khi đang ở chế độ tìm kiếm
        const paginationBtns = paginationContainer ? paginationContainer.querySelector('.flex.items-center.gap-1\\.5') : null;
        if (paginationBtns) {
            paginationBtns.style.display = results.length > 0 ? 'none' : 'none';
        }
    }

    // Hàm xóa tìm kiếm và quay về trang mặc định
    function clearSearch() {
        const desktopInput = document.getElementById('desktop-search-input');
        const mobileInput = document.getElementById('mobile-search-input');
        
        if (desktopInput) desktopInput.value = '';
        if (mobileInput) mobileInput.value = '';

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

    // Debounce timer để tránh kích hoạt tìm kiếm quá nhiều lần liên tiếp khi đang gõ
    let debounceTimer = null;

    // Khởi tạo và gắn sự kiện cho các ô tìm kiếm
    function initSearch() {
        const desktopForm = document.getElementById('desktop-search-form');
        const desktopInput = document.getElementById('desktop-search-input');
        const mobileForm = document.getElementById('mobile-search-form');
        const mobileInput = document.getElementById('mobile-search-input');

        // Đồng bộ và tìm kiếm khi gõ ở Desktop
        if (desktopInput) {
            desktopInput.addEventListener('input', function () {
                const val = this.value;
                if (mobileInput) mobileInput.value = val;

                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(() => {
                    searchJobs(val);
                }, 220);
            });
        }

        // Đồng bộ và tìm kiếm khi gõ ở Mobile
        if (mobileInput) {
            mobileInput.addEventListener('input', function () {
                const val = this.value;
                if (desktopInput) desktopInput.value = val;

                clearTimeout(debounceTimer);
                debounceTimer = setTimeout(() => {
                    searchJobs(val);
                }, 220);
            });
        }

        // Ngăn chặn tải lại trang khi bấm Enter hoặc bấm nút Kính lúp
        if (desktopForm) {
            desktopForm.addEventListener('submit', function (e) {
                e.preventDefault();
                clearTimeout(debounceTimer);
                if (desktopInput) searchJobs(desktopInput.value);
            });
        }

        if (mobileForm) {
            mobileForm.addEventListener('submit', function (e) {
                e.preventDefault();
                clearTimeout(debounceTimer);
                if (mobileInput) {
                    searchJobs(mobileInput.value);
                    // Đóng mobile drawer nếu đang mở
                    const closeDrawerBtn = document.getElementById('close-drawer-btn');
                    if (closeDrawerBtn) closeDrawerBtn.click();
                }
            });
        }

        // Tự động tìm kiếm nếu có tham số ?q= trên URL
        try {
            const urlParams = new URLSearchParams(window.location.search);
            const query = urlParams.get('q');
            if (query && query.trim() !== '') {
                if (desktopInput) desktopInput.value = query;
                if (mobileInput) mobileInput.value = query;
                setTimeout(() => {
                    searchJobs(query.trim());
                }, 150);
            }
        } catch (err) {
            console.warn('Lỗi đọc query search URL:', err);
        }
    }

    // Gắn vào window
    if (typeof window !== 'undefined') {
        window.SearchModule = {
            initSearch,
            searchJobs,
            clearSearch
        };
    }

    // Tự động khởi chạy khi DOM sẵn sàng
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSearch);
    } else {
        initSearch();
    }
})();
