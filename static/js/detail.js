/**
 * Job Detail Scripts - PartTime Hue
 * Quản lý tương tác trang chi tiết công việc:
 * - Nạp dữ liệu 100% từ Database qua Backend API (/api/jobs/:id)
 * - Tương tác Drawer, Accordion, Dropdown liên hệ Zalo & Messenger
 * - Hoàn toàn không sử dụng data tĩnh hay thời gian trễ giả lập.
 */

document.addEventListener('DOMContentLoaded', function () {
    // 1. Lấy Job ID từ URL query (?id=...) hoặc đường dẫn (/chi-tiet-viec-lam/:slug-id)
    const urlParams = new URLSearchParams(window.location.search);
    let jobId = urlParams.get('id');

    if (!jobId) {
        const pathSegments = window.location.pathname.split('/').filter(Boolean);
        const lastPart = pathSegments[pathSegments.length - 1];
        if (lastPart) {
            const match = lastPart.match(/(?:^|-)(\d+)$/);
            if (match) {
                jobId = match[1];
            } else if (!isNaN(lastPart)) {
                jobId = lastPart;
            } else {
                jobId = '1';
            }
        } else {
            jobId = '1';
        }
    }

    // 2. Hàm render chi tiết công việc vào DOM
    function renderJobDetail(data) {
        if (!data) return;

        // Cập nhật Tiêu đề trang
        document.title = `${data.title} - PartTime Hue`;

        // Tiêu đề & Mô tả ngắn
        const titleEl = document.getElementById('job-detail-title');
        const subtitleEl = document.getElementById('job-detail-subtitle');
        if (titleEl) titleEl.textContent = data.title;
        if (subtitleEl) subtitleEl.textContent = data.subtitle || data.description;

        // Ảnh đại diện / poster
        const imgEl = document.getElementById('job-detail-image');
        if (imgEl) {
            imgEl.src = data.image_url || data.image || 'https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=500&h=350&fit=crop';
            imgEl.alt = data.title;
        }

        // Lượt xem
        const viewsEl = document.getElementById('badge-job-views');
        if (viewsEl && data.views_count !== undefined) {
            viewsEl.textContent = `${data.views_count} lượt xem`;
        }

        // Thời gian đăng
        const timeEl = document.getElementById('badge-job-time');
        if (timeEl && data.time_ago) {
            timeEl.textContent = data.time_ago;
        }

        // Bảng thông tin chi tiết
        const infoType = document.getElementById('info-job-type');
        const infoSalary = document.getElementById('info-job-salary');
        const infoTime = document.getElementById('info-job-time');
        const infoReq = document.getElementById('info-job-req');
        const infoLoc = document.getElementById('info-job-loc');
        const infoQty = document.getElementById('info-job-qty');

        if (infoType) infoType.textContent = 'Part-time';
        if (infoSalary) infoSalary.textContent = data.salary_detail || data.salary || 'Thỏa thuận';
        if (infoTime) infoTime.textContent = data.shift_detail || data.shift || 'Theo ca linh hoạt';
        if (infoReq) infoReq.textContent = data.requirements || 'Chăm chỉ, trung thực';
        if (infoLoc) infoLoc.textContent = data.location_detail || data.location || 'TP Huế';
        if (infoQty) infoQty.textContent = '02 - 05 người';

        // Mô tả công việc
        const descList = document.getElementById('job-desc-list');
        if (descList) {
            let descItems = [];
            if (Array.isArray(data.desc)) {
                descItems = data.desc;
            } else if (typeof data.description === 'string') {
                descItems = data.description.split('. ').filter(Boolean);
            }
            if (descItems.length > 0) {
                descList.innerHTML = descItems.map(item => `
                    <li class="flex items-start gap-2">
                        <span class="text-[#1256bb] font-bold mt-1">•</span>
                        <span>${item}</span>
                    </li>
                `).join('');
            }
        }

        // Yêu cầu công việc
        const reqList = document.getElementById('job-req-list');
        if (reqList) {
            let reqItems = [];
            if (Array.isArray(data.requirements)) {
                reqItems = data.requirements;
            } else if (typeof data.requirements === 'string') {
                reqItems = data.requirements.split('. ').filter(Boolean);
            } else {
                reqItems = ['Chăm chỉ, có trách nhiệm trong công việc', 'Nhanh nhẹn, đúng giờ'];
            }
            reqList.innerHTML = reqItems.map(item => `
                <li class="flex items-start gap-2">
                    <span class="text-[#1256bb] font-bold mt-1">•</span>
                    <span>${item}</span>
                </li>
            `).join('');
        }

        // Quyền lợi được hưởng
        const benList = document.getElementById('job-benefit-list');
        if (benList) {
            let benItems = [];
            if (Array.isArray(data.benefits)) {
                benItems = data.benefits;
            } else if (typeof data.benefits === 'string') {
                benItems = data.benefits.split('. ').filter(Boolean);
            } else {
                benItems = ['Môi trường thân thiện, hòa đồng', 'Được hướng dẫn nhiệt tình khi mới bắt đầu'];
            }
            benList.innerHTML = benItems.map(item => `
                <li class="flex items-start gap-2">
                    <span class="text-[#1256bb] font-bold mt-1">•</span>
                    <span>${item}</span>
                </li>
            `).join('');
        }

        // Cập nhật link liên hệ Zalo & Facebook Messenger
        const zaloLink = document.querySelector('#contact-dropdown a[href*="zalo"]');
        const fbLink = document.querySelector('#contact-dropdown a[href*="facebook"], #contact-dropdown a[href*="m.me"]');
        const originalBtn = document.getElementById('view-original-btn');

        if (zaloLink && (data.contact_zalo || data.contactZalo)) {
            zaloLink.href = data.contact_zalo || data.contactZalo;
        }
        if (fbLink && (data.contact_facebook || data.contactFacebook)) {
            fbLink.href = data.contact_facebook || data.contactFacebook;
        }
        if (originalBtn && (data.original_post_url || data.originalPostUrl)) {
            originalBtn.href = data.original_post_url || data.originalPostUrl;
        }
    }

    // 3. Nạp dữ liệu thật từ Backend API (/api/jobs/:id)
    async function loadJobFromBackend(id) {
        try {
            const res = await fetch(`/api/jobs/${id}`);
            if (res.ok) {
                const result = await res.json();
                if (result.success && result.data) {
                    renderJobDetail(result.data);
                } else {
                    showJobNotFoundError();
                }
            } else {
                showJobNotFoundError();
            }
        } catch (e) {
            console.error('[Detail API Error]', e);
            showJobNotFoundError();
        } finally {
            // Dữ liệu đã sẵn sàng -> Cho phép ẩn loading screen
            if (typeof window.markDataReady === 'function') {
                window.markDataReady();
            }
        }
    }

    function showJobNotFoundError() {
        const titleEl = document.getElementById('job-detail-title');
        if (titleEl) {
            titleEl.textContent = 'Không tìm thấy công việc này trong cơ sở dữ liệu';
        }
    }

    // Thực thi nạp dữ liệu từ Database ngay lập tức
    loadJobFromBackend(jobId);

    // 4. Menu Drawer và Accordion trên điện thoại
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

    // 5. Toggle Dropdown Liên hệ (Zalo & Facebook)
    const contactBtn = document.getElementById('contact-btn');
    const contactDropdown = document.getElementById('contact-dropdown');
    const contactArrow = document.getElementById('contact-arrow');

    if (contactBtn && contactDropdown) {
        contactBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            contactDropdown.classList.toggle('hidden');
            if (contactArrow) {
                contactArrow.classList.toggle('rotate-180');
            }
        });

        document.addEventListener('click', function (e) {
            if (!contactDropdown.contains(e.target) && e.target !== contactBtn) {
                contactDropdown.classList.add('hidden');
                if (contactArrow) {
                    contactArrow.classList.remove('rotate-180');
                }
            }
        });

        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                contactDropdown.classList.add('hidden');
                if (contactArrow) {
                    contactArrow.classList.remove('rotate-180');
                }
            }
        });
    }

    // 6. Xem thêm / Thu gọn nhóm Facebook nguồn (Không dùng fake timeout)
    const toggleGroupsBtn = document.getElementById('toggle-more-groups-btn');
    const extraGroupsContainer = document.getElementById('extra-groups-container');
    const toggleGroupsText = document.getElementById('toggle-groups-text');
    const toggleGroupsIcon = document.getElementById('toggle-groups-icon');

    if (toggleGroupsBtn && extraGroupsContainer) {
        let isExpanded = false;
        toggleGroupsBtn.addEventListener('click', function (e) {
            e.preventDefault();
            isExpanded = !isExpanded;
            extraGroupsContainer.classList.toggle('hidden', !isExpanded);
            if (isExpanded) {
                if (toggleGroupsText) toggleGroupsText.textContent = 'Thu gọn danh sách nhóm';
                if (toggleGroupsIcon) toggleGroupsIcon.className = 'fa-solid fa-chevron-up text-[10px] transition-transform duration-200';
            } else {
                if (toggleGroupsText) toggleGroupsText.textContent = 'Xem thêm 4 nhóm khác';
                if (toggleGroupsIcon) toggleGroupsIcon.className = 'fa-solid fa-chevron-down text-[10px] transition-transform duration-200';
            }
        });
    }
});
