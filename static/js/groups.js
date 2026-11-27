/**
 * Groups Page Scripts - PartTime Hue
 * Quản lý tương tác trang Hội Nhóm Facebook:
 * - Lọc nhóm theo danh mục (Tất cả, Part-time, Gia sư, F&B, Thực tập)
 * - Tìm kiếm nhóm trực tiếp thời gian thực
 * - Modal Đề xuất liên kết nhóm Facebook mới
 * - Drawer Menu di động
 */

document.addEventListener('DOMContentLoaded', function () {
    // 1. DOM Elements
    const searchInput = document.getElementById('group-search-input');
    const sortSelect = document.getElementById('group-sort-select');
    const cardsGrid = document.getElementById('group-cards-grid');
    const groupCards = document.querySelectorAll('.group-card');
    const categoryBtns = document.querySelectorAll('.category-btn');
    const noGroupsFound = document.getElementById('no-groups-found');
    const countLabel = document.getElementById('group-count-label');
    const resetFilterBtn = document.getElementById('reset-group-filter-btn');

    let currentCategory = 'all';
    let currentKeyword = '';

    // Hàm chuẩn hóa tiếng Việt không dấu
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

    // 2. Hàm lọc nhóm theo Danh mục và Từ khóa
    function filterGroups() {
        let visibleCount = 0;
        const normalizedKeyword = removeVietnameseTones(currentKeyword);

        groupCards.forEach(card => {
            const cardCategory = card.getAttribute('data-cat') || '';
            const cardName = card.getAttribute('data-name') || '';
            const cardText = card.textContent.toLowerCase();
            const normalizedText = removeVietnameseTones(cardText);

            const matchCategory = (currentCategory === 'all' || cardCategory === currentCategory);
            const matchKeyword = !normalizedKeyword || normalizedText.includes(normalizedKeyword) || removeVietnameseTones(cardName).includes(normalizedKeyword);

            if (matchCategory && matchKeyword) {
                card.classList.remove('hidden');
                visibleCount++;
            } else {
                card.classList.add('hidden');
            }
        });

        // Cập nhật số lượng hiển thị
        if (countLabel) {
            countLabel.innerHTML = `Hiển thị <strong class="text-[#1256bb]">${visibleCount}</strong> hội nhóm`;
        }

        // Hiển thị hoặc ẩn empty state
        if (noGroupsFound) {
            if (visibleCount === 0) {
                noGroupsFound.classList.remove('hidden');
            } else {
                noGroupsFound.classList.add('hidden');
            }
        }
    }

    // 3. Xử lý click đổi danh mục (Category Filter)
    categoryBtns.forEach(btn => {
        btn.addEventListener('click', function () {
            const cat = this.getAttribute('data-cat');
            currentCategory = cat;

            categoryBtns.forEach(b => {
                b.className = 'category-btn w-full flex items-center justify-between px-3 py-2 rounded-md text-[13px] font-medium text-[#475569] hover:bg-[#f1f6fd] hover:text-[#1256bb] transition';
                const badge = b.querySelector('.badge-count');
                if (badge) {
                    badge.className = 'badge-count';
                }
            });

            this.className = 'category-btn active-category w-full flex items-center justify-between px-3 py-2 rounded-md text-[13px] font-semibold bg-[#eaf2fc] text-[#1256bb] transition';
            const activeBadge = this.querySelector('.badge-count');
            if (activeBadge) {
                activeBadge.className = 'badge-count bg-[#1256bb] text-white';
            }

            filterGroups();
        });
    });

    // 4. Xử lý gõ tìm kiếm nhóm trực tiếp
    if (searchInput) {
        searchInput.addEventListener('input', function () {
            currentKeyword = this.value.trim();
            filterGroups();
        });
    }

    // 5. Nút Reset bộ lọc khi không tìm thấy
    if (resetFilterBtn) {
        resetFilterBtn.addEventListener('click', function () {
            currentCategory = 'all';
            currentKeyword = '';
            if (searchInput) searchInput.value = '';

            const allBtn = document.querySelector('.category-btn[data-cat="all"]');
            if (allBtn) allBtn.click();
            filterGroups();
        });
    }

    // 6. Xử lý Modal Đề xuất liên kết nhóm
    const openModalBtn = document.getElementById('open-suggest-modal-btn');
    const suggestModal = document.getElementById('suggest-modal');
    const modalBackdrop = document.getElementById('suggest-modal-backdrop');
    const closeModalBtn = document.getElementById('close-suggest-modal-btn');
    const suggestForm = document.getElementById('suggest-group-form');

    function openModal() {
        if (!suggestModal || !modalBackdrop) return;
        suggestModal.classList.remove('hidden');
        modalBackdrop.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }

    function closeModal() {
        if (!suggestModal || !modalBackdrop) return;
        suggestModal.classList.add('hidden');
        modalBackdrop.classList.add('hidden');
        document.body.style.overflow = '';
    }

    if (openModalBtn) openModalBtn.addEventListener('click', openModal);
    if (closeModalBtn) closeModalBtn.addEventListener('click', closeModal);
    if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);

    if (suggestForm) {
        suggestForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const submitBtn = this.querySelector('button[type="submit"]');
            if (submitBtn) {
                submitBtn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> Đang gửi...';
                submitBtn.disabled = true;
            }

            setTimeout(() => {
                closeModal();
                showToast("🎉 Đã gửi thông tin đề xuất nhóm thành công! Ban quản trị PartTime Hue sẽ thẩm định và liên hệ sớm.");
                if (submitBtn) {
                    submitBtn.innerHTML = '<i class="fa-solid fa-paper-plane text-xs"></i><span>Gửi thông tin nhóm</span>';
                    submitBtn.disabled = false;
                }
                suggestForm.reset();
            }, 800);
        });
    }

    // 7. Hàm Toast hiển thị thông báo ngắn
    function showToast(message) {
        let toast = document.getElementById('app-toast');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'app-toast';
            toast.className = 'fixed bottom-5 right-5 z-[99999] bg-[#1e293b] text-white text-[13px] font-medium px-4 py-2.5 rounded-lg shadow-xl transition-all duration-300 transform translate-y-6 opacity-0 flex items-center gap-2 max-w-md';
            document.body.appendChild(toast);
        }
        toast.innerHTML = message;
        toast.classList.remove('translate-y-6', 'opacity-0');
        toast.classList.add('translate-y-0', 'opacity-100');

        setTimeout(() => {
            toast.classList.remove('translate-y-0', 'opacity-100');
            toast.classList.add('translate-y-6', 'opacity-0');
        }, 3200);
    }

    // 8. Drawer Menu di động
    const menuBtn = document.getElementById('menu-btn');
    const closeDrawerBtn = document.getElementById('close-drawer-btn');
    const drawer = document.getElementById('mobile-drawer');
    const drawerBackdrop = document.getElementById('drawer-backdrop');

    function openDrawer() {
        if (!drawer || !drawerBackdrop) return;
        drawer.classList.remove('translate-x-full');
        drawer.classList.add('translate-x-0');
        drawerBackdrop.classList.remove('opacity-0', 'pointer-events-none');
        drawerBackdrop.classList.add('opacity-100', 'pointer-events-auto');
        document.body.style.overflow = 'hidden';
    }

    function closeDrawer() {
        if (!drawer || !drawerBackdrop) return;
        drawer.classList.remove('translate-x-0');
        drawer.classList.add('translate-x-full');
        drawerBackdrop.classList.remove('opacity-100', 'pointer-events-auto');
        drawerBackdrop.classList.add('opacity-0', 'pointer-events-none');
        document.body.style.overflow = '';
    }

    if (menuBtn) menuBtn.addEventListener('click', openDrawer);
    if (closeDrawerBtn) closeDrawerBtn.addEventListener('click', closeDrawer);
    if (drawerBackdrop) drawerBackdrop.addEventListener('click', closeDrawer);
});
