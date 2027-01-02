/**
 * Dữ liệu tĩnh cho tính năng Trò chuyện (Chat).
 * mockCurrentUser, mockQuickPrompts... vẫn đang dùng; mockConversations, mockCitations KHÔNG còn dùng
 * (dữ liệu thật lấy từ backend qua chatService), giữ lại làm dữ liệu mẫu tham khảo.
 * Tách biệt hoàn toàn khỏi View để tuân thủ kiến trúc MVC + Service Pattern.
 */

export const mockCurrentUser = {
  name: 'Khách',
  initials: 'K',
  plan: 'Gói Miễn phí',
  avatarUrl: null,
};

export const mockChatModes = [
  {
    id: 'deep',
    name: 'FTaxAI Chuyên sâu',
    badge: 'Khuyên dùng',
    description: 'Phân tích kỹ lưỡng, đối chiếu văn bản pháp luật chi tiết',
  },
  {
    id: 'fast',
    name: 'FTaxAI Nhanh',
    badge: 'Tốc độ',
    description: 'Trả lời nhanh gọn, tóm tắt các căn cứ cốt lõi',
  },
];

export const mockSidebarNav = {
  mainActions: [
    { id: 'new-chat', label: 'Cuộc trò chuyện mới', icon: 'SquarePen', action: 'NEW_CHAT' },
    { id: 'search-chat', label: 'Tìm kiếm cuộc trò chuyện', icon: 'Search', action: 'SEARCH' },
    { id: 'library', label: 'Thư viện văn bản', icon: 'BookOpen', href: '#thu-vien' },
    { id: 'explore-tools', label: 'Khám phá công cụ thuế', icon: 'LayoutGrid', href: '#cong-cu' },
  ],
  pinnedTools: [
    { id: 'tool-tncn', label: 'Tính thuế TNCN', icon: 'Calculator' },
    { id: 'tool-invoice', label: 'Kiểm tra hóa đơn', icon: 'FileCheck2' },
  ],
  projects: [
    { id: 'proj-1', name: 'Công ty Minh An – QT 2025' },
    { id: 'proj-2', name: 'Hộ KD Tạp hóa Bình An' },
  ],
  historyGroups: [
    {
      groupTitle: 'Hôm nay',
      items: [
        { id: 'chat-1', title: 'Thuế TNCN lương 30 triệu' },
        { id: 'chat-2', title: 'Hóa đơn điện tử sai MST người...' },
      ],
    },
    {
      groupTitle: '7 ngày trước',
      items: [
        { id: 'chat-3', title: 'Quyết toán thuế TNCN năm 2025' },
        { id: 'chat-4', title: 'Thuế khoán hộ kinh doanh online' },
        { id: 'chat-5', title: 'Hoàn thuế GTGT hàng xuất khẩu' },
      ],
    },
    {
      groupTitle: '30 ngày trước',
      items: [
        { id: 'chat-6', title: 'Đăng ký người phụ thuộc' },
        { id: 'chat-7', title: 'Thuế cho thuê nhà năm 2026' },
      ],
    },
  ],
};

export const mockQuickPrompts = [
  { id: 'qp-1', label: 'Ngưỡng doanh thu', icon: 'Store', prompt: 'Bán tạp hóa doanh thu bao nhiêu thì phải nộp thuế?' },
  { id: 'qp-2', label: 'Bán hàng online', icon: 'FileCheck2', prompt: 'Bán hàng online trên Shopee, TikTok có phải nộp thuế không?' },
  { id: 'qp-3', label: 'Khai thuế', icon: 'FileText', prompt: 'Hộ kinh doanh khai thuế theo quý hay theo tháng?' },
  { id: 'qp-4', label: 'Tính thuế', icon: 'Calculator', prompt: 'Quán ăn doanh thu 1,5 tỷ một năm thì nộp bao nhiêu thuế?' },
];

// Chưa có hồ sơ thuế của người dùng → không hiển thị
export const mockTaxProfileNotice = null;

export const mockCitations = [
  {
    id: 'src-1',
    law: 'Luật Thuế thu nhập cá nhân 2025',
    article: 'Điều 9: Biểu thuế lũy tiến từng phần',
    excerpt: 'Bậc 1: phần thu nhập tính thuế/tháng đến 10 triệu đồng, thuế suất 5%... Bậc 5: phần trên 100 triệu đồng, thuế suất 35%.',
    link: '#thu-vien',
  },
  {
    id: 'src-2',
    law: 'Nghị quyết 110/2025/UBTVQH15',
    article: 'Điều 1: Mức giảm trừ gia cảnh',
    excerpt: 'Mức giảm trừ đối với đối tượng nộp thuế là 15,5 triệu đồng/tháng (186 triệu đồng/năm); mỗi người phụ thuộc là 6,2 triệu đồng/tháng...',
    link: '#thu-vien',
  },
  {
    id: 'src-3',
    law: 'Luật Bảo hiểm xã hội 2024 và văn bản liên quan',
    article: 'Tỷ lệ đóng bảo hiểm của người lao động',
    excerpt: 'Người lao động đóng 8% BHXH, 1,5% BHYT và 1% BHTN trên tiền lương tháng làm căn cứ đóng bảo hiểm.',
    link: '#thu-vien',
  },
];

export const mockConversations = {
  'chat-1': {
    id: 'chat-1',
    title: 'Thuế TNCN lương 30 triệu',
    messages: [
      {
        id: 'msg-1',
        sender: 'user',
        timestamp: '10:24',
        content: 'Lương gross của mình là 30 triệu/tháng, có 1 người phụ thuộc. Năm 2026 mình phải nộp thuế TNCN bao nhiêu mỗi tháng?',
        attachments: [
          {
            id: 'att-1',
            name: 'bang-luong-thang-9-2026.xlsx',
            type: 'spreadsheet',
            size: '38 KB',
          },
        ],
      },
      {
        id: 'msg-2',
        sender: 'assistant',
        timestamp: '10:24',
        searchSteps: {
          title: 'Đã tra cứu 3 văn bản pháp luật',
          duration: '8 giây',
          steps: [
            'Phân tích câu hỏi: Thuế TNCN từ tiền lương, 1 người phụ thuộc',
            'Đọc tệp bang-luong-thang-9-2026.xlsx → Lương gross 30.000.000đ',
            'Đối chiếu Luật Thuế TNCN 2025 (Điều 9) và Nghị quyết 110/2025/UBTVQH15',
            'Đang tính số thuế phải nộp...',
          ],
        },
        summary: 'Với lương gross 30.000.000đ/tháng và 1 người phụ thuộc, số thuế TNCN bạn phải nộp năm 2026 là khoảng 257.500đ/tháng (≈ 3.090.000đ/năm). Cách tính cụ thể:',
        breakdownSteps: [
          {
            stepIndex: 1,
            title: 'Trừ các khoản bảo hiểm bắt buộc (10,5%)',
            formula: 'BHXH 8% + BHYT 1,5% + BHTN 1% = 3.150.000đ',
          },
          {
            stepIndex: 2,
            title: 'Trừ giảm trừ gia cảnh',
            items: [
              'Bản thân: 15.500.000đ',
              '1 người phụ thuộc: 6.200.000đ',
            ],
          },
          {
            stepIndex: 3,
            title: 'Tính thu nhập tính thuế',
            formula: '30.000.000 – 3.150.000 – 21.700.000 = 5.150.000đ → thuộc bậc 1 của biểu thuế lũy tiến từng phần:',
          },
        ],
        taxTable: {
          headers: ['Bậc', 'Thu nhập tính thuế/tháng', 'Thuế suất'],
          rows: [
            { tier: '1', range: 'Đến 10 triệu đồng', rate: '5%', isUserTier: true, badge: 'Mức của bạn' },
            { tier: '2', range: 'Trên 10 đến 30 triệu đồng', rate: '15%' },
            { tier: '3', range: 'Trên 30 đến 60 triệu đồng', rate: '25%' },
            { tier: '4', range: 'Trên 60 đến 100 triệu đồng', rate: '30%' },
            { tier: '5', range: 'Trên 100 triệu đồng', rate: '35%' },
          ],
        },
        resultHighlight: 'Thuế TNCN phải nộp = 5.150.000đ × 5% = 257.500đ/tháng',
        note: 'Lưu ý: Ví dụ giả định bạn đóng bảo hiểm trên toàn bộ lương và chưa có khoản giảm trừ khác (từ thiện, khuyến học...). Số thực tế có thể khác tùy mức lương đóng bảo hiểm tại công ty bạn.',
        sources: [
          { id: 'src-1', label: 'Luật Thuế TNCN 2025 – Điều 9' },
          { id: 'src-2', label: 'Nghị quyết 110/2025/UBTVQH15' },
          { id: 'src-3', label: 'Luật BHXH 2024' },
        ],
        pagination: { current: 1, total: 2 },
        relatedQuestions: [
          'Nếu có thêm 1 người phụ thuộc thì mình nộp bao nhiêu?',
          'Đăng ký người phụ thuộc online như thế nào?',
          'Khi nào mình phải tự quyết toán thuế TNCN?',
        ],
      },
    ],
  },
  'chat-2': {
    id: 'chat-2',
    title: 'Hóa đơn điện tử sai MST người...',
    messages: [
      {
        id: 'msg-201',
        sender: 'user',
        timestamp: '09:15',
        content: 'Hóa đơn điện tử xuất sai mã số thuế của khách hàng thì xử lý như thế nào theo Nghị định 123?',
      },
      {
        id: 'msg-202',
        sender: 'assistant',
        timestamp: '09:16',
        summary: 'Theo quy định tại Điều 19 Nghị định 123/2020/NĐ-CP và Thông tư 78/2021/TT-BTC, trường hợp hóa đơn đã gửi cho người mua mà phát hiện có sai sót về mã số thuế, bên bán xử lý theo 1 trong 2 hình thức: lập hóa đơn điều chỉnh hoặc hóa đơn thay thế.',
        sources: [
          { id: 'src-4', label: 'Nghị định 123/2020/NĐ-CP – Điều 19' },
          { id: 'src-5', label: 'Thông tư 78/2021/TT-BTC' },
        ],
        relatedQuestions: [
          'Mẫu 04/SS-HĐĐT gửi cơ quan thuế khi nào?',
          'Hóa đơn sai địa chỉ nhưng đúng MST thì có phải xuất lại không?',
        ],
      },
    ],
  },
};

// Nội dung mặc định; khi backend trả lỗi 429, description được thay bằng thông báo của backend
export const mockQuotaWarning = {
  title: 'Bạn đã dùng hết lượt hỏi hôm nay',
  description: 'Vui lòng quay lại vào ngày mai.',
  actionLabel: 'Nâng cấp',
};

export const mockDisclaimer = 'FTaxAI có thể mắc lỗi. Thông tin chỉ mang tính tham khảo, hãy kiểm tra lại với cơ quan thuế hoặc kế toán.';
