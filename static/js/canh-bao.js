/**
 * Canh Bao (Warning List) Scripts - PartTime Hue (static/js/canh-bao.js)
 * Quản lý tương tác trang danh sách cảnh báo việc làm:
 * - Upload & preview nhiều ảnh cho modal gửi cảnh báo
 * - Xử lý gửi bài viết cảnh báo mới qua API
 * - Mobile Drawer & Accordion Dropdown
 */

// Mảng lưu trữ danh sách các file ảnh cảnh báo được chọn
let uploadedWarningFiles = [];

// Hàm preview nhiều ảnh khi người dùng chọn file
function previewWarningImages(input) {
    const files = Array.from(input.files || []);
    if (files.length === 0) return;

    uploadedWarningFiles = files;
    renderWarningPreviews();
}

// Render danh sách thumbnail xem trước
function renderWarningPreviews() {
    const grid = document.getElementById('preview-thumbs-grid');
    const ph = document.getElementById('image-upload-placeholder');
    const list = document.getElementById('image-upload-previews-list');
    const count = document.getElementById('preview-total-count');

    if (!grid || !ph || !list) return;

    if (uploadedWarningFiles.length === 0) {
        grid.innerHTML = '';
        list.classList.add('hidden');
        list.classList.remove('flex');
        ph.classList.remove('hidden');
        return;
    }

    ph.classList.add('hidden');
    list.classList.remove('hidden');
    list.classList.add('flex');
    grid.innerHTML = '';

    if (count) {
        count.innerHTML = `<i class="fa-solid fa-circle-check text-[10px]"></i> Đã chọn ${uploadedWarningFiles.length} ảnh`;
    }

    uploadedWarningFiles.forEach(function (file, index) {
        const reader = new FileReader();
        reader.onload = function (e) {
            const card = document.createElement('div');
            card.className = 'relative flex items-center gap-1.5 p-1 bg-white rounded border border-slate-200 text-[10.5px] shadow-2xs';
            card.innerHTML = `
                <img src="${e.target.result}" alt="thumb" class="w-8 h-8 rounded object-cover flex-shrink-0 border border-slate-100">
                <span class="truncate flex-1 text-[#1e293b] font-medium" title="${file.name}">${file.name}</span>
                <button type="button" onclick="removeSingleWarningImage(event, ${index})" class="text-rose-500 hover:text-rose-700 p-1 flex-shrink-0 text-xs hover:bg-rose-50 rounded" title="Xóa ảnh này">
                    <i class="fa-solid fa-xmark"></i>
                </button>
            `;
            grid.appendChild(card);
        };
        reader.readAsDataURL(file);
    });
}

// Xóa 1 ảnh cụ thể khỏi danh sách
function removeSingleWarningImage(e, index) {
    if (e) {
        e.preventDefault();
        e.stopPropagation();
    }
    uploadedWarningFiles.splice(index, 1);
    renderWarningPreviews();
}

// Xóa tất cả các ảnh đã chọn
function removeAllWarningImages(e) {
    if (e) {
        e.preventDefault();
        e.stopPropagation();
    }
    uploadedWarningFiles = [];
    const input = document.getElementById('warning-image-input');
    if (input) input.value = '';
    renderWarningPreviews();
}

// Gắn các hàm vào window để gọi từ thuộc tính onchange/onclick trong HTML
window.previewWarningImages = previewWarningImages;
window.removeSingleWarningImage = removeSingleWarningImage;
window.removeAllWarningImages = removeAllWarningImages;

document.addEventListener('DOMContentLoaded', function () {
    // 1. Accordion Dropdown toggle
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

    // 2. Mobile Drawer Open/Close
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
    }

    function closeDrawer() {
        if (!drawer || !drawerBackdrop) return;
        drawer.classList.remove('translate-x-0');
        drawer.classList.add('translate-x-full');
        drawerBackdrop.classList.remove('opacity-100', 'pointer-events-auto');
        drawerBackdrop.classList.add('opacity-0', 'pointer-events-none');
    }

    if (menuBtn) menuBtn.addEventListener('click', openDrawer);
    if (closeDrawerBtn) closeDrawerBtn.addEventListener('click', closeDrawer);
    if (drawerBackdrop) drawerBackdrop.addEventListener('click', closeDrawer);

    // 3. Xử lý gửi bài viết cảnh báo mới qua API
    const warningForm = document.getElementById('form-submit-warning');
    const btnSubmitWarning = document.getElementById('btn-submit-warning-form');

    if (warningForm) {
        warningForm.addEventListener('submit', async function (e) {
            e.preventDefault();

            const titleInput = document.getElementById('warning-input-title');
            const categoryInput = document.getElementById('warning-input-category');
            const contentInput = document.getElementById('warning-input-content');

            const title = titleInput ? titleInput.value.trim() : '';
            const category = categoryInput ? categoryInput.value : 'canh-bao-viec-lam';
            const content = contentInput ? contentInput.value.trim() : '';

            if (!title) {
                alert('Vui lòng nhập tiêu đề cảnh báo!');
                return;
            }
            if (!content) {
                alert('Vui lòng nhập nội dung chi tiết cảnh báo!');
                return;
            }

            const originalBtnHtml = btnSubmitWarning ? btnSubmitWarning.innerHTML : 'Gửi';
            if (btnSubmitWarning) {
                btnSubmitWarning.disabled = true;
                btnSubmitWarning.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i><span>Đang gửi...</span>';
            }

            try {
                // Tự động chuẩn hóa và thêm tiền tố [Cảnh báo] nếu người dùng chưa nhập
                const cleanTitle = title.replace(/^\s*\[?\s*(?:cảnh\s*báo|canh\s*bao)\s*\]?\s*[:-]?\s*/i, '').trim();
                const finalTitle = `[Cảnh báo] ${cleanTitle || title}`;

                const formData = new FormData();
                formData.append('title', finalTitle);
                formData.append('category', category);
                formData.append('content', content);

                if (uploadedWarningFiles && uploadedWarningFiles.length > 0) {
                    uploadedWarningFiles.forEach(function (file) {
                        formData.append('images', file);
                    });
                }

                const res = await fetch('/api/warnings', {
                    method: 'POST',
                    body: formData
                });

                const data = await res.json();
                if (res.ok && data.success) {
                    alert(data.message || 'Gửi bài viết cảnh báo thành công!');
                    window.location.href = data.redirect_url || '/canh-bao';
                } else {
                    alert(data.message || data.error || 'Có lỗi xảy ra khi gửi bài viết.');
                }
            } catch (err) {
                console.error('Error submitting warning:', err);
                alert('Lỗi kết nối khi gửi bài viết cảnh báo!');
            } finally {
                if (btnSubmitWarning) {
                    btnSubmitWarning.disabled = false;
                    btnSubmitWarning.innerHTML = originalBtnHtml;
                }
            }
        });
    }
});
