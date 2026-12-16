# Changelog

Ghi lại thay đổi của website theo từng đợt, mới nhất ở trên; đối chiếu với yêu cầu, mã nguồn, ghi chép kiểm tra và lịch sử Git.

**Quy ước:** phần “Chưa phát hành” là source local mới; bản online chỉ được cập nhật khi người dùng yêu cầu rõ ràng. Khi sửa tiếp, thêm mục mới vào phần này hoặc bổ sung đúng đợt liên quan.

## Đã xuất bản — Cập nhật lời chúc (16/12/2026)

- Triển khai lại lời chúc thiệp gốc của Hưng Trần theo nội dung mới nhất người dùng chỉnh trong `src/config.js`; bản build được đối chiếu khớp toàn bộ config trước khi xuất bản.
- Website: https://hungtvt2198.github.io/birthday-wish/
- Source: `35c6086a4ee64939bba2976ec9b2b01e09b89b7e`; commit `gh-pages`: `8ecd69d1d6fc7b7c36a48868cfa5c3a1cdca600b`. Đã đối chiếu đủ 17 tệp với `dist/`.
- [Pages build and deployment](https://github.com/hungtvt2198/birthday-wish/actions/runs/49729925279) thành công. Kiểm tra trực tiếp online trên desktop/điện thoại giả lập đạt: đúng mã bản build, lời chúc/chữ ký khớp config mới, cả bốn thiệp rời, vuốt ngang, bánh/lửa/nhạc/chơi lại hoạt động; không có lỗi JavaScript/shader hoặc tài nguyên tải lỗi.

## Đã xuất bản — GitHub Pages (16/12/2026)

- Website: https://hungtvt2198.github.io/birthday-wish/
- Source đã build: `c39b53f3a110be4e9e9a5e5435725983a4dbc99e`; commit xuất bản nhánh `gh-pages`: `b79f5d2970049c239191d959f013bd6cc2ed5ec0`.
- [Pages build and deployment](https://github.com/hungtvt2198/birthday-wish/actions/runs/49724522912) hoàn tất thành công. Đã đối chiếu 17 tệp bản xuất bản khớp với `dist/`.
- Kiểm tra trực tiếp online đạt trên desktop/điện thoại giả lập: đúng mã tài nguyên bản mới, bốn thiệp rời với đủ nội dung/chữ ký, vuốt ngang bằng cảm ứng và truy cập thiệp cuối, bánh/lửa/nhạc/chơi lại hoạt động; không có lỗi JavaScript/shader hoặc tài nguyên tải lỗi.

- Đóng gói và triển khai lên GitHub Pages theo yêu cầu “deploy thay đổi mới”, gồm bốn thiệp rời và nội dung hiện tại trong config.
- Trước khi xuất bản: 21 logic đạt, build production thành công; kiểm tra đúng bản build dưới `/birthday-wish/` ở desktop và điện thoại giả lập, đủ bốn nội dung/chữ ký, vuốt ngang cảm ứng tới thiệp cuối, bánh/lửa/nhạc/chơi lại hoạt động, không có lỗi JavaScript/shader hoặc tài nguyên tải lỗi.

### 16/12/2026 — Bốn thiệp rời cùng xuất hiện từ một phong bì

- Giữ thiệp gốc và thêm ba thiệp với nguyên văn lời chúc/chữ ký từ Mie, Maria Hoàn Trâm, Uyên Chun theo yêu cầu.
- Thêm `additionalLetters` trong `src/config.js` để sửa người gửi và các đoạn nội dung; hỗ trợ tiêu đề/lời kết riêng. Thiệp mới không dùng lẫn nội dung hay lời kết của thiệp gốc.
- Sau bánh, mở một phong bì chung với hiệu ứng phóng lớn, bấm dấu đỏ và trượt giấy. Bốn thiệp rời bay ra đồng thời, mỗi tấm có nền giấy, viền, bóng đổ và độ nghiêng nhẹ riêng. Bỏ khung vuông chung và bố cục 2×2.
- Hiện chữ từ trái sang phải song song theo từng thiệp. “Hiện toàn bộ” áp dụng cho cả bốn; hủy/đóng/chơi lại dừng toàn bộ hiệu ứng cũ và trả focus về phong bì chung.
- Desktop rộng hiển thị bốn thiệp cạnh nhau theo một hàng; màn hình nhỏ cho vuốt ngang với CSS scroll snap và giữ cỡ chữ dễ đọc. Thiệp dài cuộn dọc riêng; mở lại về đầu hàng và đầu từng nội dung. Có thể focus thiệp bằng bàn phím.
- Hủy cả chuyển động bay ra của từng tấm khi đóng/chơi lại, không để hiệu ứng cũ chạy tiếp. Giữ chỉnh sửa tên người gửi thiệp gốc “Hưng Trần” và nguyên văn ba thiệp bổ sung.
- Cập nhật `npm run test:letters` để kiểm tra một lần mở cho đủ bốn nội dung/chữ ký, chữ chạy song song, không còn khung chung, các thiệp rời nằm một hàng, vuốt ngang, cuộn dọc riêng, mở lại, focus và hủy/chơi lại.
- Kiểm tra đạt: 21 logic, 34 tương tác trình duyệt và bộ thiệp rời trên desktop/điện thoại giả lập, không có lỗi JavaScript chưa xử lý. Kiểm tra vuốt cảm ứng thực qua Chrome CDP phát hiện giấy bị xoay làm kẹt vuốt ngang; đã giữ giấy thẳng trên màn hình nhỏ và xác nhận vuốt hoạt động. Rà soát độc lập không có lỗi đáng kể.
- Cập nhật README/PROJECT và bộ kiểm tra production cho cả bốn thiệp; build/xuất bản theo yêu cầu ngày 16/12/2026.

## Đã xuất bản — GitHub Pages (07/12/2026)

- Website: https://hungtvt2198.github.io/birthday-wish/
- Source đã build: `410762dc948ae040835894c7de0c5e84b1f47854`; bản xuất bản ở nhánh `gh-pages`, commit `1ad8c343defac14e81537e005eeb80794d32bfc3`.
- GitHub Pages báo `built`; [pages build and deployment](https://github.com/hungtvt2198/birthday-wish/actions/runs/47751591959) hoàn tất thành công.
- Đã kiểm tra trực tiếp website online bằng Chrome ở desktop và điện thoại giả lập: HTML tham chiếu đúng mã tài nguyên bản mới, bánh/lửa/phong bì/thư/chơi lại/nhạc hoạt động, không có lỗi JavaScript/shader hoặc tài nguyên tải lỗi. Các tệp bản xuất bản được đối chiếu trùng với `dist/`.
- Triển khai theo yêu cầu “update và deploy phiên bản mới”, bao gồm chữ tự ngắt dòng/cỡ chữ, lửa 3D mới và nội dung Phương Anh hiện tại trong config.
- Giữ nguyên thời gian cháy 1,5 giây, nhạc và cấu hình motion của người dùng.
- Kiểm tra trước khi xuất bản: 21 logic đạt, build production thành công; bản build chạy dưới `/birthday-wish/` trên desktop và điện thoại giả lập, hoàn tất bánh/lửa/phong bì/thư/chơi lại/nhạc, không có lỗi JavaScript/shader hoặc tài nguyên tải lỗi.
- Thêm `npm run test:production` để đối chiếu đúng mã tài nguyên của bản build, nội dung và luồng tương tác trên địa chỉ production local hoặc online qua `BIRTHDAY_TEST_URL`.

Các mục dưới ghi lại từng đợt chỉnh trước khi đóng gói bản phát hành này; ghi chú “chỉ local/chưa build” mô tả trạng thái của từng đợt lúc chỉnh.

### 07/12/2026 — Làm mượt lửa 3D theo video hướng dẫn hạt lửa

- Đã xem video Reddit `4duucilkdh9d1`, áp dụng chuyển động đi lên, nhỏ dần và mờ dần vào trường mật độ lửa 3D và tàn lửa. Video tham chiếu không được nhúng/xuất bản cùng website.
- Làm lại ngọn lửa với chân bám giấy, thân thuôn, lõi vàng sáng và viền cam mềm; dùng nội suy nhiễu liên tục và luồng chuyển động chậm hơn. Giảm dao động ánh sáng và tập trung ánh nóng gần mép cháy.
- Dùng chung hàm GLSL cho đường mép giấy và chân lửa để tránh lệch đường cháy. Giữ điểm bắt đầu theo vị trí click và giữ nguyên `fire.duration: 1.5` của người dùng; không thêm khoảng chờ trước khi lan.
- Loại bỏ nhiễu lấy mẫu đổi theo thời gian; tăng chất lượng tích phân lên 128 mẫu với độ lệch nhỏ cố định. Cắt phần thể tích không có lửa và bỏ qua vùng rỗng trước khi tính nhiễu để giảm chi phí GPU. Đã sửa sọc lấy mẫu phát hiện khi xem ảnh góc thấp.
- Thêm tối đa 64 tàn lửa tái sử dụng, bay lên/nhỏ dần/mờ dần và được xóa khi chơi lại; không thêm dependency.
- Thêm `npm run test:fire`: chạy shader WebGL thật, kiểm tra lửa hiện rõ và chuyển động liên tục, có chiều sâu khi xoay, cháy hoàn tất và chơi lại; chụp desktop/khung điện thoại. Bộ thử tạm dùng 10 giây trong trình duyệt, không ghi đè config trên đĩa.
- Kiểm tra local: 21 logic, 34 tương tác trình duyệt và bộ shader lửa đạt, không có lỗi JavaScript/shader. Nhịp khung hình Chrome desktop ở viewport 390×844: trung vị 16,7 ms, p90 16,8 ms; chưa đo trên GPU điện thoại thật. Rà soát độc lập không còn lỗi đáng kể sau khi sửa sọc.
- Cập nhật README/PROJECT; chỉ sửa local, chưa build hoặc cập nhật GitHub Pages.

### 07/12/2026 — Tự điều chỉnh chữ trên bánh theo nội dung

- Thay cách thu nhỏ cả câu trên một dòng bằng tự ngắt theo từ, cân đối các dòng và chọn cỡ chữ lớn nhất phù hợp vùng trung tâm mặt bánh.
- Với câu như “Happy Birthday, Phương Anh!”, ưu tiên hai dòng cân đối khi chỉ cần giảm cỡ chữ nhẹ để giữ lời chúc và tên dễ đọc.
- Giữ dấu xuống dòng chủ động và toàn bộ nội dung; bỏ giới hạn cắt còn 3 dòng. Từ dài không có khoảng trắng được tách theo ký tự hoàn chỉnh, giữ dấu tiếng Việt.
- Đo chiều ngang theo phông chữ Canvas thực tế, kiểm tra cả chiều cao; căn giữa các dòng và chuyển trái tim ra ngoài vùng chữ để tránh chồng lấp.
- Thêm `src/cake-text.js`, kiểm tra logic và kiểm tra Canvas trên trình duyệt; cập nhật README/PROJECT. Giữ nguyên config người dùng, chưa build hoặc cập nhật GitHub Pages.
- Kiểm tra đạt: 20 logic và 34 trình duyệt, không có lỗi JavaScript chưa xử lý. Câu mẫu hiện thành “Happy Birthday,” / “Phương Anh!” ở cỡ 93px trên texture; đã xem ảnh desktop/mobile, kiểm tra câu dài, dấu tiếng Việt và 4 dòng chủ động. Rà soát độc lập không phát hiện lỗi đáng kể.

## Đã xuất bản — GitHub Pages (04/12/2026)

- Website: https://hungtvt2198.github.io/birthday-wish/
- Repository: https://github.com/hungtvt2198/birthday-wish
- Source đã build: `e3f2229854abef83a84845dd8cdc535d3504723e`; bản xuất bản ở nhánh `gh-pages`, commit `1a72678`.
- GitHub Pages đã báo `built`; tiến trình “pages build and deployment” hoàn tất thành công.
- Đã kiểm tra link online trên máy tính và điện thoại giả lập: HTTP 200, bánh 3D, hiệu ứng cháy, mở phong bì/thư và font hoạt động; nhạc tải từ đúng đường dẫn dự án (HTTP 206), không có lỗi JavaScript chưa xử lý hoặc tài nguyên 404.

Các mục dưới ghi lại từng đợt chỉnh trước lần xuất bản này. Những ghi chú “chỉ local/chưa build online” mô tả trạng thái lúc chỉnh; toàn bộ đã được đưa vào lần triển khai GitHub Pages này.

### Triển khai GitHub Pages theo yêu cầu

- Chuẩn bị repository `hungtvt2198/birthday-wish`, source ở `main`, bản build ở `gh-pages`.
- Thêm `vite.config.js` với `base: './'`; chuẩn hóa đường dẫn nhạc theo base để tránh lỗi 404 dưới `/birthday-wish/`.
- Giữ nguyên nội dung người dùng và cấu hình motion/nhạc; lần này có build và triển khai online theo yêu cầu rõ ràng của người dùng.
- Kiểm tra trước khi xuất bản: 15 logic đạt, build thành công; bản production chạy dưới `/birthday-wish/` trên máy tính và điện thoại giả lập, tải đủ font/nhạc, xem được bánh 3D và mở thư, không có lỗi tài nguyên 404.

### Kiểm tra phản hồi chỉnh tốc độ nhưng không thấy khác

- Đo trực tiếp bản local với cấu hình người dùng: thẻ ngày 15 giây, phong bì 12 giây, ngôi sao 10 giây, chú thích 15 giây, mũi tên 12 giây. Cả CSS và thời gian animation thực tế nhận đúng giá trị đã lưu.
- Khi người dùng tiếp tục đổi sang 3 / 4 / 3,5 / 5 / 4 giây, kiểm tra trực tiếp cũng xác nhận đủ 5 giá trị được áp dụng. Kết quả lưu trong `test-results/current-motion-settings.json`.
- Thử tab đang giữ 6 giây: khi lưu config, Vite tải lại tab và nhận đúng 15 giây. Giữ nguyên toàn bộ thông số người dùng đã chọn.
- Bổ sung kiểm tra đối chiếu đủ 5 motion với config hiện tại; kiểm tra chuyển động không còn yêu cầu tối thiểu 5 giây để vẫn hỗ trợ giá trị nhanh hơn do người dùng đặt.
- Các thông số là giây cho một vòng: tăng số làm chậm, không tăng biên độ di chuyển/nghiêng. Chỉ kiểm tra local, chưa build/xuất bản online.

### Đưa tốc độ motion từng chi tiết vào config

- Thêm `motionDurations` trong `src/config.js`: thẻ ngày, phong bì nhỏ, ngôi sao, chú thích viết tay và mũi tên.
- Mỗi giá trị là thời gian một vòng theo giây: tăng để chậm, giảm để nhanh; hỗ trợ số thập phân dương, không có giới hạn ngầm. Thiếu/không hợp lệ dùng mặc định của chi tiết đó.
- Áp dụng qua CSS custom properties; giữ nguyên tốc độ mặc định, công tắc `decorativeMotion`, dừng khi hover/focus và hiệu ứng mở thư.
- Thêm kiểm tra trình duyệt cho cả 5 tốc độ tùy chỉnh và giá trị thiếu/sai. Kiểm tra tốc độ thẻ ngày 0,75 giây đã thất bại trước sửa (vẫn 6 giây) và được kiểm tra lại sau sửa.
- Kết quả: 32 kiểm tra trình duyệt đạt, không có lỗi JavaScript chưa xử lý; các giá trị tùy chỉnh được áp dụng đúng cả khi thiết bị báo giảm chuyển động.
- Cập nhật README/PROJECT; chỉ chỉnh local, chưa build/xuất bản online.

### Tự phát nhạc ngay khi mở trang

- Với `music.enabled: true`, tải và thử phát nhạc ngay lúc khởi tạo trang, trước khi chờ dựng bánh 3D.
- Nếu trình duyệt chặn tự phát có tiếng, tự thử lại ở lần chạm/bấm hoặc nhấn phím đầu tiên trên trang; không yêu cầu bấm nút nhạc riêng. Website vẫn phải tuân theo quyền tự phát của trình duyệt.
- Phân biệt `NotAllowedError` của tự phát với lỗi file nhạc, tránh hiện thông báo lỗi file khi chỉ đang chờ tương tác.
- Cho thao tác người dùng thử lại ngay cả khi yêu cầu tự phát trước đó còn chờ; kết quả cũ không ghi đè lần phát mới và không tạo nhiều bản nhạc chồng nhau.
- Giữ lựa chọn tắt nhạc thủ công; `music.enabled: false` vẫn chỉ bật qua nút nhạc. Giữ file, âm lượng, lặp và cấu hình khác của người dùng.
- Thêm `npm run test:autoplay`: 9 trường hợp bằng âm thanh gốc của Chrome, gồm tự phát được phép, bị chặn rồi bấm/nhấn phím/chạm điện thoại, nút bật đúng một lần, tắt thủ công, cấu hình tắt và Web Audio đang chờ resume. Ba kiểm tra hồi quy logic mới đã thất bại trước sửa và đạt sau sửa.
- Xử lý quyền phát trên điện thoại ở thời điểm nhấc ngón tay (`pointerup`), tránh tiêu thụ lần thử khi `pointerdown` chưa được cấp user activation. Kiểm tra điện thoại mới cũng đã tái hiện lỗi trước sửa rồi đạt sau sửa.
- Rà soát độc lập phát hiện nút nhạc có thể coi yêu cầu Web Audio đang chờ là đang phát; đã sửa bật/tắt theo trạng thái phát thực tế và thêm kiểm tra nút nhạc với giai điệu tổng hợp.
- Kiểm tra đạt: 15 logic, 30 trình duyệt và 9 autoplay; không có lỗi trang chưa xử lý. Kiểm tra hình vòng ngày cũng được ổn định bằng so sánh pixel với sai số làm tròn GPU tối đa 1 mức màu.
- Chỉ chỉnh và kiểm tra local; chưa build/xuất bản online.

### Sửa motion không hiện khi thiết bị báo giảm chuyển động

- Tái hiện: `prefers-reduced-motion: reduce` làm thẻ ngày, ngôi sao và chú thích không có animation; mã cũ chỉ khai báo motion trong nhánh `no-preference` và có reset `animation: none !important` toàn trang.
- Thêm `decorativeMotion: true` trong config làm công tắc riêng cho các hiệu ứng người dùng yêu cầu. Đặt `false` để tắt; không cần đổi cài đặt Windows/trình duyệt.
- Ghi đè có phạm vi cho đúng các chi tiết này để chúng vẫn chuyển động khi thiết bị báo giảm chuyển động; giữ các nhánh giảm chuyển động khác.
- Tăng nhẹ độ nhận biết: thẻ ngày nghiêng ±3°, phong bì nổi tối đa 7px, ngôi sao xoay/phóng nhẹ, chú thích nổi 4px. Phong bì tiếp tục dừng khi hover/focus/mở thư.
- Bổ sung kiểm tra thay đổi thực tế của rotate/translate/scale/opacity ở cả hai chế độ, công tắc tắt trong config và thao tác chuột thật lên phong bì đang chuyển động. Chỉ sửa local, chưa build/xuất bản online.
- Kết quả: 12 kiểm tra logic và 30 trình duyệt đạt, không có lỗi JavaScript chưa xử lý. Đo thời gian thực xác nhận góc xoay thay đổi sau 1,2 giây ở cả `reduce` và `no-preference`; dữ liệu trong `test-results/motion-live.json`.

### Chuyển động nhẹ và sửa viền kem khi xoay ra sau

- Thêm chuyển động CSS nhẹ cho thẻ ngày, phong bì nhỏ, ngôi sao, chú thích viết tay và mũi tên; chu kỳ 6,5–8,5 giây, biên độ nhỏ.
- Phong bì dừng chuyển động khi hover/focus hoặc đang mở thư. Giữ riêng chuyển động phóng lớn/mở phong bì; tắt chuyển động trang trí theo chế độ giảm chuyển động của thiết bị.
- Xác định viền kem xoay ngược chiều vị trí quanh bánh, và hàng dưới chìm vào đế. Sửa hướng xoay quanh trục Y rồi nghiêng ra ngoài; điều chỉnh bán kính/độ cao để viền kem đồng nhất quanh đủ 360° và không bị thân/đế cắt mất.
- Đưa các nơ ra ngoài viền kem để hạn chế xuyên nhau; giữ vị trí nơ sát viền.
- Tăng nhẹ ánh sáng nền/đèn bù, làm màu xanh và hồng tươi hơn, kem trắng sáng hơn. Giữ hệ đèn nhẹ, không tạo lại RoomEnvironment/PMREM khi mở trang.
- Hai kiểm tra hồi quy hình học đã thất bại trước sửa và đạt sau sửa. Kết quả: 12 logic và 29 trình duyệt đạt; đã xem ảnh trước/sau ở mặt trước, sau, hai bên và đủ một vòng quay. Rà soát độc lập không phát hiện lỗi đáng kể.
- Giữ nguyên cấu hình nội dung/nhạc/thời gian cháy của người dùng; chỉ chỉnh local, chưa build/xuất bản online.

### Rút ngắn thời gian bánh xuất hiện khi mở trang

- Đo khung hình 3D đầu tiên: phần tạo RoomEnvironment/PMREM mất khoảng 1 giây; lần dựng shader/vẽ đầu mất khoảng 2,7 giây trong môi trường kiểm tra.
- Bỏ tạo bản đồ phản xạ tại thời điểm mở trang; dùng hệ đèn hemisphere/key/fill đang có để chiếu sáng bánh, giữ mô hình, màu sắc, nơ và đổ bóng 3D.
- Giảm độ chia hình học kem từ 56×36 xuống 32×24 và giới hạn pixel ratio của canvas ở 1,5 để giảm tải GPU trên màn hình mật độ cao.
- Bỏ chuyển động đưa bánh vào trong 1,2 giây; khởi tạo đúng góc nhìn cuối để bánh hiện đầy đủ ngay ở khung hình đầu.
- Đổi sang PCFShadowMap đang được Three.js hỗ trợ; đây cũng là kiểu mà phiên bản hiện tại tự dùng thay cho PCFSoftShadowMap cũ.
- Phép đo local: trước 4.834 ms; sau 1.966 / 2.006 / 2.186 ms qua 3 lần mở Chrome mới, trung vị khoảng 2 giây. Thời gian thực tế còn tùy máy. Dữ liệu đo và ảnh nằm trong `test-results/startup-*`.
- Sau tối ưu, 10 kiểm tra logic và 27 kiểm tra trình duyệt đều đạt; không có lỗi JavaScript chưa xử lý. Đã xem ảnh đối chiếu bánh 3D sau thay đổi ánh sáng.
- Chỉ chỉnh local, không build/xuất bản online; giữ nguyên cấu hình nội dung, nhạc và thời gian cháy của người dùng.

### Chỉnh theo fix.txt và ảnh tham chiếu

- Tách trình tự mở phong bì: nắp mở hết 0,8 giây, sau đó giấy mới xuất hiện/trượt ra 1,65 giây rồi mở rộng thành thư; tiếp tục hiện chữ từ trái sang phải.
- Đưa chú thích bánh, mô tả bánh và các hướng dẫn trước/trong/sau khi cháy vào `src/config.js`.
- Bỏ cụm nút thắp lửa/bỏ qua hiệu ứng và chú thích trong ảnh 153324; bỏ nút phóng lịch. Bấm trực tiếp bánh hoặc dùng Enter/Space để thắp lửa.
- Chỉnh camera nhìn từ trên xuống theo ảnh 153728, thấy đủ bánh và đế ngay khi mở trang.
- Dựng lại bánh theo ảnh 154235: thân xanh nhạt, hai hàng kem trắng, dây kem rủ, các búp kem, nơ và dải lụa hồng bằng hình học 3D. Giữ lịch theo ngày/tháng trong config.
- Bố cục co theo viewport, không có thanh cuộn trang; thư dài vẫn cuộn được bên trong thiệp và không hiện thanh cuộn.
- Bỏ đoạn giữ lửa trước khi lan: vùng cháy tăng từ frame đầu; cột lửa khởi đầu giảm trong tối đa 0,28 giây.
- Giữ nguyên nội dung người dùng vừa sửa, thời gian cháy **1,5 giây**, nhạc `hpbd.m4a`, âm lượng `0.5`.
- Rà soát và sửa phần phong bì chạm chân trang trên điện thoại xoay ngang; giới hạn nền trang trí trong vùng bánh để không che lời chào ở màn hình thấp.
- Kiểm tra đạt: 10 logic và 27 trình duyệt, gồm 8 kích thước ban đầu, 4 kích thước hẹp/ngang sau khi mở quà, cảm ứng, tuần tự mở thư, mất WebGL và nhạc lỗi. Đã xem ảnh desktop/mobile. Chưa build/xuất bản online.

### Sửa lỗi khởi động local EACCES ở cổng 5173

- Xác nhận Windows dành riêng dải TCP 5166–5265; thử lắng nghe cổng 5173 trả về `EACCES`, cổng 3000 hoạt động.
- Đổi `npm run dev` sang cổng 3000, đồng bộ địa chỉ mặc định của kiểm tra trình duyệt và hướng dẫn chạy local.
- Đã chạy thực tế `npm run dev`: Vite khởi động thành công, trang và các module chính trả HTTP 200. Đã dừng máy chủ kiểm tra để người dùng chạy lại.
- Chỉ thay cấu hình phát triển local; không build/xuất bản online.

### Đồng nhất vòng ngày và đổi cách mở thư thành hai bước

- Bỏ vòng hover thứ hai ở ngày sinh nhật; giữ nguyên một vòng đã vẽ trên bánh. Các ngày khác dùng vòng elip cùng tỷ lệ và góc nghiêng.
- Bấm phong bì nhỏ để phóng lớn và di chuyển vào giữa màn hình; chờ người xem bấm dấu niêm phong đỏ mới mở.
- Mở nắp, kéo giấy từ từ ra khỏi phong bì, hạ phong bì xuống và mở rộng giấy thành lá thư.
- Chữ xuất hiện tuần tự từ trái sang phải, theo từng ký tự hoàn chỉnh có dấu tiếng Việt. Thêm “Hiện toàn bộ” để đọc ngay.
- Tách tương tác thư vào `src/letter.js`; bổ sung trạng thái phong bì và mở nắp, hủy hiệu ứng khi đóng/Escape/chơi lại.
- Giữ thông điệp đã mở nếu WebGL mất kết nối trong lúc đang xem phong bì hoặc kéo giấy.
- Kiểm tra đạt: 9 logic, 19 trong bộ trình duyệt và 1 hồi quy riêng về mất WebGL giữa lúc xem phong bì; không có lỗi JavaScript chưa xử lý. Đã xem ảnh trên máy tính và điện thoại giả lập. Kiểm tra hồi quy riêng cũng đã được thêm vào bộ trình duyệt.
- Giữ nguyên thời gian cháy 2 giây và nhạc người dùng đã chọn. Chỉ sửa và kiểm tra local, chưa build/xuất bản online.

### Bổ sung tài liệu dự án

- Tạo `PROJECT.md`: mục đích, công nghệ, skill đã áp dụng, cấu trúc source, cấu hình và quy trình làm việc.
- Tạo `CHANGELOG.md`: lưu lịch sử phát triển và phân biệt thay đổi local với các đợt đã xuất bản.

### Làm lại bánh kem, tương tác lịch và mở thiệp

**Thêm**

- Nút “Phóng to lịch” / “Xem cả bánh” để chọn ngày dễ hơn.
- Vòng đánh dấu ngày đang trỏ vào và hướng dẫn hiển thị ngày dưới bánh.
- Module `src/calendar.js` dùng chung tọa độ cho việc vẽ lịch và nhận điểm chạm.
- Chuỗi mở thiệp: tách dấu niêm phong, mở nắp, kéo giấy lên, hạt trái tim và mở lớn lá thư.

**Thay đổi**

- Tăng không gian hiển thị bánh và cỡ chữ số trên lịch, điều chỉnh camera cho máy tính/điện thoại.
- Làm thân bánh bo tròn; thay viền kem bằng các búp kem kín, mềm và có rãnh mịn hơn.
- Bổ sung chi tiết bề mặt kem, vật liệu và ánh sáng phản xạ để cải thiện cảm giác hình khối.
- Ngọn lửa và vùng mặt bánh bị cháy bắt đầu tại đúng điểm người nhận chạm, kể cả sau khi xoay/nghiêng.
- Nút thắp lửa và Enter/Space mặc định bắt đầu ở ngày sinh nhật trong cấu hình.
- Tính bán kính cháy theo vị trí xuất phát, để chạm gần mép vẫn cháy hết lớp mặt trong thời gian đã đặt.

**Sửa lỗi**

- Sửa hướng mặt hình học viền kem bị quay vào trong và đóng các đầu ống kem.
- Cho ánh sáng từ ngọn lửa đi theo bánh khi xoay.
- Hủy phần mở thư đang chờ khi chơi lại hoặc bấm Escape; tránh thiệp tự bật lên sau khi đã quay về bánh.
- Tránh phát lại giấy mừng mỗi lần đóng và đọc lại thiệp.

**Kiểm tra**

- 9 kiểm tra logic và 15 kiểm tra trình duyệt đạt.
- Đã kiểm tra chọn ngày sinh nhật, UV/ngọn lửa, kéo xoay, góc nhìn, chơi lại, hủy mở thư, bàn phím, nhạc, giảm chuyển động và WebGL không khả dụng.
- Đã xem ảnh trên máy tính và điện thoại giả lập, gồm bánh đầy đủ, lịch phóng to và giấy đang trượt khỏi phong bì.
- Giữ cấu hình người dùng: thời gian cháy 2 giây, nhạc `hpbd.m4a`, âm lượng `0.5`.

### Cho phép tùy chỉnh thời gian cháy đúng giá trị nhập

- Phát hiện `duration: 2` bị hàm xử lý ép thành tối thiểu 8 giây.
- Bỏ giới hạn ngầm 8–40 giây trong `src/burn.js`.
- Áp dụng mọi số dương, gồm `0.5`, `2`, `20`, `60` giây.
- Giá trị không dương hoặc không hợp lệ dùng thời gian dự phòng 10 giây.
- Bổ sung kiểm tra hồi quy và cập nhật hướng dẫn cấu hình.

### Thống nhất quy trình local trước, online sau

- Theo yêu cầu người dùng, các đợt sửa tiếp theo chỉ chỉnh và kiểm tra source local để xem bằng `npm run dev`.
- Chỉ build/xuất bản online khi người dùng yêu cầu rõ ràng.

## Đã xuất bản — đổi thời gian cháy mặc định xuống 10 giây

Mã nguồn xuất bản: `a815547bc6a82f04714798e97925fc8cdfc472fc`.

- Đổi thời gian trong cấu hình và giá trị dự phòng từ 14 xuống 10 giây.
- Cập nhật nhãn nút và tài liệu theo giá trị cấu hình.
- Kiểm tra trực tiếp website online ở cả chế độ thường và giảm chuyển động: tiến trình hoàn tất khoảng 10 giây, không có lỗi trang.

Đây là mốc xuất bản gần nhất được thực hiện trong phiên phát triển này. Các thay đổi ở phần “Chưa phát hành” chưa được đưa lên bản online.

## Đã xuất bản — sửa lỗi giảm chuyển động làm ẩn lửa

Mã nguồn xuất bản: `8af7bbfb4c189fc2ed7402f1c2583b3a9486cfda`.

- Tái hiện hiện tượng trong video `loi.mp4`: lớp mặt biến mất rất nhanh nhưng không có ngọn lửa.
- Xác định nguyên nhân: nhánh `prefers-reduced-motion` rút thời gian xuống 0,6 giây và tắt phần hiển thị lửa.
- Cho thao tác chủ động “Thắp lửa” chạy đầy đủ hiệu ứng theo thời gian cấu hình, kể cả khi thiết bị bật giảm chuyển động.
- Thêm “Mở quà không hiệu ứng” và “Bỏ qua hiệu ứng”.
- Giữ giảm chuyển động cho các phần trang trí; dừng hiệu ứng nếu người nhận bật giảm chuyển động trong lúc đang cháy.
- Sửa nhãn ở chế độ không có WebGL thành “Mở quà”.
- Kiểm tra trực tiếp bản online trước/sau sửa, xác nhận ngọn lửa đã hiện ở cả hai chế độ.

## Đã xuất bản — lửa thể tích 3D và nhạc người dùng chọn

Mã nguồn xuất bản: `25108d41606a1eb27fa1d005a955d80a28fdb300`.

- Thay các đốm lửa rời bằng thể tích lửa 3D: cột lửa khởi đầu cao, dải lửa liên tục, lõi vàng trắng, viền cam và chuyển động uốn lên.
- Đặt thời gian cháy mặc định 14 giây ở đợt này và đưa vào `config.fire.duration`.
- Điều chỉnh quá trình lan cháy để phần lửa nhìn thấy được kéo dài hơn.
- Bổ sung kéo dọc để nghiêng camera và điều khiển bằng bốn phím mũi tên.
- Điều chỉnh ánh sáng để nhìn rõ hình khối bánh.
- Đưa file `hpbd.m4a` người dùng chọn vào `public/music/`, dùng URL `/music/hpbd.m4a` thay cho đường dẫn ổ đĩa Windows; giữ âm lượng `0.5`.
- Kiểm tra phát AAC thực tế trên bản build và luồng mở quà trên điện thoại giả lập.

## Đã xuất bản — phiên bản website đầu tiên

Mã nguồn xuất bản: `69efe1ae4f662efb3008f9547e272999445a7472`.

**Chức năng**

- Tạo dự án Vite, JavaScript và Three.js.
- Dựng bánh tròn một tầng phủ kem trắng, viền kem, đế vuông và mặt lịch theo video tham chiếu.
- Thêm xoay bánh, chạm đốt lớp lịch, lộ chữ bí mật cùng trái tim và giấy mừng.
- Đặt phong bì sau phần bánh kem; mở thiệp để đọc lời chúc và tên người gửi.
- Gom tên, ngày sinh nhật, lời chúc, thông điệp trên bánh và nhạc vào `src/config.js`.
- Thêm nhạc tổng hợp, hỗ trợ file nhạc riêng, bật/tắt, âm lượng và lặp.
- Thêm chơi lại, đọc lại thiệp, điều khiển bàn phím, bố cục điện thoại và bánh minh họa khi WebGL không khả dụng.
- Lưu font tiếng Việt và giấy phép trong dự án.

**Các sửa lỗi trong đợt đầu**

- Phân biệt kéo xoay với chạm để tránh đốt bánh ngoài ý muốn.
- Ngăn mở phong bì trước khi cháy xong và ngăn khởi động cháy lặp lại.
- Hủy các nốt nhạc còn chờ khi tắt để tránh phát chồng khi bật lại.
- Cho tải lại file nhạc sau lần phát thất bại; lỗi nhạc không chặn mở quà.
- Giữ cảnh 3D và tiến trình khi trình duyệt khôi phục trang từ bộ nhớ Back/Forward Cache.

Xuất bản qua Sites với quyền truy cập riêng tư.
