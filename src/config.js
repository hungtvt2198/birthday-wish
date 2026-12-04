// Sửa nội dung trong file này rồi xem bằng npm run dev. Chỉ build khi cần đưa lên online.
// Đây là nội dung mẫu. Thay tên, ngày và lời chúc theo ý bạn.
export const config = {
  recipient: "Bé yêu ❤️",
  sender: "Một anh chàng luôn yêu em",
  birthday: "2026-12-04", // YYYY-MM-DD, dùng để vẽ lịch trên mặt bánh.
  intro: "Hôm nay, là một ngày rất đặc biệt.",
  headline: "Một điều ước\ndành riêng cho em.",
  invitation: "Một chiếc bánh nhỏ, một chút bất ngờ,\nvà rất nhiều yêu thương.",
  cakeMessage: "I love you",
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
  cakeDescription: "Một chiếc bánh. Một điều bất ngờ. Chỉ dành cho em.",
  readyHint: "Chạm vào một ngày trên lịch · Kéo để xoay bánh",
  dateHint: "Ngày {day} tháng {month} · Chạm để thắp lửa tại đây",
  burningHint: "Một điều ước đang được thắp lên…",
  revealedHint: "Bí mật đã được bật mí. Còn một lá thư đang chờ em.",
  fallbackHint: "Chạm vào bánh để khám phá bí mật.",
  letterTitle: "Mừng ngày em đến với thế giới.",
  wishes: [
    "Chúc em một tuổi mới thật dịu dàng. Có những buổi sáng thức dậy với một nụ cười, những ngày bình yên và những điều nhỏ bé khiến trái tim thấy ấm áp.",
    "Mong những điều em ấp ủ sẽ dần thành hiện thực. Mong em luôn đủ can đảm để đi về phía trước, và đủ yêu thương để biết rằng mình chưa bao giờ đơn độc.",
    "Cảm ơn vì đã có mặt trên thế giới này. Hôm nay và cả những ngày sau nữa, hãy luôn hạnh phúc theo cách của riêng em nhé.",
  ],
  closing: "Gửi em tất cả những điều tốt lành, I love you ❤️ .",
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
