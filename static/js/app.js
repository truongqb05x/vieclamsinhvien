/**
 * PartTime Hue - Application Main Script (app.js)
 * Tích hợp tiện ích loading_screen và điều phối ứng dụng
 */

(function () {
    // Khởi chạy màn hình Loading Screen
    if (typeof window !== 'undefined' && typeof window.initLoadingScreen === 'function') {
        window.initLoadingScreen({ duration: 2000 });
    }
})();
