# Birthday Wish — Tổng quan dự án

Cập nhật ngày 16/12/2026.

## Mục đích

Website chúc mừng sinh nhật với bánh kem 3D, lịch trên mặt bánh, hiệu ứng đốt lớp mặt để lộ thông điệp, phong bì mở thành thiệp và nhạc nền. Người nhận tương tác trực tiếp trong cùng một trang.

Trình tự chính:

**Xem/xoay bánh → chọn điểm hoặc ngày trên lịch → lửa cháy từ điểm chạm → lộ thông điệp → phóng lớn phong bì → bấm dấu đỏ → giấy trượt ra → chữ hiện từ trái sang phải.**

Bản cập nhật ngày 16/12 bổ sung ba thiệp từ **Mie**, **Maria Hoàn Trâm**, **Uyên Chun**, bên cạnh thiệp gốc. Sau bánh, người nhận mở **một phong bì chung**; cả bốn thiệp rời bay ra cùng lúc, mỗi tấm có viền/bóng/nền giấy riêng, không có khung vuông bao quanh. Màn hình rộng đặt bốn thiệp cạnh nhau; màn hình nhỏ dùng vuốt ngang và CSS scroll snap. Chữ chạy song song, mỗi thiệp dài cuộn dọc riêng; mở lại đặt hàng thiệp và nội dung về đầu. `src/config.js.additionalLetters` lưu thiệp bổ sung; các trường cũ vẫn điều khiển thiệp gốc. Hủy/đóng/chơi lại dừng hiệu ứng của cả bốn và trả focus về phong bì.

Kiểm tra đợt 16/12 đạt: 21 logic (`npm test`), 34 tương tác (`npm run test:browser`) và `npm run test:letters`. Kiểm tra riêng đối chiếu bốn nội dung/chữ ký, chữ chạy song song, nền ngoài trong suốt không viền/bóng chung, bốn thiệp nằm một hàng, thao tác vuốt cảm ứng qua CDP, cuộn dọc riêng, mở lại, hủy/chơi lại và focus. Thiệp trên màn hình nhỏ giữ thẳng để tránh Chrome giữ cử chỉ ở vùng cuộn dọc khi giấy bị xoay. Đợt này được build/xuất bản theo yêu cầu triển khai ngày 16/12; production local đã kiểm tra đúng mã tài nguyên, đủ bốn thiệp và vuốt ngang trên điện thoại giả lập, không có lỗi JavaScript/shader/tài nguyên.

## Công nghệ đang sử dụng

| Công nghệ | Khai báo trong dự án | Vai trò |
| --- | --- | --- |
| JavaScript ES Modules | `.js`, `type: module` | Điều khiển tương tác, nội dung, trạng thái và âm thanh. |
| HTML5 | `index.html`, HTML tạo trong `main.js` | Cấu trúc trang, nút tương tác và hộp thoại thiệp. |
| CSS | `src/style.css` | Bố cục responsive, phong bì, chuyển động mở thư và chế độ giảm chuyển động. |
| Three.js | `^0.186.0` | Dựng và hiển thị vật thể 3D bằng WebGL: bánh, kem, đế, ánh sáng, bóng đổ và camera. |
| GLSL / ShaderMaterial | Qua Three.js | Mô phỏng lửa bằng thể tích 3D và hiệu ứng lớp mặt bánh cháy dần. |
| Canvas 2D / CanvasTexture | API trình duyệt | Vẽ lịch, chữ, trái tim và chi tiết bề mặt để dùng trên mô hình 3D. |
| Raycaster / Pointer Events | Three.js và API trình duyệt | Xác định điểm chạm trên bánh sau khi xoay/nghiêng; xử lý chuột, cảm ứng và thao tác kéo. |
| Web Audio / HTML Audio | API trình duyệt | Phát file nhạc được cấu hình hoặc giai điệu tổng hợp khi chưa chọn file. |
| Native HTML dialog | API trình duyệt | Hiển thị thiệp, quản lý focus bàn phím và đóng bằng Escape. |
| Web Animations API / requestAnimationFrame / Intl.Segmenter | API trình duyệt | Phóng lớn, di chuyển, mở phong bì và hiện chữ tuần tự, giữ nguyên dấu tiếng Việt. |
| Vite | `^8.0.0` | Máy chủ phát triển local, tự cập nhật khi sửa source và tạo bản build khi được yêu cầu. |
| Node.js / npm | Môi trường phát triển | Chạy công cụ, quản lý dependency và thực hiện kiểm tra. |
| node:test / assert | Tích hợp trong Node.js | Kiểm tra logic lịch, tọa độ, thời gian cháy, tiến trình và âm thanh. |
| Playwright | `^1.58.0` | Kiểm tra tương tác bằng Chrome, giả lập điện thoại và chụp ảnh đối chiếu. |

Các khoảng phiên bản trên lấy từ `package.json`; `package-lock.json` lưu phiên bản dependency cụ thể đã khóa.

Phiên bản đã cài tại thời điểm ghi tài liệu: **Three.js 0.186.1**, **Vite 8.4.1**, **Playwright 1.65.2**.

Phông chữ **Be Vietnam Pro** và **Playfair Display** được lưu trong `public/fonts/`, kèm giấy phép SIL Open Font License. File nhạc hiện tại là `public/music/hpbd.m4a`.

## Skill đã áp dụng trong quá trình phát triển

Skill là hướng dẫn làm việc cho trợ lý phát triển; ứng dụng chạy bằng các công nghệ và dependency ở bảng trên.

| Skill / nhóm skill | Cách áp dụng |
| --- | --- |
| `find-skills` | Tìm và đối chiếu các skill phù hợp với website tương tác và Three.js theo yêu cầu ban đầu. |
| [`frontend-design`](https://skills.sh/anthropics/skills/frontend-design) | Định hướng giao diện, màu sắc, kiểu chữ, bố cục và cách trình bày món quà sinh nhật. |
| [`threejs-geometry`](https://skills.sh/cloudai-x/threejs-skills/threejs-geometry) | Dựng thân bánh, viền kem, đế và các hình khối 3D; cải thiện hướng mặt và độ kín của hình học kem. |
| [`threejs-animation`](https://skills.sh/cloudai-x/threejs-skills/threejs-animation) | Chuyển động camera, tiến trình cháy và chuyển động vật thể theo thời gian. |
| [`threejs-interaction`](https://skills.sh/cloudai-x/threejs-skills/threejs-interaction) | Raycasting, chuyển đổi tọa độ chạm sang UV và xử lý kéo/xoay bằng chuột hoặc cảm ứng. |
| `superpowers:brainstorming`, `writing-plans`, `executing-plans` | Làm rõ yêu cầu, ghi thiết kế/kế hoạch và triển khai các thay đổi theo phạm vi đã thống nhất. |
| `superpowers:test-driven-development`, `systematic-debugging` | Viết kiểm tra cho logic quan trọng, tái hiện lỗi và sửa nguyên nhân, gồm lỗi giảm chuyển động làm ẩn ngọn lửa. |
| `superpowers:requesting-code-review`, `receiving-code-review`, `verification-before-completion` | Rà soát độc lập các thay đổi lớn và kiểm tra bằng kết quả chạy thực tế trước khi báo hoàn tất. |
| `engineering-suite-ponytail:ponytail` | Giữ triển khai gọn, ưu tiên API trình duyệt và dependency đang có. |
| `sites:sites` | Đã dùng để quản lý source, đóng gói và xuất bản các bản online trước đây. Chỉ dùng để build/xuất bản tiếp khi người dùng yêu cầu rõ ràng. |

Các ghi chép thiết kế và kiểm tra nằm ở `../docs/superpowers/` trong workspace.

## Cấu trúc mã nguồn

| File / thư mục | Trách nhiệm |
| --- | --- |
| `index.html` | Điểm vào của website và metadata cơ bản. |
| `vite.config.js` | Build với đường dẫn tài nguyên tương đối để hỗ trợ GitHub Pages trong thư mục dự án. |
| `src/config.js` | Tên, ngày sinh nhật, lời chúc, chữ trên bánh, thời gian cháy và cấu hình nhạc. |
| `src/main.js` | Kết nối giao diện với cảnh 3D, tiến trình mở quà, phong bì, thiệp và lựa chọn hiệu ứng. |
| `src/cake.js` | Mô hình bánh xanh, vật liệu, ánh sáng, camera và nhận điểm chạm trên mặt bánh. |
| `src/cake-decor.js` | Nơ/dải lụa hồng 3D, dây kem rủ và búp kem trang trí thân bánh. |
| `src/calendar.js` | Bố cục ngày/tháng và chuyển đổi giữa vị trí vẽ lịch với tọa độ UV để chọn ngày chính xác. |
| `src/cake-text.js` | Tự ngắt dòng theo từ, cân đối dòng và chọn cỡ chữ vừa vùng trung tâm mặt bánh, giữ xuống dòng chủ động. |
| `src/fire.js` | Thể tích lửa 3D, trường mật độ đi lên, màu sắc, tàn lửa và GLSL đường mép cháy dùng chung với giấy. |
| `src/burn.js` | Xử lý thời gian, tọa độ xuất phát và bán kính cháy theo tiến trình. |
| `src/progression.js` | Điều kiện chuyển giữa `ready`, `burning`, `revealed`, `envelope`, `opening`, `letter`. |
| `src/letter.js` | Hai bước mở phong bì, chuyển động giấy, hiện chữ từ trái sang phải và hủy hiệu ứng khi đóng. |
| `src/audio.js` | Phát/tắt, lặp, tải lại nhạc lỗi và hủy các nốt nhạc tổng hợp còn chờ. |
| `src/style.css`, `src/viewport.css`, `src/fonts.css` | Giao diện, hiệu ứng CSS, bố cục vừa viewport và khai báo font local. |
| `public/` | Font, giấy phép, favicon và file nhạc phục vụ trực tiếp. |
| `tests/` | Kiểm tra logic và kiểm tra trình duyệt. |
| `test-results/` | Ảnh kiểm tra local; được bỏ qua bởi Git. |
| `.openai/hosting.json` | Danh tính Site và thư mục xuất bản đã cấu hình. |
| `dist/` | Kết quả của lần build gần nhất; có thể chưa chứa các thay đổi local mới. |

## Cấu hình và hành vi hiện tại

- Nội dung được sửa trong `src/config.js`; giao diện người nhận không có công cụ chỉnh sửa.
- `cakeMessage` tự chia dòng và chọn cỡ chữ theo cả chiều rộng/chiều cao mặt bánh. Giữ xuống dòng bằng `\n`, không cắt ở dòng thứ ba; bố trí trái tim ngoài vùng chữ. Đã xuất bản trong đợt GitHub Pages ngày 07/12/2026.
- `fire.duration` tính bằng giây và nhận mọi số dương, gồm số thập phân. Giá trị không hợp lệ dùng thời gian dự phòng 10 giây. Hiện người dùng đặt **1,5 giây**; lửa lan ngay từ frame đầu, không giữ cột lửa đứng yên trước khi lan.
- Chạm mặt bánh dùng đúng UV tại điểm chạm cho cả lớp mặt cháy và ngọn lửa. Enter/Space dùng vị trí ngày sinh nhật đã cấu hình. Đã bỏ cụm nút thắp lửa/bỏ qua hiệu ứng.
- Lửa áp dụng chuyển động đi lên, nhỏ dần và mờ dần trong video hướng dẫn hạt lửa (Reddit `4duucilkdh9d1`). Mô phỏng vẫn là thể tích 3D với 128 mẫu theo tia nhìn, nhiễu liên tục, độ lệch lấy mẫu cố định và bỏ qua vùng rỗng để giảm chi phí. Giới hạn tàn lửa 64 hạt tái sử dụng; chơi lại xóa toàn bộ. Mép lửa/giấy dùng chung GLSL; ánh sáng vàng cam tập trung quanh đường cháy và dao động nhẹ.
- Bánh xanh với kem trắng/nơ hồng được dựng bằng hình học 3D. Camera mặc định nhìn từ trên xuống và thấy toàn bộ bánh/đế; kéo ngang để xoay, kéo dọc để nghiêng. Đã bỏ nút phóng lịch. Ngày sinh nhật giữ một vòng đánh dấu.
- Viền kem giữ cùng hướng khi xoay quanh 360°, hàng dưới nằm trên đế; nơ nằm ngoài viền kem. Ánh sáng nền và đèn bù giúp màu xanh/hồng sáng tươi hơn ở cả mặt sau.
- Thẻ ngày, phong bì nhỏ, ngôi sao, chú thích và mũi tên có chuyển động CSS nhẹ. Phong bì dừng khi hover/focus/mở thư. `decorativeMotion: true` trong config bật các hiệu ứng được yêu cầu ở cả hai chế độ chuyển động của thiết bị; đặt `false` để tắt.
- `motionDurations` chỉnh thời gian mỗi vòng bằng giây cho từng chi tiết: `dateTag` (6), `envelope` (6), `star` (5,5), `annotation` (7), `arrow` (6). Tăng số để chậm hơn, giảm số để nhanh hơn; nhận mọi số hữu hạn lớn hơn 0. Thiếu/sai giá trị dùng mặc định riêng, không thay thời gian mở thư.
- Khởi động dùng trực tiếp đèn hemisphere/key/fill, không tạo RoomEnvironment/PMREM. Kem dùng độ chia 32×24, pixel ratio tối đa 1,5, PCF shadow; không có bước chờ chuyển động đưa bánh vào. Phép đo local ghi nhận khung hình bánh đầu từ khoảng 4,8 giây xuống khoảng 2 giây (trung vị 3 lần sau sửa).
- Chữ cạnh/dưới bánh và hướng dẫn theo trạng thái nằm trong `cakeAnnotation`, `cakeDescription`, `readyHint`, `dateHint`, `burningHint`, `revealedHint`, `fallbackHint` của config.
- Bấm phong bì để phóng lớn vào giữa trong khoảng 1,3 giây. Bấm dấu đỏ để mở nắp 0,8 giây; nắp mở xong giấy mới xuất hiện và trượt ra 1,65 giây, rồi mở rộng để đọc.
- Trang vừa viewport và không có thanh cuộn ngoài; thư dài cuộn bên trong thiệp, không hiện thanh cuộn.
- Chữ hiện lần lượt từ trái sang phải trong khoảng 3,5–12 giây tùy độ dài, giữ dấu tiếng Việt. Nút “Hiện toàn bộ” cho phép đọc ngay. Escape hoặc nút đóng hủy hiệu ứng và trả về bánh; đọc lại bắt đầu hiệu ứng từ đầu.
- Nhạc hiện tại: `/music/hpbd.m4a`, âm lượng `0.5`, có lặp. `music.enabled: true` thử phát ngay khi mở trang; nếu bị trình duyệt chặn, tự thử lại trong lần chạm/bấm/nhấn phím đầu tiên ở bất kỳ đâu. Nút nhạc không bị bật/tắt hai lần do xử lý tương tác toàn trang; chủ động tắt sẽ giữ tắt trong các thao tác sau.
- Chế độ giảm chuyển động giảm giấy mừng và chuyển cảnh phụ. Các chi tiết trang trí được yêu cầu dùng `decorativeMotion` riêng; tương tác chủ động vào bánh/phong bì vẫn chạy hiệu ứng.
- Nếu không khởi tạo được WebGL, bấm bánh minh họa để vẫn mở được quà và đọc lời chúc.

## Quy trình làm việc đã thống nhất

Lần cập nhật lời chúc mới nhất ngày 16/12/2026 đã được xuất bản từ source `35c6086`, commit `gh-pages` `8ecd69d`, workflow `49729925279` thành công. Build được đối chiếu khớp toàn bộ config người dùng; kiểm tra trực tiếp online bằng `test:production` đạt ở desktop và điện thoại giả lập, đủ bốn nội dung/chữ ký mới nhất, vuốt ngang, bánh/lửa/nhạc/chơi lại, không có lỗi JavaScript/shader/tài nguyên.

Đã xuất bản bản 16/12/2026 từ source `c39b53f` qua commit `gh-pages` `b79f5d2`. Workflow `49724522912` thành công; `test:production` kiểm tra trực tiếp link online đạt trên desktop và điện thoại giả lập: đúng mã tài nguyên bản mới, đủ bốn thiệp rời, đúng lời chúc/chữ ký, vuốt ngang cảm ứng và truy cập thiệp cuối, bánh/lửa/nhạc/chơi lại hoạt động, không có lỗi JavaScript/shader/tài nguyên.

Theo yêu cầu triển khai GitHub: repository `hungtvt2198/birthday-wish` dùng `main` cho source và `gh-pages` cho nội dung build. Giữ định danh Sites cũ để tham chiếu; lần triển khai này dùng GitHub Pages.

Đường link đã xuất bản và kiểm tra: **https://hungtvt2198.github.io/birthday-wish/**. Source: **https://github.com/hungtvt2198/birthday-wish**. Bản production dùng đường dẫn tài nguyên tương đối và tự ghép base cho nhạc; đã kiểm tra trực tiếp trên máy tính/điện thoại giả lập, không có lỗi 404.

Đợt phát hành ngày 07/12/2026 theo yêu cầu gồm chữ tự ngắt dòng, lửa 3D mới và nội dung hiện tại của Phương Anh. Bản production được kiểm tra lại dưới `/birthday-wish/` trên desktop/điện thoại giả lập trước khi đẩy lên `gh-pages`. `npm run test:production` đối chiếu đúng mã tài nguyên của bản build và kiểm tra bánh/lửa/thư/chơi lại/nhạc; có thể dùng `BIRTHDAY_TEST_URL` để kiểm tra link online sau triển khai.

Đã xuất bản source `410762d` qua commit `gh-pages` `1ad8c34`; GitHub Pages báo `built` và workflow thành công. Kiểm tra trực tiếp link online bằng `test:production` đạt ở cả desktop và điện thoại giả lập, đúng mã tài nguyên bản mới và không có lỗi JavaScript/shader/tài nguyên.

1. Sửa source và kiểm tra local.
2. Người dùng chạy `npm run dev` để xem kết quả và yêu cầu chỉnh tiếp.
3. Ghi mỗi đợt thay đổi vào `CHANGELOG.md`, ghi rõ phần nào còn ở local.
4. **Chỉ build và cập nhật bản online khi người dùng yêu cầu rõ ràng.**

Chạy từ đúng thư mục dự án:

```powershell
cd E:\Birthday\birthday-wish
npm run dev
```

Máy chủ local mặc định dùng `http://127.0.0.1:3000/`. Cổng 5173 thuộc dải Windows đang dành riêng trên máy hiện tại và không cho phép khởi tạo máy chủ.

Kiểm tra khi phù hợp với thay đổi:

```powershell
npm test
# Giữ npm run dev chạy ở terminal khác trước khi chạy lệnh dưới:
npm run test:browser
npm run test:fire
npm run test:autoplay
```

Mốc kiểm tra local ngày 07/12: **21 kiểm tra logic, 34 kiểm tra trình duyệt và bộ shader lửa WebGL đều đạt**. Kiểm tra lửa đo sự thay đổi hai khung liên tiếp, xác nhận góc xoay vẫn hiển thị lửa, cháy hoàn tất và chơi lại; chụp ảnh trên bánh ở desktop/khung điện thoại. Nhịp khung hình đo được trong Chrome desktop ở viewport 390×844: trung vị 16,7 ms, p90 16,8 ms; đây không phải phép đo GPU điện thoại thật. Chỉ dùng thời gian 10 giây trong bộ thử lửa để quan sát rõ; file config người dùng vẫn giữ 1,5 giây, được kiểm tra bởi bộ tương tác thường.

Đợt 07/12 còn bổ sung kiểm tra tự xuống dòng/cỡ chữ theo font Canvas thực tế, câu dài, dấu tiếng Việt và nhiều dòng chủ động. 9 kiểm tra autoplay đã đạt ở đợt trước; không thay đổi âm thanh trong đợt sửa lửa. Bộ trình duyệt kiểm tra bố cục, lịch, mở thư, motion, WebGL không khả dụng và nhạc lỗi. Kiểm tra điện thoại dùng giả lập Chrome; ảnh/metrics nằm trong `test-results/`. Xem `README.md` để biết cấu hình và các lệnh build khi cần.
