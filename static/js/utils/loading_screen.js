/**
 * Loading Screen Utility - PartTime Hue
 * Hiển thị màn hình tải trang khi vừa truy cập.
 * Logic: Chờ đến khi MỌI THỨ về file (window load) VÀ dữ liệu (API data) sẵn sàng thì mới ẩn.
 * Hoàn toàn loại bỏ giả lập thời gian trễ tĩnh.
 */

(function () {
    const loadingStyles = `
    #app-loading-screen {
        position: fixed;
        top: 0;
        left: 0;
        width: 100vw;
        height: 100vh;
        background: radial-gradient(circle at 50% 40%, #ffffff 0%, #f0f6ff 60%, #e2eeff 100%);
        z-index: 999999;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        font-family: 'Be Vietnam Pro', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        transition: opacity 0.4s cubic-bezier(0.4, 0, 0.2, 1), visibility 0.4s ease;
        user-select: none;
        -webkit-user-select: none;
    }

    #app-loading-screen.loading-hidden {
        opacity: 0;
        visibility: hidden;
        pointer-events: none;
    }

    .loading-content-box {
        display: flex;
        flex-direction: column;
        align-items: center;
        text-align: center;
        padding: 24px;
        max-width: 420px;
        width: 90%;
        animation: loadingFadeIn 0.3s ease-out forwards;
    }

    @keyframes loadingFadeIn {
        from {
            opacity: 0;
            transform: translateY(8px) scale(0.98);
        }
        to {
            opacity: 1;
            transform: translateY(0) scale(1);
        }
    }

    .loading-logo-wrapper {
        position: relative;
        width: 82px;
        height: 82px;
        margin-bottom: 20px;
        display: flex;
        align-items: center;
        justify-content: center;
    }

    .loading-logo-ring {
        position: absolute;
        inset: -8px;
        border-radius: 50%;
        border: 2.5px solid transparent;
        border-top-color: #1256bb;
        border-right-color: #38bdf8;
        animation: loadingSpin 1s cubic-bezier(0.6, 0.2, 0.4, 0.8) infinite;
    }

    .loading-logo-pulse {
        position: absolute;
        inset: 0;
        border-radius: 50%;
        background: rgba(18, 86, 187, 0.08);
        animation: loadingPulse 1.5s ease-in-out infinite;
    }

    @keyframes loadingSpin {
        from { transform: rotate(0deg); }
        to { transform: rotate(360deg); }
    }

    @keyframes loadingPulse {
        0%, 100% { transform: scale(1); opacity: 0.6; }
        50% { transform: scale(1.22); opacity: 0.15; }
    }

    .loading-logo-icon {
        position: relative;
        z-index: 2;
        filter: drop-shadow(0 6px 16px rgba(15, 82, 186, 0.28));
    }

    .loading-brand-title {
        font-size: 24px;
        font-weight: 800;
        color: #0f52ba;
        letter-spacing: -0.5px;
        margin: 0;
        line-height: 1.2;
    }

    .loading-brand-subtitle {
        font-size: 13px;
        color: #64748b;
        margin-top: 6px;
        font-weight: 500;
        letter-spacing: 0.2px;
    }
    `;

    function createLoadingHTML() {
        return `
        <div id="app-loading-screen" role="dialog" aria-modal="true" aria-label="Đang tải trang">
            <div class="loading-content-box">
                <div class="loading-logo-wrapper">
                    <div class="loading-logo-ring"></div>
                    <div class="loading-logo-pulse"></div>
                    <div class="loading-logo-icon">
                        <img src="../static/image/logo.png" alt="PartTime Hue Logo" class="w-12 h-12 object-contain drop-shadow-md">
                    </div>
                </div>
                <h1 class="loading-brand-title">PartTime Hue</h1>
                <p class="loading-brand-subtitle">Kho việc làm sinh viên Huế</p>
            </div>
        </div>
        `;
    }

    let isPageLoaded = (document.readyState === 'complete');
    let isDataReady = false;
    let isHidden = false;

    function checkAndHide() {
        if (isPageLoaded && isDataReady && !isHidden) {
            isHidden = true;
            const el = document.getElementById('app-loading-screen');
            if (el) {
                el.classList.add('loading-hidden');
                setTimeout(() => {
                    el.remove();
                    const style = document.getElementById('loading-screen-styles');
                    if (style) style.remove();
                }, 400);
            }
        }
    }

    // 1. Khi toàn bộ file, tài nguyên hình ảnh, css, scripts tải xong
    if (document.readyState === 'complete') {
        isPageLoaded = true;
    } else {
        window.addEventListener('load', function () {
            isPageLoaded = true;
            checkAndHide();
        });
    }

    // 2. Hàm kích hoạt màn hình loading
    function initLoadingScreen() {
        if (typeof document === 'undefined') return;
        if (document.getElementById('app-loading-screen')) return;

        // Chèn CSS
        const styleTag = document.createElement('style');
        styleTag.id = 'loading-screen-styles';
        styleTag.textContent = loadingStyles;
        document.head.appendChild(styleTag);

        // Chèn HTML
        const divWrapper = document.createElement('div');
        divWrapper.innerHTML = createLoadingHTML();
        const loadingScreenEl = divWrapper.firstElementChild;
        
        if (document.body) {
            document.body.prepend(loadingScreenEl);
        } else {
            document.addEventListener('DOMContentLoaded', () => {
                document.body.prepend(loadingScreenEl);
            });
        }

        // Fallback an toàn (phòng trường hợp mất mạng hoặc lỗi không gọi được API thì vẫn hiển thị nội dung)
        setTimeout(() => {
            if (!isHidden) {
                isPageLoaded = true;
                isDataReady = true;
                checkAndHide();
            }
        }, 5000);
    }

    // 3. Hàm gọi khi dữ liệu từ database đã tải xong
    function markDataReady() {
        isDataReady = true;
        checkAndHide();
    }

    function hideLoadingScreen() {
        isPageLoaded = true;
        isDataReady = true;
        checkAndHide();
    }

    // Gắn vào window
    window.initLoadingScreen = initLoadingScreen;
    window.markDataReady = markDataReady;
    window.hideLoadingScreen = hideLoadingScreen;

    // Tự động khởi chạy ngay khi script được nạp
    initLoadingScreen();
})();
