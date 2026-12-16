# Một điều ước dành riêng cho bạn

Website sinh nhật tương tác bằng JavaScript và Three.js. Trình tự: **bánh kem → xoay/chạm → đốt lớp lịch → lộ thông điệp → mở phong bì → đọc lời chúc**. Tất cả diễn ra trong cùng một trang.

## Chạy trên máy

Cần Node.js 22.12 trở lên hoặc bản Node.js mới hơn được Vite hỗ trợ.

```powershell
cd E:\Birthday\birthday-wish
npm install
npm run dev
```

Mở địa chỉ Local được in trong terminal, mặc định là `http://127.0.0.1:3000/`. Dự án dùng cổng 3000 vì Windows trên máy hiện tại dành riêng dải 5166–5265, khiến cổng Vite mặc định 5173 báo `EACCES`. Nếu cần đổi cổng tiếp, chạy `npm run dev -- --port 3001`. Khi kiểm tra trình duyệt trên cổng khác, đặt biến `BIRTHDAY_TEST_URL` theo địa chỉ Local trước khi chạy `npm run test:browser`.

Để điện thoại cùng mạng LAN truy cập, chạy `npm run dev -- --host 0.0.0.0`, sau đó mở địa chỉ IP của máy tính với cổng được in. Windows có thể cần cho phép Node.js qua tường lửa của mạng riêng.

## Đổi tên và lời chúc

Sửa **`src/config.js`**. Các nội dung hiện tại là mẫu để bạn thay:

| Thuộc tính    | Nội dung                                                                   |
| ------------- | -------------------------------------------------------------------------- |
| `recipient`   | Tên người nhận                                                             |
| `sender`      | Tên người gửi, xuất hiện trong thiệp                                       |
| `birthday`    | Ngày sinh nhật dạng `YYYY-MM-DD`, ví dụ `2026-12-04`                       |
| `intro`       | Câu dẫn đầu trang                                                          |
| `headline`    | Tiêu đề trang; `\n` để xuống dòng                                          |
| `invitation`  | Mô tả ngắn dưới tiêu đề                                                    |
| `cakeMessage` | Chữ trên bánh sau khi cháy; tự xuống dòng và chọn cỡ chữ theo nội dung. Dùng `\n` nếu muốn chủ động ngắt dòng. |
| `decorativeMotion` | `true` bật motion thẻ ngày/phong bì/ngôi sao/chú thích; `false` tắt. |
| `motionDurations` | Thời gian mỗi vòng motion (giây) cho từng chi tiết: `dateTag`, `envelope`, `star`, `annotation`, `arrow`. |
| `cakeAnnotation` | Chú thích viết tay bên cạnh bánh; dùng `\n` để xuống dòng. |
| `cakeDescription` | Dòng mô tả phía dưới bánh. |
| `readyHint`, `burningHint`, `revealedHint` | Hướng dẫn trước, trong và sau khi cháy. |
| `dateHint` | Hướng dẫn khi trỏ vào ngày; `{day}` và `{month}` tự thay bằng ngày/tháng. |
| `fallbackHint` | Hướng dẫn khi không dùng được WebGL. |
| `letterTitle` | Tiêu đề trong thiệp                                                        |
| `wishes`      | Danh sách các đoạn lời chúc, mỗi đoạn là một chuỗi                         |
| `closing`     | Lời kết phía trên chữ ký                                                   |
| `additionalLetters` | Các thiệp bổ sung, mỗi thiệp có `sender` và `wishes` (mảng các đoạn lời chúc). Có thể thêm `title`, `closing` riêng. |

Nội dung được đặt bằng `textContent`, nên dấu ngoặc hoặc thẻ HTML trong lời chúc chỉ được hiển thị như văn bản. Không cần viết HTML.

Sau khi bánh cháy xong, bấm một phong bì chung rồi dấu đỏ để mở **đồng thời 4 thiệp rời**: thiệp gốc và ba thiệp từ Mie, Maria Hoàn Trâm, Uyên Chun. Mỗi thiệp có nền giấy, viền, bóng và chuyển động bay ra riêng; không có khung vuông chung. Màn hình rộng đặt cả bốn cạnh nhau theo một hàng; điện thoại giữ thiệp đủ lớn để đọc và vuốt ngang xem các thiệp còn lại. Chữ hiện từ trái sang phải song song trên từng thiệp; “Hiện toàn bộ” áp dụng cho cả bốn. Thiệp dài cuộn dọc riêng; mở lại về thiệp đầu và đầu mỗi nội dung. Thiệp gốc dùng `letterTitle`, `wishes`, `closing`, `sender`; ba thiệp mới ở `additionalLetters`, hỗ trợ `title` và `closing` riêng.

Chữ trên mặt bánh tự chia dòng theo từ, cân đối chiều dài từng dòng và chọn cỡ chữ để vừa vùng trống. Ví dụ `Happy Birthday, Phương Anh!` có thể tự chia lời chúc/tên thành hai dòng lớn hơn. Không còn giới hạn cắt nội dung sau 3 dòng; `\n` chủ động vẫn được giữ. Đoạn quá dài sẽ cần chữ nhỏ hơn để vừa mặt bánh.

Để chỉnh tốc độ motion, sửa `motionDurations` trong `src/config.js`. **Tăng số để chuyển động chậm hơn; giảm số để nhanh hơn.** Các số đều là giây cho một vòng, nhận cả số thập phân lớn hơn 0. Giá trị thiếu/không hợp lệ dùng tốc độ mặc định của chi tiết đó. `envelope` điều chỉnh phong bì nhỏ đung đưa, thời gian mở thư giữ nguyên.

Một vòng gồm đi rồi quay lại; thay thời gian không thay biên độ nghiêng/nổi. Ví dụ thẻ ngày 15 giây sẽ chậm hơn 2,5 lần so với 6 giây. Lưu file bằng Ctrl+S và xem đúng địa chỉ Local của `npm run dev`; nếu tab còn giữ bản cũ, nhấn Ctrl+F5. Phong bì dừng khi đang rê chuột/focus nên hãy đưa chuột ra ngoài để quan sát tốc độ đung đưa.

Trang người nhận không có giao diện chỉnh sửa. Đây là website tĩnh: người có kỹ năng vẫn có thể đọc nội dung từ source đã tải xuống; không đặt mật khẩu hay dữ liệu bí mật trong cấu hình. Hiệu ứng chỉ giấu nội dung trong giao diện cho đến đúng bước.

## Chỉnh thời gian cháy

Trong `src/config.js`, sửa `fire.duration` (giây). Mọi số dương đều được áp dụng đúng, ví dụ `2` là 2 giây, `0.5` là nửa giây, `20` là 20 giây; không có giới hạn tối thiểu/tối đa ngầm. Giá trị không hợp lệ hoặc không dương dùng thời gian dự phòng 10 giây. Hiệu ứng có ngọn lửa khởi đầu cao, dải lửa lan dần trên lớp lịch và phần lửa tắt ở cuối. Phong bì chỉ xuất hiện sau khi toàn bộ hiệu ứng hoàn tất.

Lửa được dựng bằng thể tích 3D, lõi vàng sáng và viền cam mềm. Chuyển động khí nóng đi lên và tàn lửa nhỏ dần/mờ dần áp dụng nguyên lý trong video hướng dẫn hạt lửa. Lửa và giấy dùng chung đường mép cháy, bắt đầu từ đúng điểm chạm. Shader dùng 128 mẫu theo tia nhìn với độ lệch cố định để giảm sọc và nhiễu nhấp nháy, bỏ qua vùng rỗng trước khi tính nhiễu 3D. Tàn lửa dùng tối đa 64 hạt tái sử dụng, được xóa khi chơi lại.

Bấm vào ngày hoặc mặt bánh để thắp lửa; hoặc focus bánh rồi nhấn Enter/Space. Lửa phực lên và lan ngay từ khung hình đầu, cột lửa khởi đầu giảm trong tối đa 0,28 giây. Thời gian cháy tổng vẫn lấy từ `fire.duration`. Các nút thắp/bỏ qua hiệu ứng đã được loại bỏ theo yêu cầu.

## Đặt nhạc nền MP3

1. Đặt file nhạc của bạn vào `public/music/birthday.mp3`.
2. Trong `src/config.js`, đặt:

```js
music: {
  enabled: true,
  src: '/music/birthday.mp3',
  volume: 0.25,
  loop: true,
},
```

`enabled: true` thử phát nhạc ngay khi mở trang. Nếu trình duyệt chặn tự phát có tiếng, trang tự thử lại ở lần chạm/bấm hoặc nhấn phím đầu tiên ở bất kỳ đâu; không cần bấm nút nhạc riêng. Đây là giới hạn của trình duyệt, website không thể bảo đảm phát có tiếng khi chưa tương tác trên mọi máy. `false` để người nhận chủ động bật bằng nút nhạc. Nút bật/tắt luôn hiện; nếu người xem chủ động tắt, các thao tác sau không tự bật lại.

Bản hiện tại dùng file AAC `public/music/hpbd.m4a` do bạn chọn, với đường dẫn `/music/hpbd.m4a` và âm lượng `0.5`. Không đặt đường dẫn ổ đĩa như `E:\Birthday\...` vào `music.src`, vì trình duyệt của người nhận không truy cập được ổ đĩa máy bạn.

Để `src: ''` dùng giai điệu nhẹ được tổng hợp bằng Web Audio; không cần file nhạc hoặc dịch vụ ngoài. Chơi lại phần quà giữ nguyên lựa chọn bật/tắt nhạc và không phát thêm một bản nhạc khác. Nếu file thiếu hoặc phát lỗi, trang có thông báo và người nhận vẫn mở quà bình thường. Việc trình duyệt chặn tự phát chưa được coi là lỗi file nhạc.

## Build và đưa lên hosting

Website hiện tại: **https://hungtvt2198.github.io/birthday-wish/**. Mã nguồn: **https://github.com/hungtvt2198/birthday-wish**.

Bản online cập nhật ngày **16/12/2026** gồm bốn thiệp rời cùng xuất hiện từ một phong bì, vuốt ngang trên điện thoại và nội dung hiện tại trong config; đã kiểm tra trực tiếp trên desktop/điện thoại giả lập sau khi GitHub Pages xuất bản, gồm đủ lời chúc/chữ ký, cảm ứng, nhạc và chơi lại.

Đợt triển khai GitHub sử dụng repository `hungtvt2198/birthday-wish`: nhánh `main` lưu source, nhánh `gh-pages` chứa nội dung đã build trong `dist/` cùng `.nojekyll`. GitHub Pages phục vụ từ gốc nhánh `gh-pages`. Chỉ cập nhật bản build online khi người dùng yêu cầu.

`vite.config.js` dùng `base: './'` để tài nguyên chạy được dưới đường dẫn dự án như `/birthday-wish/`. Đường dẫn nhạc `/music/...` trong config được tự ghép với base khi chạy, nên giữ nguyên cách chỉnh nhạc hiện tại.

```powershell
npm run build
npm run preview
```

Thư mục **`dist/`** là website đã build. Có thể dùng hosting tĩnh phục vụ tại gốc domain, hỗ trợ HTTPS và các tệp JS/CSS/font/MP3. Không mở `index.html` bằng `file://`; hãy dùng máy chủ web.

Sau khi đổi cấu hình hoặc nhạc, chạy build và triển khai lại `dist/`. `.openai/hosting.json` chứa ID của Site đã đăng ký cho dự án này; không tạo Site khác khi cập nhật cùng dự án. Site mới dùng chế độ riêng tư mặc định, chưa dành cho người nhận bên ngoài cho tới khi chủ sở hữu thay đổi quyền chia sẻ trong Sites.

## Tương tác và khả năng truy cập

- Bánh là vật thể Three.js có thân xanh nhạt, hai lớp viền kem trắng, dây kem rủ, nơ và dải lụa hồng 3D theo ảnh tham chiếu. Kéo ngang để xoay 360°, kéo dọc để thay đổi góc nhìn; hoặc focus vào bánh rồi dùng bốn phím mũi tên. Góc nhìn đầu tiên hướng từ trên xuống và thấy toàn bộ bánh/đế, không có nút phóng lịch.
- Bánh xuất hiện ngay ở góc nhìn hoàn chỉnh sau khi dựng xong khung hình đầu; đã bỏ hiệu ứng đưa bánh vào và bước tạo bản đồ phản xạ nặng lúc tải. Mô hình kem và độ phân giải canvas được tối ưu để giảm thời gian khởi động.
- Trang co theo chiều cao màn hình và không có thanh cuộn ngoài. Thư dài vẫn có thể cuộn bên trong thiệp, thanh cuộn được ẩn.
- Thẻ ngày, phong bì, ngôi sao và chú thích có chuyển động nhẹ. Phong bì tạm dừng khi rê chuột hoặc focus để dễ bấm. `decorativeMotion: true` trong `src/config.js` bật các hiệu ứng này theo yêu cầu, kể cả khi thiết bị báo giảm chuyển động; đặt `false` để tắt.
- Khi rê chuột, ngày đang trỏ vào được đánh dấu trên mặt bánh và hiện dưới bánh. Chạm mặt bánh: lửa và lớp giấy cháy bắt đầu từ đúng điểm chạm, kể cả sau khi xoay hoặc nghiêng bánh. Enter/Space dùng vị trí ngày sinh nhật trong cấu hình.
- Sau khi cháy xong, bấm phong bì: phong bì từ từ to lên và di chuyển vào giữa màn hình. Bấm dấu đỏ để mở nắp trong 0,8 giây; nắp mở xong giấy mới xuất hiện và trượt ra trong 1,65 giây, rồi mở rộng thành lá thư. Chữ hiện từ trái sang phải; bấm “Hiện toàn bộ” để đọc ngay. Escape hoặc nút đóng hủy phần mở đang diễn ra và quay về bánh; mở lại bắt đầu từ đầu.
- “Chơi lại” khôi phục bánh và ẩn phong bì cho đến lần đốt tiếp theo.
- Khi bật giảm chuyển động ở hệ điều hành, trang bỏ giấy mừng và chuyển cảnh phụ; motion của thẻ ngày/phong bì/ngôi sao/chú thích dùng cấu hình `decorativeMotion` riêng. Thao tác chủ động vào bánh/phong bì vẫn có hiệu ứng. Nếu bật giảm chuyển động trong lúc đang cháy, trang dừng lửa và mở thông điệp.
- Nếu trình duyệt không có WebGL, bấm vào bánh minh họa thay thế để mở thông điệp và thiệp.
- Không cần cấp quyền micro, camera hay cảm biến.

## Kiểm tra

```powershell
npm test
npm run build
# Mở npm run dev ở một terminal khác rồi chạy:
npm run test:browser
# Kiểm tra mở đồng thời 4 thiệp, chữ chạy song song, cuộn riêng và mở lại:
npm run test:letters
# Kiểm tra riêng shader lửa WebGL, chuyển động, xoay, chơi lại và ảnh desktop/mobile:
npm run test:fire
# Kiểm tra bản build dưới /birthday-wish/ (preview cổng 3001 với --base=/birthday-wish/):
npm run test:production
# Có thể đặt BIRTHDAY_TEST_URL thành địa chỉ GitHub Pages để kiểm tra sau deploy.
# Kiểm tra riêng tự phát, bị chặn, tương tác đầu tiên và tắt thủ công:
npm run test:autoplay
```

Kiểm tra trình duyệt dùng Chrome cài sẵn cùng Playwright, bao gồm máy tính, điện thoại, bàn phím, chơi lại giữa lúc cháy, giảm chuyển động, WebGL không khả dụng và MP3 thiếu. Ảnh kiểm tra lưu trong `test-results/` (không xuất bản). Kiểm tra tự động điện thoại là giả lập Chromium, không thay thế kiểm tra trên thiết bị iOS/Android thật.

## Tài nguyên

Bánh được dựng bằng hình học 3D và texture canvas, dựa trên đặc điểm quan sát trong video người dùng cung cấp. Video không được nhúng hay xuất bản. Phông chữ Be Vietnam Pro và Playfair Display được lưu trong `public/fonts/` cùng giấy phép SIL Open Font License. Không có theo dõi người dùng hoặc kết nối dịch vụ nhạc bên ngoài.
