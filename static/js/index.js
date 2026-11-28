/**
 * PartTime Hue - JavaScript logic cho trang index
 * Tương tác: Drawer menu, Accordion, Tab sắp xếp, Phân trang và Bộ lọc thời gian thực.
 * Toàn bộ dữ liệu được tải 100% từ Database qua Backend API (/api/jobs).
 * Không sử dụng độ trễ giả lập hay dữ liệu tĩnh.
 */

function slugify(text) {
    if (!text) return '';
    return text.toString().toLowerCase()
        .replace(/[àáạảãâầấậẩẫăằắặẳẵ]/g, 'a')
        .replace(/[èéẹẻẽêềếệểễ]/g, 'e')
        .replace(/[ìíịỉĩ]/g, 'i')
        .replace(/[òóọỏõôồốộổỗơờớợởỡ]/g, 'o')
        .replace(/[ùúụủũưừứựửữ]/g, 'u')
        .replace(/[ỳýỵỷỹ]/g, 'y')
        .replace(/[đ]/g, 'd')
        .replace(/[^a-z0-9\s-]/g, '')
        .replace(/[\s-]+/g, '-')
        .replace(/^-+|-+$/g, '');
}

document.addEventListener('DOMContentLoaded', function () {
    let currentPage = 1;
    let currentFilterLocation = '';
    let currentFilterShift = '';
    let currentFilterCategory = '';
    let currentSort = 'latest';
    let totalServerPages = 1;
    let isLoading = false;

    // DOM Elements
    const jobListContainer = document.getElementById('job-list-container');
    const loadingBar = document.getElementById('loading-bar');
    const paginationWrapper = document.getElementById('pagination-wrapper');
    const paginationText = document.getElementById('pagination-info-text');
    const paginationControlsContainer = document.getElementById('pagination-controls-container');
    const jobMainCard = document.getElementById('main-job-card');

    const locationSelect = document.getElementById('filter-location-select');
    const shiftSelect = document.getElementById('filter-shift-select');

    const mobileLocationSelect = document.getElementById('mobile-filter-location-select');
    const mobileShiftSelect = document.getElementById('mobile-filter-shift-select');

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

    function createJobItemHTML(job) {
        const desc = job.description || job.desc || '';
        const group = job.group_name || job.group || 'PartTime Hue';
        const time = job.time_ago || job.time || 'Vừa xong';
        const avatarType = job.avatar_type || job.avatarType || 'letter';
        const letter = job.avatar_letter || job.letter || (job.title ? job.title.charAt(0).toUpperCase() : 'V');
        const letterBg = job.avatar_letter_bg || job.letterBg || '#1256bb';
        const avatar = job.image_url || job.avatar || '';

        let avatarHTML = '';
        if (avatarType === 'dog') {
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
        } else if (avatarType === 'letter') {
            avatarHTML = `
                <div class="w-12 h-12 rounded-full flex items-center justify-center text-white text-xl font-bold flex-shrink-0 shadow-xs" style="background-color: ${letterBg}">
                    ${letter}
                </div>
            `;
        } else if (avatarType === 'icon') {
            avatarHTML = `
                <div class="w-12 h-12 rounded-full flex items-center justify-center text-white text-xl font-bold flex-shrink-0 shadow-xs" style="background-color: ${job.avatar_icon_bg || letterBg}">
                    <i class="${job.avatar_icon || 'fa-solid fa-briefcase'}"></i>
                </div>
            `;
        } else if (avatar) {
            avatarHTML = `
                <img src="${avatar}" alt="Avatar" class="w-12 h-12 rounded-full object-cover flex-shrink-0 border border-slate-200" onerror="this.outerHTML='<div class=\\\'w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center font-bold\\\'>${letter}</div>'">
            `;
        } else {
            avatarHTML = `
                <div class="w-12 h-12 rounded-full flex items-center justify-center text-white text-xl font-bold flex-shrink-0 shadow-xs" style="background-color: ${letterBg}">
                    ${letter}
                </div>
            `;
        }

        const titleSlug = job.slug || slugify(job.title);
        const detailUrl = job.detail_url || (titleSlug ? `/chi-tiet-viec-lam/${titleSlug}-${job.id}` : `/chi-tiet-viec-lam/${job.id}`);

        return `
            <div class="job-item p-3 sm:p-4 flex items-center justify-between gap-2 sm:gap-3 cursor-pointer opacity-100 transition-opacity duration-200" data-id="${job.id || 1}" data-url="${detailUrl}">
                <div class="flex items-center gap-3 min-w-0">
                    ${avatarHTML}
                    <div class="min-w-0">
                        <h2 class="text-[13.5px] font-bold text-[#1256bb] hover:underline truncate">
                            <a href="${detailUrl}" class="hover:underline">${job.title}</a>
                        </h2>
                        <p class="text-[12px] text-[#64748b] truncate mt-0.5">
                            ${desc}
                        </p>
                        <div class="flex items-center gap-2 text-[11px] text-[#94a3b8] mt-1 font-medium">
                            <span class="flex items-center gap-1.5 text-[#64748b]">
                                <i class="fa-solid fa-users text-[#1256bb] text-[10px]"></i>
                                <span>${group}</span>
                            </span>
                            <span>•</span>
                            <span>${time}</span>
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

    async function fetchJobsFromBackend(page = 1, location = '', shift = '', sort = 'latest', category = '') {
        try {
            const params = new URLSearchParams({ page, limit: 10 });
            if (location) params.append('location', location);
            if (shift) params.append('shift', shift);
            if (sort) params.append('sort', sort);
            if (category) params.append('category', category);

            const res = await fetch(`/api/jobs?${params.toString()}`);
            if (!res.ok) throw new Error('API request failed');
            const json = await res.json();
            if (json && json.success && Array.isArray(json.data)) {
                return {
                    jobs: json.data,
                    total: json.pagination ? json.pagination.total : json.data.length,
                    pages: json.pagination ? json.pagination.pages : 1
                };
            }
            return null;
        } catch (err) {
            console.error('[Backend API Error]', err);
            return null;
        }
    }

    async function goToPage(page) {
        if (page < 1 || (totalServerPages && page > totalServerPages && totalServerPages > 1) || isLoading) return;
        isLoading = true;

        // Bật thanh loading bar
        if (loadingBar) {
            loadingBar.classList.remove('opacity-0', 'w-0');
            loadingBar.classList.add('opacity-100', 'w-1/2');
        }

        // Hiển thị skeleton trong lúc chờ API trả về
        if (jobListContainer) {
            jobListContainer.innerHTML = createSkeletonHTML(5);
        }

        // Cuộn mượt màn hình lên đầu thẻ danh sách công việc nếu đang cuộn sâu
        if (jobMainCard && window.pageYOffset > 250) {
            const rect = jobMainCard.getBoundingClientRect();
            window.scrollTo({
                top: window.pageYOffset + rect.top - 80,
                behavior: 'smooth'
            });
        }

        // GỌI API THỰC TẾ ĐẾN DATABASE (Không dùng setTimeout giả lập)
        const apiData = await fetchJobsFromBackend(page, currentFilterLocation, currentFilterShift, currentSort, currentFilterCategory);

        currentPage = page;
        let jobsToRender = [];
        let totalCount = 0;

        if (apiData && Array.isArray(apiData.jobs)) {
            jobsToRender = apiData.jobs;
            totalCount = apiData.total;
            totalServerPages = apiData.pages || Math.ceil(totalCount / 10);
        }

        // Render kết quả từ Database
        if (jobListContainer) {
            if (jobsToRender.length > 0) {
                jobListContainer.innerHTML = jobsToRender.map(createJobItemHTML).join('');
            } else {
                jobListContainer.innerHTML = `
                    <div class="py-12 px-4 text-center">
                        <h3 class="text-sm font-bold text-[#1e293b]">Không có công việc nào</h3>
                        <p class="text-xs text-[#64748b] mt-1 max-w-sm mx-auto">Vui lòng thử chọn danh mục hoặc tiêu chí lọc khác.</p>
                    </div>
                `;
            }
        }

        // Cập nhật giao diện phân trang thực tế dựa trên dữ liệu database
        renderPagination(page, totalServerPages, totalCount);

        // Tắt thanh tiến trình ngay khi dữ liệu đã nạp xong
        if (loadingBar) {
            loadingBar.classList.remove('w-1/2');
            loadingBar.classList.add('w-full');
            setTimeout(() => {
                loadingBar.classList.add('opacity-0');
                loadingBar.classList.remove('w-full');
                loadingBar.classList.add('w-0');
            }, 100);
        }

        isLoading = false;

        // Báo cho Loading Screen toàn trang biết dữ liệu đã sẵn sàng để ẩn đi
        if (typeof window.markDataReady === 'function') {
            window.markDataReady();
        }
    }

    function renderPagination(page, totalPages, totalCount) {
        if (!paginationText || !paginationControlsContainer) return;

        // Trường hợp 0 công việc trong database hoặc sau khi lọc: ẩn toàn bộ thanh phân trang
        if (totalCount <= 0) {
            if (paginationWrapper) paginationWrapper.classList.add('hidden');
            paginationText.innerHTML = '';
            paginationControlsContainer.innerHTML = '';
            return;
        }

        // Có công việc: hiển thị thanh phân trang
        if (paginationWrapper) paginationWrapper.classList.remove('hidden');

        // Cập nhật text thông tin hiển thị số lượng
        const startIdx = (page - 1) * 10 + 1;
        const endIdx = Math.min(page * 10, totalCount);
        if (currentFilterLocation || currentFilterShift) {
            paginationText.innerHTML = `Tìm thấy <span class="font-semibold text-[#1256bb]">${totalCount}</span> việc làm phù hợp`;
        } else {
            paginationText.innerHTML = `Hiển thị <span class="font-semibold text-[#1e293b]">${startIdx}</span> - <span class="font-semibold text-[#1e293b]">${endIdx}</span> trong số <span class="font-semibold text-[#1e293b]">${totalCount.toLocaleString('vi-VN')}</span> việc làm`;
        }

        totalPages = Math.max(1, totalPages);

        // Hàm tạo danh sách số trang (Smart pagination với dấu ...)
        function getPageNumbers(curr, total) {
            if (total <= 7) {
                const list = [];
                for (let i = 1; i <= total; i++) list.push(i);
                return list;
            }
            if (curr <= 4) {
                return [1, 2, 3, 4, 5, '...', total];
            }
            if (curr >= total - 3) {
                return [1, '...', total - 4, total - 3, total - 2, total - 1, total];
            }
            return [1, '...', curr - 1, curr, curr + 1, '...', total];
        }

        const isPrevDisabled = page <= 1;
        const isNextDisabled = page >= totalPages;

        const prevBtnHTML = `
            <button id="pagination-prev-btn" type="button" class="px-2.5 py-1 rounded border border-[#cbd5e1] ${isPrevDisabled ? 'text-[#94a3b8] bg-white cursor-not-allowed opacity-60' : 'text-[#334155] hover:bg-[#f1f6fd] hover:text-[#1256bb] hover:border-[#1256bb] bg-white cursor-pointer'} flex items-center gap-1 text-[12px] transition" ${isPrevDisabled ? 'disabled' : ''}>
                <i class="fa-solid fa-chevron-left text-[10px]"></i>
                <span class="hidden sm:inline">Trước</span>
            </button>
        `;

        const pageNumbers = getPageNumbers(page, totalPages);
        const pagesHTML = pageNumbers.map(p => {
            if (p === '...') {
                return `<span class="px-1 text-[#94a3b8] font-bold text-xs select-none">...</span>`;
            }
            if (p === page) {
                return `<button type="button" data-page="${p}" class="page-number-btn w-7 h-7 sm:w-8 sm:h-8 rounded bg-[#1256bb] text-white font-semibold flex items-center justify-center text-[12.5px] shadow-xs cursor-default">${p}</button>`;
            }
            return `<button type="button" data-page="${p}" class="page-number-btn w-7 h-7 sm:w-8 sm:h-8 rounded border border-[#cbd5e1] text-[#334155] hover:bg-[#f1f6fd] hover:text-[#1256bb] hover:border-[#1256bb] font-medium flex items-center justify-center text-[12.5px] transition cursor-pointer">${p}</button>`;
        }).join('');

        const nextBtnHTML = `
            <button id="pagination-next-btn" type="button" class="px-2.5 py-1 rounded border border-[#cbd5e1] ${isNextDisabled ? 'text-[#94a3b8] bg-white cursor-not-allowed opacity-60' : 'text-[#334155] hover:bg-[#f1f6fd] hover:text-[#1256bb] hover:border-[#1256bb] bg-white cursor-pointer'} flex items-center gap-1 text-[12px] transition" ${isNextDisabled ? 'disabled' : ''}>
                <span class="hidden sm:inline">Sau</span>
                <i class="fa-solid fa-chevron-right text-[10px]"></i>
            </button>
        `;

        paginationControlsContainer.innerHTML = prevBtnHTML + pagesHTML + nextBtnHTML;

        // Gán sự kiện click cho các nút động
        paginationControlsContainer.querySelectorAll('.page-number-btn').forEach(btn => {
            btn.addEventListener('click', function () {
                const targetPage = parseInt(this.getAttribute('data-page'), 10);
                if (!isNaN(targetPage) && targetPage !== page) {
                    goToPage(targetPage);
                }
            });
        });

        const prevBtn = document.getElementById('pagination-prev-btn');
        if (prevBtn && !isPrevDisabled) {
            prevBtn.addEventListener('click', function () {
                if (currentPage > 1) goToPage(currentPage - 1);
            });
        }

        const nextBtn = document.getElementById('pagination-next-btn');
        if (nextBtn && !isNextDisabled) {
            nextBtn.addEventListener('click', function () {
                if (currentPage < totalServerPages) goToPage(currentPage + 1);
            });
        }
    }


    const tabButtons = document.querySelectorAll('.filter-tab-btn');
    tabButtons.forEach(tab => {
        tab.addEventListener('click', function () {
            if (isLoading) return;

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

            currentSort = this.getAttribute('data-tab') || 'latest';
            // Gọi API thật từ database ngay lập tức
            goToPage(1);
        });
    });

    if (jobListContainer) {
        jobListContainer.addEventListener('click', function (e) {
            const item = e.target.closest('.job-item');
            if (item) {
                const targetUrl = item.getAttribute('data-url') || `/chi-tiet-viec-lam/${item.getAttribute('data-id') || '1'}`;
                window.location.href = targetUrl;
            }
        });
    }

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


    function setupToggleGroups(btnId, containerId, textId, iconId) {
        const btn = document.getElementById(btnId);
        const container = document.getElementById(containerId);
        const textElem = document.getElementById(textId);
        const iconElem = document.getElementById(iconId);

        if (!btn || !container) return;

        let isExpanded = false;
        btn.addEventListener('click', function (e) {
            e.preventDefault();
            isExpanded = !isExpanded;
            container.classList.toggle('hidden', !isExpanded);
            if (isExpanded) {
                if (textElem) textElem.textContent = 'Thu gọn danh sách nhóm';
                if (iconElem) iconElem.className = 'fa-solid fa-chevron-up text-[10px] transition-transform duration-200';
            } else {
                if (textElem) textElem.textContent = 'Xem thêm 4 nhóm khác';
                if (iconElem) iconElem.className = 'fa-solid fa-chevron-down text-[10px] transition-transform duration-200';
            }
        });
    }

    setupToggleGroups('toggle-more-groups-btn', 'extra-groups-container', 'toggle-groups-text', 'toggle-groups-icon');
    setupToggleGroups('mobile-toggle-more-groups-btn', 'mobile-extra-groups-container', 'mobile-toggle-groups-text', 'mobile-toggle-groups-icon');

    function runInstantFilter(source) {
        if (isLoading) return;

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

        currentFilterLocation = loc;
        currentFilterShift = shift;

        // Gọi ngay truy vấn tới Database
        goToPage(1);
    }

    if (locationSelect) locationSelect.addEventListener('change', () => runInstantFilter('desktop'));
    if (shiftSelect) shiftSelect.addEventListener('change', () => runInstantFilter('desktop'));

    if (mobileLocationSelect) mobileLocationSelect.addEventListener('change', () => runInstantFilter('mobile'));
    if (mobileShiftSelect) mobileShiftSelect.addEventListener('change', () => runInstantFilter('mobile'));

    const urlParams = new URLSearchParams(window.location.search);
    const initialPage = parseInt(urlParams.get('page'), 10) || 1;
    currentFilterCategory = urlParams.get('category') || '';
    if (urlParams.get('location')) currentFilterLocation = urlParams.get('location');
    if (urlParams.get('shift')) currentFilterShift = urlParams.get('shift');
    if (urlParams.get('sort')) currentSort = urlParams.get('sort');
    if (!urlParams.get('q')) {
        goToPage(initialPage);
    }

    // Expose JobStore cho tiện ích tìm kiếm (utils/search.js) sử dụng
    window.JobStore = {
        createJobItemHTML,
        createSkeletonHTML,
        goToPage
    };
});
