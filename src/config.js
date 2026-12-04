// Chỉ cần sửa nội dung trong file này, rồi chạy npm run build.
// Đây là nội dung mẫu. Thay tên, ngày và lời chúc theo ý bạn.
export const config = {
  recipient: "Bạn yêu quý",
  sender: "Một người luôn thương bạn",
  birthday: "2026-12-04", // YYYY-MM-DD, dùng để vẽ lịch trên mặt bánh.
  intro: "Hôm nay, có một điều thật đặc biệt.",
  headline: "Một điều ước\ndành riêng cho bạn.",
  invitation: "Một chiếc bánh nhỏ, một chút bất ngờ,\nvà rất nhiều thương yêu.",
  cakeMessage: "I love you",
  letterTitle: "Mừng ngày bạn đến với thế giới.",
  wishes: [
    "Chúc bạn một tuổi mới thật dịu dàng. Có những buổi sáng thức dậy với một nụ cười, những ngày bình yên và những điều nhỏ bé khiến trái tim thấy ấm.",
    "Mong những điều bạn ấp ủ sẽ dần thành hiện thực. Mong bạn luôn đủ can đảm để đi về phía mình yêu, và đủ yêu thương để biết rằng mình chưa bao giờ đơn độc.",
    "Cảm ơn vì đã có mặt trên thế giới này. Hôm nay và cả những ngày sau nữa, hãy luôn hạnh phúc theo cách của riêng bạn nhé.",
  ],
  closing: "Gửi bạn tất cả những điều tốt lành,",
  fire: {
    duration: 14, // Thời gian cháy (giây), từ 8 đến 40. Tăng để lửa cháy chậm hơn.
  },
  music: {
    enabled: true, // false: không tự phát sau tương tác, vẫn bật được bằng nút nhạc.
    src: "E:\\Birthday\\hpbd.m4a", // Ví dụ '/music/birthday.mp3'. Để trống: giai điệu nhẹ tạo bằng Web Audio.
    volume: 0.5, // Từ 0 đến 1.
    loop: true,
  },
};
