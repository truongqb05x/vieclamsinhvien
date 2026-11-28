/**
 * Search Utility - PartTime Hue
 * Logic tìm kiếm công việc thời gian thực & Điều hướng thông minh xuyên trang
 * 100% dữ liệu lấy trực tiếp từ Database qua Backend API (/api/jobs?q=...)
 * Không sử dụng dữ liệu tĩnh dự phòng hay độ trễ giả lập.
 */

(function () {
    // 1. Kiểm tra xem hiện tại có đang ở trang index hay không
    function checkIsIndexPage() {
        return !!document.getElementById('job-list-container');
    }

    // 2. Tạo HTML thông báo không tìm thấy kết quả trên trang index
    function createNoResultHTML(keyword) {
        return `
            <div class="py-12 px-4 text-center">
                <div class="w-14 h-14 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-400 text-xl mb-3 shadow-xs">
                    <i class="fa-solid fa-magnifying-glass"></i>
                </div>
                <h3 class="text-sm font-bold text-[#1e293b]">Không tìm thấy công việc phù hợp</h3>
                <p class="text-xs text-[#64748b] mt-1.5 max-w-sm mx-auto">
                    Không có kết quả nào cho từ khóa "<span class="font-semibold text-[#1e293b]">${keyword}</span>". Bạn hãy thử tìm với từ khóa khác nhé.
                </p>
                <button type="button" id="reset-search-btn" class="mt-4 px-4 py-2 bg-[#1256bb] hover:bg-[#0e4da8] active:scale-95 text-white text-[12px] font-semibold rounded-md shadow-xs transition inline-flex items-center gap-1.5 cursor-pointer">
                    <i class="fa-solid fa-rotate-left text-xs"></i>
                    <span>Xem lại tất cả việc làm</span>
                </button>
            </div>
        `;
    }

    async function searchJobsOnIndex(keyword) {
        const jobListContainer = document.getElementById('job-list-container');
        const paginationText = document.getElementById('pagination-info-text');
        const paginationContainer = paginationText ? paginationText.closest('.border-t') : null;
        const loadingBar = document.getElementById('loading-bar');

        const cleanKeyword = keyword ? keyword.trim() : '';

        // Cập nhật URL tham số ?q= mà không tải lại trang
        try {
            const currentUrl = new URL(window.location.href);
            if (cleanKeyword) {
                currentUrl.searchParams.set('q', cleanKeyword);
            } else {
                currentUrl.searchParams.delete('q');
            }
            window.history.replaceState({}, '', currentUrl.toString());
        } catch (e) {}

        // Nếu từ khóa rỗng -> Khôi phục lại trang 1 từ DB
        if (!cleanKeyword) {
            if (window.JobStore && typeof window.JobStore.goToPage === 'function') {
                window.JobStore.goToPage(1);
            }
            if (paginationContainer) paginationContainer.classList.remove('hidden');
            return;
        }

        // Bật loading bar
        if (loadingBar) {
            loadingBar.classList.remove('opacity-0', 'w-0');
            loadingBar.classList.add('opacity-100', 'w-1/2');
        }

        // Hiển thị skeleton trong khi tìm kiếm
        if (jobListContainer && window.JobStore && typeof window.JobStore.createSkeletonHTML === 'function') {
            jobListContainer.innerHTML = window.JobStore.createSkeletonHTML(4);
        }

        let results = [];
        try {
            const apiRes = await fetch(`/api/jobs?q=${encodeURIComponent(cleanKeyword)}`);
            if (apiRes.ok) {
                const apiData = await apiRes.json();
                results = apiData.data || apiData.jobs || [];
            }
        } catch (e) {
            console.error('[Search API Error]', e);
            results = [];
        }

        // Tắt loading bar ngay khi nhận kết quả
        if (loadingBar) {
            loadingBar.classList.remove('w-1/2');
            loadingBar.classList.add('w-full');
            setTimeout(() => {
                loadingBar.classList.add('opacity-0');
                loadingBar.classList.remove('w-full');
                loadingBar.classList.add('w-0');
            }, 100);
        }

        // Cập nhật DOM kết quả
        if (jobListContainer) {
            if (results.length > 0) {
                if (window.JobStore && typeof window.JobStore.createJobItemHTML === 'function') {
                    jobListContainer.innerHTML = results.map(window.JobStore.createJobItemHTML).join('');
                }
            } else {
                jobListContainer.innerHTML = createNoResultHTML(cleanKeyword);
                const resetBtn = document.getElementById('reset-search-btn');
                if (resetBtn) {
                    resetBtn.addEventListener('click', clearSearchOnIndex);
                }
            }
        }

        // Cập nhật thông báo số lượng (ẩn nếu không có kết quả)
        const paginationWrapper = document.getElementById('pagination-wrapper') || paginationContainer;
        if (results.length > 0) {
            if (paginationWrapper) paginationWrapper.classList.remove('hidden');
            if (paginationText) {
                paginationText.innerHTML = `Tìm thấy <span class="font-bold text-[#1256bb]">${results.length}</span> việc làm phù hợp với từ khóa "<span class="font-semibold text-[#1e293b]">${cleanKeyword}</span>"`;
            }
        } else {
            if (paginationWrapper) paginationWrapper.classList.add('hidden');
            if (paginationText) paginationText.innerHTML = '';
        }

        // Ẩn phân trang số khi đang xem kết quả tìm kiếm
        const paginationBtns = document.getElementById('pagination-controls-container') || (paginationContainer ? paginationContainer.querySelector('.flex.items-center.gap-1\\.5') : null);
        if (paginationBtns) {
            paginationBtns.style.display = 'none';
        }

        // Thông báo dữ liệu đã sẵn sàng cho loading screen
        if (typeof window.markDataReady === 'function') {
            window.markDataReady();
        }
    }

    // Xóa tìm kiếm và quay về trang 1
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
        const paginationContainer = document.getElementById('pagination-wrapper') || (paginationText ? paginationText.closest('.border-t') : null);
        const paginationBtns = document.getElementById('pagination-controls-container') || (paginationContainer ? paginationContainer.querySelector('.flex.items-center.gap-1\\.5') : null);
        if (paginationContainer) {
            paginationContainer.classList.remove('hidden');
        }
        if (paginationBtns) {
            paginationBtns.style.display = 'flex';
        }
    }

    // =========================================================================
    // XỬ LÝ TÌM KIẾM TRÊN CÁC TRANG KHÁC (DETAIL, ABOUT...)
    // =========================================================================
    let redirectTimer = null;
    let countdownInterval = null;

    function redirectToIndex(query) {
        clearTimeout(redirectTimer);
        clearInterval(countdownInterval);
        const cleanQuery = query ? query.trim() : '';
        const targetUrl = cleanQuery ? `/?q=${encodeURIComponent(cleanQuery)}` : '/';
        window.location.href = targetUrl;
    }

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

    function closeSuggestionDropdown() {
        clearTimeout(redirectTimer);
        clearInterval(countdownInterval);
        const dropdown = document.getElementById('search-suggestion-dropdown');
        if (dropdown) dropdown.remove();
    }

    async function showSuggestionsOnNonIndex(keyword, desktopForm) {
        const cleanKeyword = keyword ? keyword.trim() : '';
        if (!cleanKeyword) {
            closeSuggestionDropdown();
            return;
        }

        let matched = [];
        try {
            const res = await fetch(`/api/jobs?q=${encodeURIComponent(cleanKeyword)}&limit=4`);
            if (res.ok) {
                const data = await res.json();
                matched = data.data || [];
            }
        } catch (e) {
            matched = [];
        }

        const dropdown = getOrCreateSuggestionDropdown(desktopForm);
        if (!dropdown) return;

        let itemsHtml = '';
        if (matched.length > 0) {
            itemsHtml = matched.map(job => {
                const titleSlug = job.slug || (typeof slugify === 'function' ? slugify(job.title) : '');
                const detailUrl = job.detail_url || (titleSlug ? `/chi-tiet-viec-lam/${titleSlug}-${job.id}` : `/chi-tiet-viec-lam/${job.id}`);
                return `
                <a href="${detailUrl}" class="p-2.5 hover:bg-[#f1f6fd] transition flex items-center justify-between gap-2.5 group cursor-pointer block border-b border-slate-100 last:border-0">
                    <div class="min-w-0">
                        <div class="text-[12.5px] font-semibold text-[#1e293b] group-hover:text-[#1256bb] truncate">
                            ${job.title}
                        </div>
                        <div class="text-[11px] text-[#64748b] truncate mt-0.5">
                            ${job.group_name || 'PartTime Hue'} • <span class="text-[#0f52ba] font-medium">${job.salary}</span>
                        </div>
                    </div>
                    <i class="fa-solid fa-arrow-right text-[#94a3b8] group-hover:text-[#1256bb] text-xs flex-shrink-0 transition-transform group-hover:translate-x-0.5"></i>
                </a>
            `;}).join('');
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
            <a href="/?q=${encodeURIComponent(cleanKeyword)}" class="w-full py-2.5 px-3 bg-[#0f52ba] hover:bg-[#0c4399] active:bg-[#0a3880] text-white text-center text-[12px] font-bold transition flex items-center justify-center gap-1.5">
                <span>Xem tất cả kết quả trên Trang chủ</span>
                <i class="fa-solid fa-arrow-up-right-from-square text-xs"></i>
            </a>
        `;

        clearTimeout(redirectTimer);
        clearInterval(countdownInterval);

        let timeLeft = 1200;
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

    function initSearch() {
        const isIndex = checkIsIndexPage();
        const desktopForm = document.getElementById('desktop-search-form');
        const desktopInput = document.getElementById('desktop-search-input');
        const mobileForm = document.getElementById('mobile-search-form');
        const mobileInput = document.getElementById('mobile-search-input');

        let debounceTimer = null;

        // Trên trang Index: Tìm kiếm real-time trực tiếp từ database
        if (isIndex) {
            if (desktopInput) {
                desktopInput.addEventListener('input', function () {
                    const val = this.value;
                    if (mobileInput) mobileInput.value = val;
                    clearTimeout(debounceTimer);
                    debounceTimer = setTimeout(() => {
                        searchJobsOnIndex(val);
                    }, 200);
                });
            }

            if (mobileInput) {
                mobileInput.addEventListener('input', function () {
                    const val = this.value;
                    if (desktopInput) desktopInput.value = val;
                    clearTimeout(debounceTimer);
                    debounceTimer = setTimeout(() => {
                        searchJobsOnIndex(val);
                    }, 200);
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

            // Đọc tham số ?q= khi vừa vào trang index
            try {
                const urlParams = new URLSearchParams(window.location.search);
                const query = urlParams.get('q');
                if (query && query.trim() !== '') {
                    const cleanQ = query.trim();
                    if (desktopInput) desktopInput.value = cleanQ;
                    if (mobileInput) mobileInput.value = cleanQ;
                    searchJobsOnIndex(cleanQ);

                    const jobCard = document.getElementById('main-job-card');
                    if (jobCard) {
                        const rect = jobCard.getBoundingClientRect();
                        window.scrollTo({
                            top: window.pageYOffset + rect.top - 70,
                            behavior: 'smooth'
                        });
                    }
                }
            } catch (err) {
                console.warn('Lỗi đọc query search URL:', err);
            }

            return;
        }

        // Trên các trang khác (Detail, About): Gợi ý nhanh hoặc chuyển về trang chủ
        if (desktopInput && desktopForm) {
            desktopInput.addEventListener('input', function () {
                const val = this.value;
                if (mobileInput) mobileInput.value = val;
                if (!val || val.trim().length === 0) {
                    closeSuggestionDropdown();
                    return;
                }
                showSuggestionsOnNonIndex(val, desktopForm);
            });

            desktopForm.addEventListener('submit', function (e) {
                e.preventDefault();
                redirectToIndex(desktopInput.value);
            });

            desktopInput.addEventListener('keydown', function (e) {
                if (e.key === 'Escape') {
                    closeSuggestionDropdown();
                }
            });
        }

        document.addEventListener('click', function (e) {
            if (desktopForm && !desktopForm.contains(e.target)) {
                closeSuggestionDropdown();
            }
        });

        if (mobileInput && mobileForm) {
            mobileInput.addEventListener('input', function () {
                const val = this.value;
                if (desktopInput) desktopInput.value = val;
                clearTimeout(redirectTimer);
                if (val && val.trim().length >= 2) {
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

    if (typeof window !== 'undefined') {
        window.SearchModule = {
            initSearch,
            searchJobsOnIndex,
            clearSearchOnIndex,
            redirectToIndex
        };
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initSearch);
    } else {
        initSearch();
    }
})();
