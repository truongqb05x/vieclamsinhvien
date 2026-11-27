/**
 * Loading Screen Utility - PartTime Hue
 * Chứa toàn bộ mã HTML, CSS và logic hiển thị màn hình tải trang giả lập khi vừa vào trang
 */

(function () {
    // 1. Toàn bộ mã CSS của màn hình Loading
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
        transition: opacity 0.5s cubic-bezier(0.4, 0, 0.2, 1), visibility 0.5s ease;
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
        animation: loadingFadeIn 0.5s ease-out forwards;
    }

    @keyframes loadingFadeIn {
        from {
            opacity: 0;
            transform: translateY(12px) scale(0.97);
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
        animation: loadingSpin 1.3s cubic-bezier(0.6, 0.2, 0.4, 0.8) infinite;
    }

    .loading-logo-pulse {
        position: absolute;
        inset: 0;
        border-radius: 50%;
        background: rgba(18, 86, 187, 0.08);
        animation: loadingPulse 1.8s ease-in-out infinite;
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
        animation: loadingFloat 2.2s ease-in-out infinite alternate;
    }

    @keyframes loadingFloat {
        0% { transform: translateY(0); }
        100% { transform: translateY(-4px); }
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

    // 2. Toàn bộ mã HTML của màn hình Loading (tối giản, không có text chạy qua lại)
    function createLoadingHTML() {
        return `
        <div id="app-loading-screen" role="dialog" aria-modal="true" aria-label="Đang tải trang">
            <div class="loading-content-box">
                
                <!-- Logo & Hiệu ứng sóng/vòng xoay -->
                <div class="loading-logo-wrapper">
                    <div class="loading-logo-ring"></div>
                    <div class="loading-logo-pulse"></div>
                    <div class="loading-logo-icon">
                        <svg width="48" height="42" viewBox="0 0 42 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M15 10V5.5C15 4.12 16.12 3 17.5 3H24.5C25.88 3 27 4.12 27 5.5V10" stroke="#0f52ba" stroke-width="3" stroke-linecap="round"/>
                            <rect x="1" y="9.5" width="40" height="24" rx="4.5" fill="#0f52ba"/>
                            <line x1="1" y1="21.5" x2="41" y2="21.5" stroke="#0b3e8c" stroke-width="1.2"/>
                            <circle cx="21" cy="21.5" r="3" fill="#ffffff" />
                        </svg>
                    </div>
                </div>

                <!-- Tên thương hiệu & Khẩu hiệu cố định -->
                <h1 class="loading-brand-title">PartTime Hue</h1>
                <p class="loading-brand-subtitle">Kho việc làm sinh viên Huế</p>

            </div>
        </div>
        `;
    }

    // 3. Hàm kích hoạt màn hình loading
    function initLoadingScreen(options) {
        if (typeof document === 'undefined') return;
        if (document.getElementById('app-loading-screen')) return;

        const duration = (options && options.duration) ? options.duration : 2000;

        // A. Chèn CSS vào thẻ <head>
        const styleTag = document.createElement('style');
        styleTag.id = 'loading-screen-styles';
        styleTag.textContent = loadingStyles;
        document.head.appendChild(styleTag);

        // B. Chèn HTML vào đầu thẻ <body>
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

        // C. Sau 5 giây thì ẩn mờ dần và giải phóng bộ nhớ
        setTimeout(() => {
            if (loadingScreenEl) {
                loadingScreenEl.classList.add('loading-hidden');
                setTimeout(() => {
                    loadingScreenEl.remove();
                    styleTag.remove();
                }, 550);
            }
        }, duration);
    }

    // Gắn vào window an toàn, không trùng lặp định danh
    if (typeof window !== 'undefined') {
        window.initLoadingScreen = initLoadingScreen;
    }
})();
