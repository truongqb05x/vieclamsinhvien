/**
 * PartTime Hue - Image Modal Utility (image_modal.js)
 * Tiện ích phóng to ảnh (Lightbox) dạng modal khi nhấn vào ảnh
 */

(function () {
    // Tự động gắn CSS con trỏ chuột dạng bàn tay (cursor: pointer) khi hover vào ảnh
    const style = document.createElement('style');
    style.textContent = `
        .zoomable-img, [data-zoomable] {
            cursor: pointer !important;
        }
    `;
    document.head.appendChild(style);

    function initImageModal() {
        let modal = document.getElementById('image-modal');
        let modalImg = document.getElementById('image-modal-img');
        let modalCaption = document.getElementById('image-modal-caption');
        let modalClose = document.getElementById('image-modal-close');
        let modalBox = document.getElementById('image-modal-box');

        // Nếu modal chưa có trong DOM, tự động tạo mới
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'image-modal';
            modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/80 backdrop-blur-sm opacity-0 pointer-events-none transition-opacity duration-300';
            modal.innerHTML = `
                <button id="image-modal-close" type="button" aria-label="Đóng" class="absolute top-4 right-4 sm:top-6 sm:right-6 w-10 h-10 rounded-full bg-white/10 hover:bg-white/25 active:scale-95 text-white text-lg flex items-center justify-center transition cursor-pointer z-10 shadow-lg">
                    <i class="fa-solid fa-xmark"></i>
                </button>
                <div id="image-modal-box" class="relative max-w-4xl max-h-[90vh] flex flex-col items-center justify-center p-1">
                    <img id="image-modal-img" src="" alt="" class="max-w-full max-h-[82vh] object-contain rounded-xl shadow-2xl transition-transform duration-300 scale-95 select-none ring-1 ring-white/15 cursor-default">
                    <div id="image-modal-caption" class="mt-3 text-center text-white/95 text-[12.5px] sm:text-[13.5px] font-medium px-4 py-1.5 rounded-full bg-black/50 backdrop-blur-md max-w-[90vw] truncate"></div>
                </div>
            `;
            document.body.appendChild(modal);

            modalImg = document.getElementById('image-modal-img');
            modalCaption = document.getElementById('image-modal-caption');
            modalClose = document.getElementById('image-modal-close');
            modalBox = document.getElementById('image-modal-box');
        }

        // Hàm mở modal phóng to ảnh
        window.openImageModal = function (src, alt) {
            if (!src || !modalImg) return;

            modalImg.src = src;
            modalImg.alt = alt || 'Ảnh phóng to';

            if (modalCaption) {
                if (alt && alt.trim() !== '') {
                    modalCaption.textContent = alt;
                    modalCaption.classList.remove('hidden');
                } else {
                    modalCaption.classList.add('hidden');
                }
            }

            modal.classList.remove('opacity-0', 'pointer-events-none');
            modal.classList.add('opacity-100', 'pointer-events-auto');

            setTimeout(function () {
                if (modalImg) {
                    modalImg.classList.remove('scale-95');
                    modalImg.classList.add('scale-100');
                }
            }, 10);

            // Khóa cuộn trang nền
            document.body.style.overflow = 'hidden';
        };

        // Hàm đóng modal
        window.closeImageModal = function () {
            if (!modal) return;

            if (modalImg) {
                modalImg.classList.remove('scale-100');
                modalImg.classList.add('scale-95');
            }

            modal.classList.remove('opacity-100', 'pointer-events-auto');
            modal.classList.add('opacity-0', 'pointer-events-none');

            document.body.style.overflow = '';

            setTimeout(function () {
                if (modalImg) modalImg.src = '';
            }, 300);
        };

        // Sự kiện click nút đóng
        if (modalClose) {
            modalClose.addEventListener('click', function (e) {
                e.stopPropagation();
                window.closeImageModal();
            });
        }

        // Bấm ra ngoài ảnh để đóng
        modal.addEventListener('click', function (e) {
            if (modalBox && !modalBox.contains(e.target)) {
                window.closeImageModal();
            }
        });

        // Nhấn phím Escape để đóng
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                window.closeImageModal();
            }
        });

        // Bắt sự kiện click tự động cho các ảnh có class .zoomable-img hoặc [data-zoomable]
        document.addEventListener('click', function (e) {
            const target = e.target.closest('.zoomable-img, [data-zoomable]');
            if (target) {
                e.preventDefault();
                const src = target.dataset.fullSrc || target.getAttribute('src');
                const alt = target.getAttribute('alt') || target.getAttribute('title') || '';
                window.openImageModal(src, alt);
            }
        });
    }

    window.initImageModal = initImageModal;

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initImageModal);
    } else {
        initImageModal();
    }
})();
