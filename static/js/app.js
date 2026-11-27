/**
 * PartTime Hue - Application Main Script (app.js)
 * Tích hợp tiện ích loading_screen và điều phối ứng dụng
 */

(function () {
    // Gọi hàm initLoadingScreen từ tiện ích loading_screen (thời gian 2 giây)
    if (typeof window !== 'undefined' && typeof window.initLoadingScreen === 'function') {
        window.initLoadingScreen({ duration: 2000 });
    }
})();
