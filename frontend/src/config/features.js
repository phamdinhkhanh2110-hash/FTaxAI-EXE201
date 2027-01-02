/**
 * Bật/tắt các chức năng giao diện.
 * false = ẩn khỏi màn hình vì backend MVP chưa hỗ trợ (giữ nguyên code để bật lại sau).
 */
export const FEATURES = {
  attachments: false,      // đính kèm tệp
  voice: false,            // nhập bằng giọng nói
  textLookupButton: false, // nút "Tra cứu văn bản" trong ô nhập
  chatModes: false,        // chọn chế độ Chuyên sâu / Nhanh
  temporaryChat: false,    // chat tạm thời (không lưu lịch sử)
  editMessage: false,      // sửa câu hỏi đã gửi
  regenerate: false,       // tạo lại câu trả lời
  share: false,            // chia sẻ cuộc trò chuyện
  feedback: false,         // nút 👍/👎 (cần API lưu đánh giá)
  upgrade: false,          // nâng cấp gói Plus
  library: false,          // Thư viện văn bản, Khám phá công cụ thuế
  pinnedTools: false,      // công cụ ghim ở sidebar
  projects: false,         // dự án ở sidebar
};

export default FEATURES;
