/**
 * Job Detail Scripts - PartTime Hue
 * Quản lý tương tác trang chi tiết công việc:
 * - Load dữ liệu việc làm theo param ID
 * - Xử lý nút Ứng tuyển ngay (Modal popup)
 * - Xử lý Lưu tin (Bookmark toggle)
 * - Tương tác Drawer và Accordion
 */

document.addEventListener('DOMContentLoaded', function () {
    // 1. Dữ liệu công việc mẫu cho trang chi tiết
    const jobDatabase = {
        1: {
            title: "Tuyển cộng tác viên bán hàng online",
            subtitle: "Sản phẩm thời trang, yêu cầu chăm chỉ, có điện thoại. Làm tại nhà được...",
            image: "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=500&h=350&fit=crop",
            type: "Part-time",
            location: "Làm tại nhà",
            salary: "120k/ngày",
            salaryDetail: "120.000đ/ngày",
            timePost: "Đăng hôm nay",
            workTime: "Thứ 7, CN (28-30/11) hoặc linh hoạt",
            requirement: "Có điện thoại thông minh, chăm chỉ, thật thà",
            quantity: "5 người",
            group: "Việc Làm Sinh Viên Huế",
            desc: [
                "Công việc đơn giản, phù hợp cho sinh viên và người muốn kiếm thêm thu nhập tại nhà.",
                "Giới thiệu, đăng bán các sản phẩm thời trang phụ kiện trên nền tảng mạng xã hội.",
                "Chăm sóc khách hàng, tư vấn sản phẩm và giải đáp thắc mắc cơ bản khi khách nhắn tin.",
                "Thực hiện theo hướng dẫn và quy trình có sẵn của quản lý cửa hàng."
            ],
            requirements: [
                "Có điện thoại thông minh hoặc máy tính có kết nối internet ổn định.",
                "Chăm chỉ, nhanh nhẹn, có tinh thần trách nhiệm trong công việc.",
                "Ưu tiên sinh viên các trường ĐH tại Huế, người mới bắt đầu sẽ được đào tạo nhiệt tình."
            ],
            benefits: [
                "Thu nhập trả theo ngày hoặc chốt tuần linh hoạt.",
                "Không áp lực doanh số, tự do sắp xếp giờ giấc học tập.",
                "Thưởng hoa hồng theo số đơn bán được."
            ]
        },
        2: {
            title: "Cần 3 bạn hỗ trợ sự kiện cuối tuần",
            subtitle: "Thời gian: Thứ 7, CN (28-30/11). Công việc: phát tờ rơi, hướng dẫn khách...",
            image: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=500&h=350&fit=crop",
            type: "Part-time",
            location: "Trung tâm TP Huế",
            salary: "120k/ngày",
            salaryDetail: "120.000đ/ngày",
            timePost: "2 giờ trước",
            workTime: "Thứ 7, Chủ Nhật (Ca sáng hoặc chiều)",
            requirement: "Nhanh nhẹn, ngoại hình ưa nhìn",
            quantity: "3 người",
            group: "Part-time Huế",
            desc: [
                "Đón tiếp khách mời tham gia sự kiện triển lãm văn hóa tại đường Lê Lợi.",
                "Phát tờ rơi giới thiệu chương trình và quà tặng cho khách tham quan.",
                "Hỗ trợ ban tổ chức điều phối khu vực bàn trà và chụp ảnh lưu niệm."
            ],
            requirements: [
                "Sinh viên năng động, giao tiếp tự tin, đúng giờ.",
                "Trang phục gọn gàng, lịch sự theo quy định sự kiện.",
                "Có mặt trước giờ bắt đầu sự kiện 30 phút."
            ],
            benefits: [
                "Thù lao nhận ngay sau khi kết thúc buổi làm việc.",
                "Được bao cơm trưa và nước uống miễn phí.",
                "Cấp chứng nhận tham gia hỗ trợ sự kiện lớn."
            ]
        },
        3: {
            title: "Tuyển gia sư Toán lớp 9 ôn thi vào 10",
            subtitle: "Dạy tại nhà khu vực TP Huế. Ưu tiên sinh viên năm 3,4 có kinh nghiệm...",
            image: "https://images.unsplash.com/photo-1509062522246-3755977927d7?w=500&h=350&fit=crop",
            type: "Gia sư",
            location: "Khu vực Vỹ Dạ - TP Huế",
            salary: "200k/buổi",
            salaryDetail: "200.000đ/buổi (2 tiếng)",
            timePost: "3 giờ trước",
            workTime: "3 buổi/tuần (Tối 2, 4, 6)",
            requirement: "Sinh viên ĐH Sư Phạm hoặc Khoa Học ngành Toán",
            quantity: "1 người",
            group: "Gia Sư Huế",
            desc: [
                "Dạy kèm môn Toán cho học sinh lớp 9 chuẩn bị thi tuyển sinh vào lớp 10.",
                "Củng cố kiến thức hình học và đại số cơ bản, luyện giải đề thi các năm trước.",
                "Theo dõi và báo cáo định kỳ tình hình học tập với phụ huynh."
            ],
            requirements: [
                "Sinh viên năm 2 trở lên, học lực giỏi môn Toán.",
                "Có phương pháp truyền đạt dễ hiểu, kiên nhẫn, tận tâm.",
                "Có kinh nghiệm dạy gia sư lớp 9 là một lợi thế."
            ],
            benefits: [
                "Mức học phí hấp dẫn: 200.000đ/buổi 2 tiếng.",
                "Gia đình thân thiện, hỗ trợ trà nước đầy đủ.",
                "Thanh toán học phí vào ngày cuối mỗi tháng."
            ]
        },
        4: {
            title: "Nhân viên bán hàng tại shop quần áo",
            subtitle: "Làm việc theo ca, có thể linh hoạt thời gian. Môi trường thân thiện, ưu tiên sinh viên...",
            image: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=500&h=350&fit=crop",
            type: "Bán hàng - CSKH",
            location: "Đường Hùng Vương, TP Huế",
            salary: "18k/giờ",
            salaryDetail: "18.000đ - 22.000đ/giờ",
            timePost: "5 giờ trước",
            workTime: "Ca sáng (8h-12h), ca chiều (13h-17h), ca tối (17h-21h30)",
            requirement: "Thật thà, hoạt bát, có gu thẩm mỹ thời trang",
            quantity: "3 người",
            group: "Tuyển Dụng Sinh Viên Huế",
            desc: [
                "Tư vấn mẫu mã quần áo thời trang cho khách hàng ghé shop.",
                "Sắp xếp sản phẩm lên kệ ngăn nắp, kiểm kê size hàng hóa cuối ca.",
                "Giữ gìn không gian cửa hàng luôn sạch sẽ, gọn gàng."
            ],
            requirements: [
                "Ngoại hình ưa nhìn, giao tiếp vui vẻ, niềm nở.",
                "Có trách nhiệm và đúng giờ trong mỗi ca làm việc.",
                "Ưu tiên ứng viên có kinh nghiệm bán đồ thời trang."
            ],
            benefits: [
                "Mức lương 18.000đ - 22.000đ/giờ + thưởng doanh số bán hàng.",
                "Được giảm giá 30% khi mua sắm tại hệ thống shop.",
                "Môi trường làm việc trẻ trung, năng động."
            ]
        },
        5: {
            title: "Cộng tác viên nhập liệu tại nhà",
            subtitle: "Nhập dữ liệu, kiểm tra thông tin sản phẩm. Yêu cầu: siêng năng, cẩn thận, có máy tính...",
            image: "https://images.unsplash.com/photo-1583417319070-4a69db38a482?w=500&h=350&fit=crop",
            type: "Part-time",
            location: "Làm tại nhà",
            salary: "150k/ngày",
            salaryDetail: "150.000đ/ngày (hoặc khoán theo file)",
            timePost: "6 giờ trước",
            workTime: "Tự do sắp xếp thời gian, nộp trước 22h hàng ngày",
            requirement: "Có máy tính cá nhân kết nối mạng internet",
            quantity: "4 người",
            group: "Việc Làm Thêm - Huế",
            desc: [
                "Nhập liệu bảng tính Excel theo các form mẫu có sẵn.",
                "Đối soát và chuẩn hóa thông tin sản phẩm và mã vạch hàng hóa.",
                "Báo cáo tiến độ hoàn thành cho trưởng nhóm qua Telegram/Zalo."
            ],
            requirements: [
                "Thao tác máy tính thành thạo, gõ phím nhanh và chuẩn xác.",
                "Tính tình cẩn trọng, tỉ mỉ, không làm ẩu tả.",
                "Có máy tính và mạng internet ổn định tại nơi ở."
            ],
            benefits: [
                "Làm việc hoàn toàn tại nhà, chủ động 100% thời gian.",
                "Thù lao thanh toán định kỳ vào thứ 6 hàng tuần.",
                "Có thưởng thêm cho bạn đạt tiến độ nhanh và chính xác."
            ]
        },
        6: {
            title: "Tuyển nhân viên phục vụ quán cafe",
            subtitle: "Ưu tiên sinh viên. Làm theo ca, có thể xoay ca linh hoạt theo lịch học...",
            image: "https://images.unsplash.com/photo-1501339847302-ac426a4a7cbb?w=500&h=350&fit=crop",
            type: "Part-time",
            location: "Đường Nguyễn Huệ, TP Huế",
            salary: "20k/giờ",
            salaryDetail: "20.000đ/giờ + Thưởng chuyên cần",
            timePost: "7 giờ trước",
            workTime: "Ca 1: 7h-12h | Ca 2: 12h-17h | Ca 3: 17h-22h30",
            requirement: "Nhanh nhẹn, niềm nở, chào hỏi lịch thiệp",
            quantity: "2 người",
            group: "Part-time Huế",
            desc: [
                "Đón tiếp khách hàng, đưa menu và ghi nhận đồ uống.",
                "Bưng bê nước uống từ quầy bar đến bàn khách.",
                "Thu dọn cốc, lau dọn bàn ghế gọn gàng sạch sẽ sau khi khách về."
            ],
            requirements: [
                "Trung thực, nhanh nhẹn, thái độ phục vụ tốt.",
                "Có thể xoay ca linh hoạt theo lịch học của trường ĐH.",
                "Không yêu cầu kinh nghiệm, quản lý sẽ đào tạo từ đầu."
            ],
            benefits: [
                "Mức lương 20.000đ/giờ, tăng lương định kỳ sau 3 tháng.",
                "Được uống cafe/trà miễn phí trong ca làm việc.",
                "Thưởng các dịp lễ Tết và tip riêng của khách."
            ]
        },
        7: {
            title: "Phụ bếp nhà hàng món Huế",
            subtitle: "Ca chiều tối (17h - 22h). Hỗ trợ chuẩn bị nguyên liệu, dọn dẹp sạch sẽ...",
            image: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=500&h=350&fit=crop",
            type: "Part-time",
            location: "Đường Đinh Tiên Hoàng, TP Huế",
            salary: "22k/giờ",
            salaryDetail: "22.000đ - 25.000đ/giờ + Ăn tối",
            timePost: "8 giờ trước",
            workTime: "17h00 - 22h00 các ngày trong tuần",
            requirement: "Chăm chỉ, chịu khó, giữ vệ sinh an toàn thực phẩm",
            quantity: "2 người",
            group: "Tuyển Dụng Sinh Viên Huế",
            desc: [
                "Sơ chế nguyên liệu tươi sống, rau củ quả theo chỉ dẫn của đầu bếp.",
                "Bày biện các món bánh Huế truyền thống (bánh bèo, nậm, lọc).",
                "Rửa chén bát bằng máy tự động và dọn dẹp gian bếp cuối ca."
            ],
            requirements: [
                "Có sức khỏe tốt, chăm chỉ, thật thà.",
                "Tuân thủ nghiêm ngặt quy định vệ sinh khu vực bếp.",
                "Ưu tiên sinh viên các trường CĐ/ĐH khu vực bờ Bắc."
            ],
            benefits: [
                "Lương 22.000đ/giờ, được bao trọn bữa ăn tối chất lượng tại nhà hàng.",
                "Học hỏi được nhiều kỹ năng nấu nướng món ăn truyền thống Huế.",
                "Được phụ cấp thêm tiền gửi xe hàng tháng."
            ]
        },
        8: {
            title: "Nhân viên thu ngân siêu thị mini",
            subtitle: "Làm ca sáng hoặc ca chiều. Yêu cầu trung thực, nhanh nhẹn, biết máy tính...",
            image: "https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=500&h=350&fit=crop",
            type: "Bán hàng - CSKH",
            location: "Khu An Cựu City, TP Huế",
            salary: "4.5 - 6 triệu",
            salaryDetail: "4.500.000đ - 6.000.000đ/tháng",
            timePost: "9 giờ trước",
            workTime: "Ca 1: 6h30 - 14h30 | Ca 2: 14h00 - 22h00",
            requirement: "Trung thực, cẩn thận, biết sử dụng máy tính",
            quantity: "2 người",
            group: "Việc Làm Sinh Viên Huế",
            desc: [
                "Thực hiện tính tiền cho khách qua phần mềm POS và quét mã vạch.",
                "Nhận thanh toán tiền mặt, quẹt thẻ và chuyển khoản QR code.",
                "Kiểm đếm tiền mặt trong két và bàn giao khi kết thúc ca."
            ],
            requirements: [
                "Tính tình cẩn trọng, không để xảy ra sai sót thất thoát.",
                "Thái độ niềm nở, cảm ơn khách sau mỗi lần mua sắm.",
                "Có thể cam kết làm việc tối thiểu 3 tháng trở lên."
            ],
            benefits: [
                "Thu nhập ổn định 4.5 - 6 triệu/tháng theo năng lực.",
                "Được đóng bảo hiểm và chế độ đãi ngộ siêu thị đầy đủ.",
                "Làm việc trong môi trường điều hòa mát mẻ, văn minh."
            ]
        },
        9: {
            title: "Trực fanpage & Chăm sóc khách hàng",
            subtitle: "Trả lời tin nhắn khách đặt hàng, tư vấn sản phẩm. Có thể làm tại phòng trọ...",
            image: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&h=350&fit=crop",
            type: "Part-time",
            location: "Online / Tại phòng trọ",
            salary: "2 - 4 triệu",
            salaryDetail: "2.000.000đ - 4.000.000đ/tháng",
            timePost: "10 giờ trước",
            workTime: "Ca xoay 4 tiếng/ngày, hỗ trợ trực ca tối",
            requirement: "Gõ phím nhanh, giao tiếp khéo léo, có smartphone",
            quantity: "3 người",
            group: "Việc Làm Thêm - Huế",
            desc: [
                "Trực hộp thư Messenger và Zalo của shop để tư vấn khách mua hàng.",
                "Chốt đơn hàng và lưu trữ thông tin giao hàng lên hệ thống.",
                "Giải đáp thắc mắc và hỗ trợ khách xử lý sự cố đơn hàng cơ bản."
            ],
            requirements: [
                "Phản hồi tin nhắn nhanh nhẹn, câu từ lễ phép, đúng chính tả.",
                "Có điện thoại thông minh hoặc laptop kết nối mạng ổn định.",
                "Nhiệt huyết, kiên nhẫn khi xử lý các tình huống khách hàng khó tính."
            ],
            benefits: [
                "Lương cứng + thưởng hoa hồng trên mỗi đơn hàng chốt thành công.",
                "Hoàn toàn chủ động không gian làm việc (ở nhà/phòng trọ).",
                "Được đào tạo các kỹ năng CSKH và Digital Marketing thực chiến."
            ]
        },
        10: {
            title: "Nhân viên giao hàng (Shipper) nội thành",
            subtitle: "Giao đồ ăn và bưu phẩm khu vực TP Huế. Tự túc xe máy, nhận đơn linh hoạt...",
            image: "https://images.unsplash.com/photo-1526367790999-0150786686a2?w=500&h=350&fit=crop",
            type: "Part-time",
            location: "Nội thành TP Huế",
            salary: "25k - 35k/đơn",
            salaryDetail: "25.000đ - 35.000đ/cuốc xe",
            timePost: "11 giờ trước",
            workTime: "Tự do bật app nhận đơn khi rảnh",
            requirement: "Có xe máy riêng, bằng lái xe A1, điện thoại smartphone",
            quantity: "10 người",
            group: "Part-time Huế",
            desc: [
                "Nhận thông báo đơn hàng từ hệ thống và đến quán lấy đồ ăn/hàng hóa.",
                "Vận chuyển hàng hóa cẩn thận và an toàn đến tận tay khách hàng.",
                "Thu tiền mặt của khách (nếu có) và nộp lại hệ thống cuối ngày."
            ],
            requirements: [
                "Có xe máy cá nhân, giấy tờ xe và bằng lái xe A1 hợp lệ.",
                "Thông thạo đường xá, ngõ hẻm khu vực thành phố Huế.",
                "Có điện thoại thông minh pin tốt để theo dõi bản đồ định vị."
            ],
            benefits: [
                "Thu nhập cao theo năng suất giao nhận (300k - 500k/ngày).",
                "Chủ động hoàn toàn thời gian, rảnh lúc nào bật app chạy lúc đó.",
                "Được hỗ trợ áo khoác đồng phục và mũ bảo hiểm."
            ]
        }
    };

    // 2. Lấy Job ID từ URL query (?id=...)
    const urlParams = new URLSearchParams(window.location.search);
    const jobId = parseInt(urlParams.get('id'), 10) || 1;
    const job = jobDatabase[jobId] || jobDatabase[1];

    // 3. Render dữ liệu chi tiết vào trang
    function renderJobDetail(data) {
        // Cập nhật tiêu đề & meta
        const titleEl = document.getElementById('job-detail-title');
        const descEl = document.getElementById('job-detail-subtitle');
        const imgEl = document.getElementById('job-detail-img');
        const badgeType = document.getElementById('badge-job-type');
        const badgeLoc = document.getElementById('badge-job-loc');
        const badgeSal = document.getElementById('badge-job-salary');
        const badgeTime = document.getElementById('badge-job-time');

        if (titleEl) titleEl.textContent = data.title;
        if (descEl) descEl.textContent = data.subtitle;
        if (imgEl) imgEl.src = data.image;
        if (badgeType) badgeType.textContent = data.type;
        if (badgeLoc) badgeLoc.textContent = data.location;
        if (badgeSal) badgeSal.textContent = data.salary;
        if (badgeTime) badgeTime.textContent = data.timePost;

        // Bảng thông tin chi tiết
        const infoType = document.getElementById('info-job-type');
        const infoSalary = document.getElementById('info-job-salary');
        const infoTime = document.getElementById('info-job-time');
        const infoReq = document.getElementById('info-job-req');
        const infoLoc = document.getElementById('info-job-loc');
        const infoQty = document.getElementById('info-job-qty');

        if (infoType) infoType.textContent = data.type;
        if (infoSalary) infoSalary.textContent = data.salaryDetail;
        if (infoTime) infoTime.textContent = data.workTime;
        if (infoReq) infoReq.textContent = data.requirement;
        if (infoLoc) infoLoc.textContent = data.location;
        if (infoQty) infoQty.textContent = data.quantity;

        // Mô tả công việc
        const descList = document.getElementById('job-desc-list');
        if (descList && data.desc) {
            descList.innerHTML = data.desc.map(item => `
                <li class="flex items-start gap-2">
                    <span class="text-[#1256bb] font-bold mt-1">•</span>
                    <span>${item}</span>
                </li>
            `).join('');
        }

        // Yêu cầu công việc
        const reqList = document.getElementById('job-req-list');
        if (reqList && data.requirements) {
            reqList.innerHTML = data.requirements.map(item => `
                <li class="flex items-start gap-2">
                    <span class="text-[#1256bb] font-bold mt-1">•</span>
                    <span>${item}</span>
                </li>
            `).join('');
        }
    }

    renderJobDetail(job);

    // 4. Menu Drawer và Accordion trên điện thoại
    const menuBtn = document.getElementById('menu-btn');
    const closeBtn = document.getElementById('close-drawer-btn');
    const drawer = document.getElementById('mobile-drawer');
    const backdrop = document.getElementById('drawer-backdrop');

    function openDrawer() {
        if (!drawer || !backdrop) return;
        drawer.classList.remove('translate-x-full');
        drawer.classList.add('translate-x-0');
        backdrop.classList.remove('opacity-0', 'pointer-events-none');
        backdrop.classList.add('opacity-100', 'pointer-events-auto');
        document.body.style.overflow = 'hidden';
    }

    function closeDrawer() {
        if (!drawer || !backdrop) return;
        drawer.classList.remove('translate-x-0');
        drawer.classList.add('translate-x-full');
        backdrop.classList.remove('opacity-100', 'pointer-events-auto');
        backdrop.classList.add('opacity-0', 'pointer-events-none');
        document.body.style.overflow = '';
    }

    if (menuBtn) menuBtn.addEventListener('click', openDrawer);
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    if (backdrop) backdrop.addEventListener('click', closeDrawer);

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

    // Toggle Dropdown Liên hệ (Zalo & Facebook)
    const contactBtn = document.getElementById('contact-btn');
    const contactDropdown = document.getElementById('contact-dropdown');
    const contactArrow = document.getElementById('contact-arrow');

    if (contactBtn && contactDropdown) {
        contactBtn.addEventListener('click', function (e) {
            e.stopPropagation();
            contactDropdown.classList.toggle('hidden');
            if (contactArrow) {
                contactArrow.classList.toggle('rotate-180');
            }
        });

        // Đóng dropdown khi click ra ngoài
        document.addEventListener('click', function (e) {
            if (!contactDropdown.contains(e.target) && e.target !== contactBtn) {
                contactDropdown.classList.add('hidden');
                if (contactArrow) {
                    contactArrow.classList.remove('rotate-180');
                }
            }
        });

        // Đóng khi bấm Escape
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape') {
                contactDropdown.classList.add('hidden');
                if (contactArrow) {
                    contactArrow.classList.remove('rotate-180');
                }
            }
        });
    }

    // Giả lập Xem thêm nhóm Facebook nguồn
    const toggleGroupsBtn = document.getElementById('toggle-more-groups-btn');
    const extraGroupsContainer = document.getElementById('extra-groups-container');
    const toggleGroupsText = document.getElementById('toggle-groups-text');
    const toggleGroupsIcon = document.getElementById('toggle-groups-icon');

    if (toggleGroupsBtn && extraGroupsContainer) {
        let isExpanded = false;
        toggleGroupsBtn.addEventListener('click', function (e) {
            e.preventDefault();
            if (!isExpanded) {
                toggleGroupsBtn.disabled = true;
                if (toggleGroupsText) toggleGroupsText.textContent = 'Đang tải thêm...';
                if (toggleGroupsIcon) toggleGroupsIcon.className = 'fa-solid fa-spinner fa-spin text-[10px]';

                setTimeout(() => {
                    extraGroupsContainer.classList.remove('hidden');
                    isExpanded = true;
                    toggleGroupsBtn.disabled = false;
                    if (toggleGroupsText) toggleGroupsText.textContent = 'Thu gọn danh sách nhóm';
                    if (toggleGroupsIcon) toggleGroupsIcon.className = 'fa-solid fa-chevron-up text-[10px] transition-transform duration-200';
                }, 250);
            } else {
                extraGroupsContainer.classList.add('hidden');
                isExpanded = false;
                if (toggleGroupsText) toggleGroupsText.textContent = 'Xem thêm 4 nhóm khác';
                if (toggleGroupsIcon) toggleGroupsIcon.className = 'fa-solid fa-chevron-down text-[10px] transition-transform duration-200';
            }
        });
    }
});
