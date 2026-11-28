/**
 * Canh Bao Detail Scripts - PartTime Hue (static/js/canh-bao-detail.js)
 * Quản lý tương tác trang chi tiết bài viết cảnh báo:
 * - Gửi bình luận qua API và cập nhật số lượng bình luận
 * - Sao chép liên kết chia sẻ
 * - Upload & preview nhiều ảnh cho modal gửi cảnh báo
 * - Xử lý gửi bài viết cảnh báo mới qua API
 * - Mobile Drawer Open/Close
 */

// Mảng lưu trữ danh sách các file ảnh cảnh báo được chọn trong modal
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
    // 1. Nút Chia sẻ (Copy liên kết)
    function shareCurrentPost() {
        if (navigator.clipboard) {
            navigator.clipboard.writeText(window.location.href);
            alert('Đã sao chép liên kết bài viết cảnh báo vào khay nhớ tạm!');
        } else {
            alert('Liên kết: ' + window.location.href);
        }
    }

    const shareTop = document.getElementById('btn-share-post');
    const shareBottom = document.getElementById('btn-share-post-bottom');
    if (shareTop) shareTop.addEventListener('click', shareCurrentPost);
    if (shareBottom) shareBottom.addEventListener('click', shareCurrentPost);

    // 2. Gửi bình luận qua API
    const commentForm = document.getElementById('comment-form');
    const commentInput = document.getElementById('comment-input');
    const commentsContainer = document.getElementById('comments-container');
    const totalCommentsText = document.getElementById('total-comments-text');

    if (commentForm && commentInput) {
        commentForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const content = commentInput.value.trim();
            if (!content) return;

            // Lấy ID từ data-attribute của form hoặc thẻ cha
            const warningId = commentForm.dataset.warningId || (window.warningPostData && window.warningPostData.id);
            if (!warningId) {
                console.error('Không tìm thấy warningId để gửi bình luận');
                return;
            }

            fetch(`/api/warnings/${warningId}/comments`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    author_name: 'Người dùng ẩn danh',
                    content: content
                })
            })
            .then(res => res.json())
            .then(res => {
                if (res.success) {
                    const noText = document.getElementById('no-comment-text');
                    if (noText) noText.remove();

                    // Render bình luận mới ngay lập tức
                    const newCommentEl = document.createElement('div');
                    newCommentEl.className = 'pt-3.5 first:pt-0 flex items-start gap-3';
                    newCommentEl.innerHTML = `
                        <img src="../static/image/default-avatar.svg" alt="Avatar" class="w-8 h-8 rounded-full object-cover flex-shrink-0 border border-slate-200 shadow-2xs">
                        <div class="space-y-1 text-xs min-w-0 flex-1">
                            <div class="bg-[#f8fafc] border border-slate-100 rounded-xl p-3 inline-block max-w-full">
                                <div class="font-bold text-[#1e293b]">Người dùng ẩn danh</div>
                                <div class="text-[#334155] mt-1 leading-relaxed">${content.replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>
                            </div>
                            <div class="flex items-center gap-3 text-[11px] text-[#94a3b8] px-1 font-medium">
                                <span>Vừa xong</span>
                            </div>
                        </div>
                    `;
                    commentsContainer.prepend(newCommentEl);
                    commentInput.value = '';

                    if (totalCommentsText) {
                        let total = parseInt(totalCommentsText.textContent) || 0;
                        totalCommentsText.textContent = total + 1;
                    }
                }
            })
            .catch(err => console.error(err));
        });
    }

    // 3. Xử lý gửi bài viết cảnh báo mới qua API từ modal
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

    // 4. Mobile Drawer Open/Close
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
});
