# Một điều ước dành riêng cho bạn

Website sinh nhật tương tác bằng JavaScript và Three.js. Trình tự: **bánh kem → xoay/chạm → đốt lớp lịch → lộ thông điệp → mở phong bì → đọc lời chúc**. Tất cả diễn ra trong cùng một trang.

## Chạy trên máy

Cần Node.js 22.12 trở lên hoặc bản Node.js mới hơn được Vite hỗ trợ.

```powershell
cd E:\Birthday\birthday-wish
npm install
npm run dev
```

Mở địa chỉ Local được in trong terminal. Để điện thoại cùng mạng LAN truy cập, chạy `npm run dev -- --host 0.0.0.0`, sau đó mở địa chỉ IP của máy tính với cổng được in. Windows có thể cần cho phép Node.js qua tường lửa của mạng riêng.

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
| `cakeMessage` | Chữ trên bánh sau khi cháy; nên dùng câu ngắn, có thể xuống dòng bằng `\n` |
| `letterTitle` | Tiêu đề trong thiệp                                                        |
| `wishes`      | Danh sách các đoạn lời chúc, mỗi đoạn là một chuỗi                         |
| `closing`     | Lời kết phía trên chữ ký                                                   |

Nội dung được đặt bằng `textContent`, nên dấu ngoặc hoặc thẻ HTML trong lời chúc chỉ được hiển thị như văn bản. Không cần viết HTML.

Trang người nhận không có giao diện chỉnh sửa. Đây là website tĩnh: người có kỹ năng vẫn có thể đọc nội dung từ source đã tải xuống; không đặt mật khẩu hay dữ liệu bí mật trong cấu hình. Hiệu ứng chỉ giấu nội dung trong giao diện cho đến đúng bước.

## Chỉnh thời gian cháy

Trong `src/config.js`, sửa `fire.duration` (giây). Mặc định là **10 giây**, có thể đặt từ 8 đến 40 giây. Hiệu ứng có ngọn lửa khởi đầu cao, dải lửa lan dần trên lớp lịch và phần lửa tắt ở cuối. Phong bì chỉ xuất hiện sau khi toàn bộ hiệu ứng hoàn tất.

Lửa được dựng bằng một thể tích 3D có trường mật độ biến đổi theo thời gian, lõi trắng vàng và viền cam, dựa trên video tham chiếu. Bấm “Thắp lửa” hoặc chạm bánh là chủ động xem hiệu ứng đầy đủ, kể cả khi hệ điều hành bật giảm chuyển động. Khi đó trang có thêm lựa chọn “Mở quà không hiệu ứng”. Trong lúc cháy luôn có nút “Bỏ qua hiệu ứng”.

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

`enabled: true` cho phép bắt đầu nhạc sau tương tác đầu tiên với bánh. `false` để người nhận chủ động bật bằng nút nhạc. Nút bật/tắt luôn hiện. Nhạc không tự phát khi vừa tải trang, do chính sách trình duyệt.

Bản hiện tại dùng file AAC `public/music/hpbd.m4a` do bạn chọn, với đường dẫn `/music/hpbd.m4a` và âm lượng `0.5`. Không đặt đường dẫn ổ đĩa như `E:\Birthday\...` vào `music.src`, vì trình duyệt của người nhận không truy cập được ổ đĩa máy bạn.

Để `src: ''` dùng giai điệu nhẹ được tổng hợp bằng Web Audio; không cần file nhạc hoặc dịch vụ ngoài. Chơi lại phần quà giữ nguyên lựa chọn bật/tắt nhạc và không phát thêm một bản nhạc khác. Nếu MP3 thiếu hoặc bị chặn, trang có thông báo và người nhận vẫn mở quà bình thường.

## Build và đưa lên hosting

```powershell
npm run build
npm run preview
```

Thư mục **`dist/`** là website đã build. Có thể dùng hosting tĩnh phục vụ tại gốc domain, hỗ trợ HTTPS và các tệp JS/CSS/font/MP3. Không mở `index.html` bằng `file://`; hãy dùng máy chủ web.

Sau khi đổi cấu hình hoặc nhạc, chạy build và triển khai lại `dist/`. `.openai/hosting.json` chứa ID của Site đã đăng ký cho dự án này; không tạo Site khác khi cập nhật cùng dự án. Site mới dùng chế độ riêng tư mặc định, chưa dành cho người nhận bên ngoài cho tới khi chủ sở hữu thay đổi quyền chia sẻ trong Sites.

## Tương tác và khả năng truy cập

- Bánh là vật thể Three.js có thân, đế, viền kem và các chi tiết bằng hình học 3D. Kéo ngang để xoay 360°, kéo dọc để thay đổi góc nhìn; hoặc focus vào bánh rồi dùng bốn phím mũi tên. Có thể cuộn trang ở ngoài vùng bánh.
- Chạm mặt bánh, nhấn Enter/Space khi focus bánh, hoặc bấm “Thắp điều bất ngờ”.
- Sau khi cháy xong, chạm phong bì để mở thiệp. Escape hoặc nút đóng để quay lại bánh; có thể mở phong bì lại để đọc lại.
- “Chơi lại” khôi phục bánh và ẩn phong bì cho đến lần đốt tiếp theo.
- Khi bật giảm chuyển động ở hệ điều hành, trang bỏ giấy mừng và chuyển cảnh mạnh; người nhận chủ động chọn xem lửa 10 giây hoặc mở quà không hiệu ứng. Nếu bật giảm chuyển động trong lúc đang cháy, trang dừng lửa và mở thông điệp.
- Nếu trình duyệt không có WebGL, một bánh minh họa thay thế vẫn cho phép mở thông điệp và thiệp bằng nút.
- Không cần cấp quyền micro, camera hay cảm biến.

## Kiểm tra

```powershell
npm test
npm run build
# Mở npm run dev ở một terminal khác rồi chạy:
npm run test:browser
```

Kiểm tra trình duyệt dùng Chrome cài sẵn cùng Playwright, bao gồm máy tính, điện thoại, bàn phím, chơi lại giữa lúc cháy, giảm chuyển động, WebGL không khả dụng và MP3 thiếu. Ảnh kiểm tra lưu trong `test-results/` (không xuất bản). Kiểm tra tự động điện thoại là giả lập Chromium, không thay thế kiểm tra trên thiết bị iOS/Android thật.

## Tài nguyên

Bánh được dựng bằng hình học 3D và texture canvas, dựa trên đặc điểm quan sát trong video người dùng cung cấp. Video không được nhúng hay xuất bản. Phông chữ Be Vietnam Pro và Playfair Display được lưu trong `public/fonts/` cùng giấy phép SIL Open Font License. Không có theo dõi người dùng hoặc kết nối dịch vụ nhạc bên ngoài.
