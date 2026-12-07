// Sửa nội dung trong file này rồi xem bằng npm run dev. Chỉ build khi cần đưa lên online.
// Đây là nội dung mẫu. Thay tên, ngày và lời chúc theo ý bạn.
export const config = {
  recipient: "Phương Anh",
  sender: "",
  birthday: "2026-12-16", // YYYY-MM-DD, dùng để vẽ lịch trên mặt bánh.
  intro: "Hôm nay, là một ngày rất đặc biệt.",
  headline: "Một điều ước\ndành riêng cho bạn.",
  invitation: "Một chiếc bánh nhỏ, một chút bất ngờ,\nvà rất nhiều niềm vui.",
  cakeMessage: "Happy Birthday, Phương Anh!",
  decorativeMotion: true, // Motion nhẹ cho thẻ ngày, phong bì, ngôi sao và chú thích. false để tắt.
  // Giây cho một vòng đi rồi quay lại (số > 0). Tăng số = CHẬM hơn; giảm số = NHANH hơn.
  motionDurations: {
    dateTag: 3, // Thẻ ngày sinh nhật.
    envelope: 4, // Phong bì nhỏ đung đưa (không phải thời gian mở thư).
    star: 3.5, // Ngôi sao trang trí.
    annotation: 5, // Dòng chú thích viết tay cạnh bánh.
    arrow: 4, // Mũi tên cạnh chú thích.
  },
  // Các dòng chữ bên cạnh và phía dưới bánh (\n để xuống dòng).
  cakeAnnotation: "được làm bằng\nthật nhiều thương yêu",
  cakeDescription: "Một chiếc bánh. Một điều bất ngờ. Chỉ dành cho bạn.",
  readyHint: "Chạm vào một ngày trên lịch · Kéo để xoay bánh",
  dateHint: "Ngày {day} tháng {month} · Chạm để thắp lửa tại đây",
  burningHint: "Một điều ước đang được thắp lên…",
  revealedHint: "Bí mật đã được bật mí. Còn một lá thư đang chờ bạn.",
  fallbackHint: "Chạm vào bánh để khám phá bí mật.",
  letterTitle: "Hôm nay là ngày dành riêng cho bạn",
  wishes: [
    "Chúc bạn tuổi mới có thật nhiều niềm vui, nhiều trải nghiệm đáng nhớ và ít đi những chuyện phải suy nghĩ. Mong mỗi ngày trôi qua đều có ít nhất một điều khiến bạn mỉm cười.",
    "Hy vọng những dự định của bạn sẽ từng bước trở thành hiện thực. Dù đôi lúc mọi chuyện không như mong muốn, hãy cứ tự tin, kiên trì và sống hết mình với những điều bạn yêu thích nhé.",
    "Mong rằng tuổi mới sẽ mang đến cho bạn thật nhiều điều tốt đẹp, gặp được những người tử tế và có thêm nhiều kỷ niệm đáng nhớ. Happy birthday 🎂"
  ],
  closing: "Gửi bạn tất cả những điều tốt lành.",
  fire: {
    duration: 1.5, // Thời gian cháy (giây), nhận mọi số dương. Tăng để cháy chậm hơn.
  },
  music: {
    enabled: true, // Tự phát khi mở trang; nếu bị chặn, thử lại khi chạm/bấm đầu tiên. false để bật thủ công.
    src: "/music/hpbd.m4a", // File trong public/music/. Để trống: giai điệu nhẹ tạo bằng Web Audio.
    volume: 0.5, // Từ 0 đến 1.
    loop: true,
  },
};
