/**
 * PartTime Hue - Image Modal Utility (image_modal.js)
 * Tiện ích phóng to ảnh (Lightbox) dạng modal khi nhấn vào ảnh
 * Hỗ trợ hiển thị ảnh đơn lẻ và duyệt Album nhiều ảnh (Gallery: Next, Prev, Counter, Arrow keys)
 */

(function () {
    // Tự động gắn CSS con trỏ chuột dạng bàn tay (cursor: pointer) khi hover vào ảnh
    const style = document.createElement('style');
    style.textContent = `
        .zoomable-img, [data-zoomable], [data-gallery-trigger] {
            cursor: pointer !important;
        }
    `;
    document.head.appendChild(style);

    let currentGallery = [];
    let currentIndex = 0;

    function initImageModal() {
        let modal = document.getElementById('image-modal');
        let modalImg = document.getElementById('image-modal-img');
        let modalCaption = document.getElementById('image-modal-caption');
        let modalClose = document.getElementById('image-modal-close');
        let modalPrev = document.getElementById('image-modal-prev');
        let modalNext = document.getElementById('image-modal-next');
        let modalCounter = document.getElementById('image-modal-counter');
        let modalBox = document.getElementById('image-modal-box');

        // Nếu modal chưa có trong DOM, tự động tạo mới
        if (!modal) {
            modal = document.createElement('div');
            modal.id = 'image-modal';
            modal.className = 'fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-sm opacity-0 pointer-events-none transition-opacity duration-300 select-none';
            modal.innerHTML = `
                <!-- Nút đóng -->
                <button id="image-modal-close" type="button" aria-label="Đóng" class="absolute top-4 right-4 sm:top-6 sm:right-6 w-10 h-10 rounded-full bg-white/10 hover:bg-white/25 active:scale-95 text-white text-lg flex items-center justify-center transition cursor-pointer z-30 shadow-lg">
                    <i class="fa-solid fa-xmark"></i>
                </button>

                <!-- Nút Prev (<) -->
                <button id="image-modal-prev" type="button" aria-label="Ảnh trước" class="hidden absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/60 hover:bg-black/85 active:scale-95 text-white text-lg sm:text-xl flex items-center justify-center transition cursor-pointer z-30 shadow-xl border border-white/20">
                    <i class="fa-solid fa-chevron-left"></i>
                </button>

                <!-- Nút Next (>) -->
                <button id="image-modal-next" type="button" aria-label="Ảnh tiếp theo" class="hidden absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 w-11 h-11 rounded-full bg-black/60 hover:bg-black/85 active:scale-95 text-white text-lg sm:text-xl flex items-center justify-center transition cursor-pointer z-30 shadow-xl border border-white/20">
                    <i class="fa-solid fa-chevron-right"></i>
                </button>

                <!-- Khung hiển thị ảnh & thông tin -->
                <div id="image-modal-box" class="relative max-w-4xl max-h-[90vh] flex flex-col items-center justify-center p-1 z-20">
                    <img id="image-modal-img" src="" alt="" class="max-w-full max-h-[80vh] object-contain rounded-xl shadow-2xl transition-transform duration-300 scale-95 select-none ring-1 ring-white/15 cursor-default">
                    <div class="mt-3 flex items-center justify-center gap-2 max-w-[90vw] flex-wrap">
                        <span id="image-modal-counter" class="hidden text-white/95 text-xs font-bold px-3 py-1 rounded-full bg-black/60 backdrop-blur-md border border-white/15 shadow-xs"></span>
                        <div id="image-modal-caption" class="text-center text-white/95 text-[12.5px] sm:text-[13.5px] font-medium px-4 py-1.5 rounded-full bg-black/50 backdrop-blur-md truncate max-w-[75vw]"></div>
                    </div>
                </div>
            `;
            document.body.appendChild(modal);

            modalImg = document.getElementById('image-modal-img');
            modalCaption = document.getElementById('image-modal-caption');
            modalClose = document.getElementById('image-modal-close');
            modalPrev = document.getElementById('image-modal-prev');
            modalNext = document.getElementById('image-modal-next');
            modalCounter = document.getElementById('image-modal-counter');
            modalBox = document.getElementById('image-modal-box');
        }

        function updateModalDisplay() {
            if (!currentGallery || currentGallery.length === 0) return;

            const item = currentGallery[currentIndex];
            if (!item) return;

            if (modalImg) {
                modalImg.src = item.src;
                modalImg.alt = item.alt || 'Ảnh phóng to';
            }

            if (modalCaption) {
                if (item.alt && item.alt.trim() !== '') {
                    modalCaption.textContent = item.alt;
                    modalCaption.classList.remove('hidden');
                } else {
                    modalCaption.classList.add('hidden');
                }
            }

            if (modalCounter) {
                if (currentGallery.length > 1) {
                    modalCounter.textContent = `${currentIndex + 1} / ${currentGallery.length}`;
                    modalCounter.classList.remove('hidden');
                } else {
                    modalCounter.classList.add('hidden');
                }
            }

            if (modalPrev && modalNext) {
                if (currentGallery.length > 1) {
                    modalPrev.classList.remove('hidden');
                    modalNext.classList.remove('hidden');
                } else {
                    modalPrev.classList.add('hidden');
                    modalNext.classList.add('hidden');
                }
            }
        }

        // Mở xem album gallery nhiều ảnh
        window.openGalleryModal = function (images, startIndex) {
            if (!images || !Array.isArray(images) || images.length === 0) return;

            currentGallery = images;
            currentIndex = typeof startIndex === 'number' && startIndex >= 0 && startIndex < images.length ? startIndex : 0;

            updateModalDisplay();

            modal.classList.remove('opacity-0', 'pointer-events-none');
            modal.classList.add('opacity-100', 'pointer-events-auto');

            setTimeout(function () {
                if (modalImg) {
                    modalImg.classList.remove('scale-95');
                    modalImg.classList.add('scale-100');
                }
            }, 10);

            document.body.style.overflow = 'hidden';
        };

        // Chuyển sang ảnh kế tiếp
        window.nextGalleryImage = function () {
            if (!currentGallery || currentGallery.length <= 1) return;
            currentIndex = (currentIndex + 1) % currentGallery.length;
            updateModalDisplay();
        };

        // Quay lại ảnh trước
        window.prevGalleryImage = function () {
            if (!currentGallery || currentGallery.length <= 1) return;
            currentIndex = (currentIndex - 1 + currentGallery.length) % currentGallery.length;
            updateModalDisplay();
        };

        // Hàm mở modal ảnh đơn lẻ (Tương thích ngược)
        window.openImageModal = function (src, alt) {
            if (!src) return;
            window.openGalleryModal([{ src: src, alt: alt || '' }], 0);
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
                currentGallery = [];
                currentIndex = 0;
            }, 300);
        };

        // Nút Prev & Next
        if (modalPrev) {
            modalPrev.addEventListener('click', function (e) {
                e.stopPropagation();
                window.prevGalleryImage();
            });
        }

        if (modalNext) {
            modalNext.addEventListener('click', function (e) {
                e.stopPropagation();
                window.nextGalleryImage();
            });
        }

        // Nút đóng
        if (modalClose) {
            modalClose.addEventListener('click', function (e) {
                e.stopPropagation();
                window.closeImageModal();
            });
        }

        // Bấm ra ngoài ảnh để đóng
        modal.addEventListener('click', function (e) {
            if (modalBox && !modalBox.contains(e.target) && !e.target.closest('#image-modal-prev') && !e.target.closest('#image-modal-next')) {
                window.closeImageModal();
            }
        });

        // Phím tắt bàn phím
        document.addEventListener('keydown', function (e) {
            if (modal.classList.contains('pointer-events-none')) return;

            if (e.key === 'Escape') {
                window.closeImageModal();
            } else if (e.key === 'ArrowRight') {
                window.nextGalleryImage();
            } else if (e.key === 'ArrowLeft') {
                window.prevGalleryImage();
            }
        });

        // Tự động bắt sự kiện click cho các ảnh trong Gallery Container hoặc ảnh đơn lẻ
        document.addEventListener('click', function (e) {
            const trigger = e.target.closest('.zoomable-img, [data-zoomable], [data-gallery-trigger]');
            if (trigger) {
                e.preventDefault();

                // Kiểm tra xem phần tử này có nằm trong data-gallery-container không
                const container = trigger.closest('[data-gallery-container]');
                if (container) {
                    const items = Array.from(container.querySelectorAll('[data-gallery-item]'));
                    const imageList = items.map(function (item) {
                        return {
                            src: item.dataset.fullSrc || item.getAttribute('src') || item.dataset.src || '',
                            alt: item.getAttribute('alt') || item.getAttribute('title') || ''
                        };
                    }).filter(function (img) {
                        return !!img.src;
                    });

                    let targetIndex = parseInt(trigger.dataset.galleryIndex, 10);
                    if (isNaN(targetIndex)) {
                        const curSrc = trigger.dataset.fullSrc || trigger.getAttribute('src') || trigger.dataset.src;
                        targetIndex = imageList.findIndex(function (img) {
                            return img.src === curSrc;
                        });
                    }
                    if (targetIndex < 0) targetIndex = 0;

                    if (imageList.length > 0) {
                        window.openGalleryModal(imageList, targetIndex);
                        return;
                    }
                }

                // Nếu là ảnh đơn lẻ thông thường
                const src = trigger.dataset.fullSrc || trigger.getAttribute('src');
                const alt = trigger.getAttribute('alt') || trigger.getAttribute('title') || '';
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
