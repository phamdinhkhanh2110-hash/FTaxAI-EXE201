"""Kiểm tra phần tìm kiếm có lấy đúng điều luật cho bộ câu hỏi mẫu (FAQ) không. Không gọi Claude, không tốn tiền.
    python -m scripts.eval_retrieval        (thêm -v để xem cả câu đúng)
Mỗi câu hỏi kèm danh sách điều luật được coi là đúng; đạt nếu một trong số đó nằm trong top 5.
"""
import sys
from app.core.database import SessionLocal
from app.services import rag_service
from app.services.rag_service import search
N68, L48, L109, V24 = "68/2026/NĐ-CP", "48/2024/QH15", "109/2025/QH15", "24/2026/VBHN-TT-BTC"
N168, T90, T152, L108 = "168/2025/NĐ-CP", "90/2026/TT-BTC", "152/2025/TT-BTC", "108/2025/QH15"
Q = [  # (câu hỏi, [các điều chấp nhận được])
 ("Những ai có quyền thành lập hộ kinh doanh?", [(N168, 82)]),
 ("Chủ hộ kinh doanh chịu trách nhiệm như thế nào đối với hoạt động kinh doanh?", [(N168, 82), (N168, 84)]),
 ("Người đang bị truy cứu trách nhiệm hình sự có được thành lập hộ kinh doanh không?", [(N168, 82)]),
 ("Một cá nhân được đăng ký tối đa bao nhiêu hộ kinh doanh trên toàn quốc?", [(N168, 83)]),
 ("Những trường hợp nào không bắt buộc đăng ký hộ kinh doanh?", [(N168, 82)]),
 ("Người bán hàng rong, bán quà vặt có bắt buộc đăng ký hộ kinh doanh không?", [(N168, 82)]),
 ("Cá nhân kinh doanh tại chợ biên giới có thể thuộc trường hợp không bắt buộc đăng ký không?", [(N168, 82), (T90, 4)]),
 ("Được miễn đăng ký hộ kinh doanh có đồng nghĩa với việc được miễn đăng ký thuế không?", [(N168, 82), (T90, 4), (T90, 21), (L108, 10)]),
 ("Những đối tượng nào phải đăng ký thuế?", [(T90, 4), (L108, 10)]),
 ("Cá nhân kinh doanh không thuộc diện đăng ký hộ kinh doanh phải làm gì?", [(T90, 21), (T90, 4), (L108, 10)]),
 ("Đăng ký thuế trực tiếp thực hiện tại đâu nếu có trụ sở kinh doanh?", [(T90, 21)]),
 ("Cá nhân không có trụ sở kinh doanh cố định thì đăng ký thuế ở đâu?", [(T90, 21)]),
 ("Khi đăng ký hộ kinh doanh cần ghi ngành nghề kinh doanh như thế nào?", [(N168, 89)]),
 ("Hồ sơ đăng ký thành lập hộ kinh doanh gồm giấy tờ gì?", [(N168, 99)]),
 ("Thời hạn đăng ký thuế là bao lâu kể từ ngày bắt đầu kinh doanh?", [(L108, 10), (T90, 21), (T90, 22)]),
 ("Cơ quan đăng ký kinh doanh giải quyết hồ sơ đăng ký hộ kinh doanh trong bao lâu?", [(N168, 99)]),
 ("Số định danh cá nhân được sử dụng thay mã số thuế như thế nào?", [(T90, 5), (L108, 11), (T90, 34)]),
 ("Cá nhân cho thuê nhà cần thực hiện đăng ký thuế như thế nào?", [(T90, 21), (L108, 10), (T90, 4)]),
 ("Hộ kinh doanh có bắt buộc phải ghi chép sổ sách kế toán không?", [(T152, 4), (T152, 1), (T152, 5), (T152, 6), (N68, 13)]),
 ("Thời gian lưu trữ tài liệu kế toán tối thiểu là bao lâu?", [(T152, 3)]),
 ("Sổ sách tài liệu kế toán được lưu trữ bằng hình thức nào?", [(T152, 3)]),
 ("Hộ kinh doanh doanh thu dưới 1 tỷ dùng sổ kế toán nào?", [(T152, 4)]),
 ("Ai được làm kế toán cho hộ kinh doanh? bố mẹ vợ chồng có được không?", [(T152, 2)]),
 ("Hộ kinh doanh nộp thuế theo phương pháp thu nhập tính thuế dùng những sổ kế toán nào?", [(T152, 6)]),
 ("Hộ kinh doanh tạm ngừng kinh doanh phải làm thủ tục gì?", [(N168, 103), (T90, 25)]),
 ("Đặt tên hộ kinh doanh như thế nào?", [(N168, 86)]),
 ("Mở thêm cửa hàng thứ hai thì phải thông báo gì?", [(V24, 3), (N168, 87), (N68, 8)]),
 # --- câu cũ (không được kém đi)
 ("Bán tạp hóa doanh thu bao nhiêu thì phải nộp thuế?", [(N68, 3), (N68, 4), (N68, 8), (L48, 5), (L109, 7)]),
 ("Tỷ lệ thuế GTGT đối với dịch vụ là bao nhiêu?", [(L48, 12)]),
 ("Bán hàng online trên Shopee có phải nộp thuế không?", [(N68, 11)]),
 ("Hộ kinh doanh khai thuế theo quý hay theo tháng?", [(N68, 8), (N68, 9), (N68, 10)]),
 ("Cho thuê nhà thì nộp thuế thế nào?", [(N68, 4), (N68, 8), (L109, 7), (N68, 3)]),
 ("Doanh thu trên 3 tỷ tính thuế thu nhập cá nhân ra sao?", [(N68, 4), (L109, 7)]),
 ("Các khoản chi phí nào được trừ khi tính thuế thu nhập cá nhân?", [(N68, 6)]),
 ("Doanh thu tính thuế TNCN của hộ kinh doanh gia công là gì?", [(N68, 5)]),
 ("Hộ kinh doanh phải thông báo số tài khoản ngân hàng khi nào?", [(V24, 4), (N68, 8), (V24, 8), (N68, 18)]),
 ("Thông báo địa điểm kinh doanh dùng mẫu nào?", [(V24, 3)]),
]
db = SessionLocal(); hit = 0; top1 = 0
verbose = "-v" in sys.argv
for q, ok_list in Q:
    r = search(db, q, top_k=5)
    ok_set = {(d, f"Điều {n}") for d, n in ok_list}
    ranks = [i for i, a in enumerate(r, 1) if (a.doc_number, a.article_number) in ok_set]
    hit += bool(ranks); top1 += bool(ranks and ranks[0] == 1)
    if verbose or not ranks:
        print(("✅" if ranks else "❌"), ranks[0] if ranks else "-", q[:62].ljust(62), "|",
              ", ".join(f"{a.article_number} {a.doc_number[:9]}" for a in r[:3]))
print(f"Top-5: {hit}/{len(Q)} = {hit/len(Q):.0%} | Top-1: {top1}/{len(Q)}")