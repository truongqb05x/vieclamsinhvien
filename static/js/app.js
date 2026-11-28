/**
 * PartTime Hue - Application Main Script (app.js)
 * Khởi tạo ứng dụng & đồng bộ loading screen
 */

(function () {
    // Nếu trang tĩnh (như about) không có dữ liệu động, tự động đánh dấu sẵn sàng khi window load
    window.addEventListener('load', function () {
        const isDynamicPage = document.getElementById('job-list-container') || document.getElementById('job-detail-title');
        if (!isDynamicPage && typeof window.markDataReady === 'function') {
            window.markDataReady();
        }
    });
})();
