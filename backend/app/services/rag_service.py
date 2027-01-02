"""Tìm điều luật liên quan bằng full-text search của PostgreSQL (không dấu, chữ thường).
Sau này có thể thay ruột hàm search() bằng pgvector mà không phải sửa chỗ khác."""
import math
import re
import unicodedata
from dataclasses import dataclass

from sqlalchemy import text
from sqlalchemy.orm import Session

STOPWORDS = set("""toi minh em anh la thi ma va voi cua co khong duoc bi nhu the nao gi bao nhieu
phai can nen se da dang roi nhe a a? oi vay sao khi neu cho hay hoac cac nhung mot nay do kia o tai ve
den tu trong ngoai len xuong ra vao di lam""".split())


@dataclass
class Article:
    id: int
    doc_number: str
    doc_title: str
    article_number: str
    article_title: str | None
    content: str
    priority: str
    score: float

    @property
    def label(self) -> str:
        return f"{self.article_number} {self.doc_number}"


ABBREV = {"gtgt": "gia tri gia tang", "vat": "gia tri gia tang", "tncn": "thu nhap ca nhan",
          "hkd": "ho kinh doanh", "cnkd": "ca nhan kinh doanh", "hddt": "hoa don dien tu",
          "tmdt": "thuong mai dien tu", "online": "thuong mai dien tu", "bds": "bat dong san",
          "mst": "ma so thue", "tk": "tai khoan", "nvl": "nguyen vat lieu"}


# Cách nói đời thường -> thuật ngữ trong văn bản luật (viết không dấu). Thêm dần khi eval thấy câu hỏi bị tìm sai.
PHRASES = {
    "cho thue nha": "cho thue bat dong san", "thue nha": "cho thue bat dong san",
    "cho thue phong tro": "cho thue bat dong san", "phong tro": "cho thue bat dong san",
    "cho thue mat bang": "cho thue bat dong san", "mat bang": "cho thue bat dong san",
    "ban hang online": "thuong mai dien tu", "ban online": "thuong mai dien tu",
    "shopee": "thuong mai dien tu", "tiktok": "thuong mai dien tu", "lazada": "thuong mai dien tu",
    "tap hoa": "phan phoi cung cap hang hoa", "ban le": "phan phoi cung cap hang hoa",
    "thue suat": "ty le", "bao nhieu phan tram": "ty le",
    "khong bat buoc dang ky": "khong phai dang ky", "mien dang ky ho kinh doanh": "khong phai dang ky ho kinh doanh",
    "bat buoc dang ky": "phai dang ky", "toi da bao nhieu ho": "chi duoc dang ky mot ho",
    "giay to gi": "ho so", "giay to": "ho so", "bao lau": "thoi han", "trong bao lau": "trong thoi han",
    "so sach": "so ke toan", "ghi chep so ke toan": "so ke toan", "lam ke toan": "bo tri nguoi lam ke toan",
    "bo me": "cha de me de", "duoi 1 ty": "khong chiu thue gia tri gia tang",
    "tu 1 ty tro xuong": "khong chiu thue gia tri gia tang", "mo them cua hang": "dia diem kinh doanh",
    "cua hang thu hai": "dia diem kinh doanh", "chi nhanh": "dia diem kinh doanh",
    "tai khoan ngan hang": "so tai khoan so hieu vi dien tu", "vi dien tu": "so hieu vi dien tu",
}


def _normalize(s: str) -> str:
    s = s.lower().replace("đ", "d")
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    s = " ".join(re.findall(r"[a-z0-9]+", s))
    for k in sorted(PHRASES, key=len, reverse=True):          # cụm dài thay trước
        s = re.sub(rf"\b{k}\b", PHRASES[k], s)
    return re.sub(r"[a-z]+", lambda m: ABBREV.get(m.group(0), m.group(0)), s)


# cụm gồm 2 từ "vô nghĩa" nhưng mang nghĩa phủ định/bắt buộc quan trọng trong luật
KEEP_PAIRS = {"khong phai", "khong duoc", "khong co", "phai nop", "duoc tru"}

_DF: dict[str, int] = {}     # số điều luật chứa từng từ/cụm (cache trong tiến trình)
_N: int | None = None

ACTIVE = "a.is_active AND a.priority <> 'skip' AND d.status <> 'het_hieu_luc'"
TITLE_TSV = "to_tsvector('simple', unaccent(lower(coalesce(a.article_title, ''))))"


def _n_articles(db: Session) -> int:
    global _N
    if _N is None:
        _N = db.scalar(text(f"SELECT count(*) FROM law_articles a JOIN legal_documents d ON d.id = a.document_id "
                            f"WHERE {ACTIVE}")) or 1
    return _N


def _df(db: Session, term: str) -> int:
    if term not in _DF:
        _DF[term] = db.scalar(text(f"SELECT count(*) FROM law_articles a JOIN legal_documents d ON d.id = a.document_id "
                                   f"WHERE {ACTIVE} AND a.search_tsv @@ to_tsquery('simple', :t)"), {"t": term}) or 0
    return _DF[term]


def reset_cache():
    """Gọi sau khi nạp lại dữ liệu luật nếu server đang chạy."""
    global _N
    _DF.clear()
    _N = None


def _terms(question: str) -> list[str]:
    """Từ đơn (bỏ từ vô nghĩa) + cụm 2 âm tiết đứng liền nhau trong câu hỏi."""
    words = [t for t in re.findall(r"[a-z0-9]+", _normalize(question)) if len(t) > 1 or t.isdigit()]
    singles = [t for t in words if t not in STOPWORDS and not t.isdigit()]
    pairs = [f"{a} <-> {b}" for a, b in zip(words, words[1:])
             if not (a in STOPWORDS and b in STOPWORDS) or f"{a} {b}" in KEEP_PAIRS]
    return list(dict.fromkeys(singles + pairs))


def search(db: Session, question: str, top_k: int = 5) -> list[Article]:
    """Chấm điểm kiểu BM25 rút gọn: mỗi từ/cụm khớp được cộng log(N/df) (từ hiếm nặng ký hơn từ phổ biến),
    khớp thêm ở tiêu đề điều luật được cộng 50%; điều 'core' được cộng nhẹ."""
    n = _n_articles(db)
    weights = {}
    for t in _terms(question):
        df = _df(db, t)
        if 0 < df <= n * 0.6:                       # bỏ từ/cụm không có trong kho hoặc quá phổ biến
            weights[t] = math.log(n / df)
    if not weights:
        return []
    terms = list(weights)
    cols = ", ".join(f"(a.search_tsv @@ to_tsquery('simple', :t{i}))::int AS c{i}, "
                     f"({TITLE_TSV} @@ to_tsquery('simple', :t{i}))::int AS h{i}" for i in range(len(terms)))
    params = {f"t{i}": t for i, t in enumerate(terms)}
    params["q"] = " | ".join(f"({t})" for t in terms)
    rows = db.execute(text(f"""
        SELECT a.id, d.doc_number, d.title AS doc_title, a.article_number, a.article_title, a.content, a.priority,
               length(a.content) AS len, {cols}
        FROM law_articles a JOIN legal_documents d ON d.id = a.document_id
        WHERE {ACTIVE} AND a.search_tsv @@ to_tsquery('simple', :q)
        LIMIT 300"""), params).mappings().all()
    scored = []
    for r in rows:
        s = sum(w * (r[f"c{i}"] + 0.5 * r[f"h{i}"]) for i, w in enumerate(weights.values()))
        s /= 1 + 0.15 * math.log1p(r["len"] / 1000)      # phạt nhẹ điều luật rất dài
        if r["priority"] == "core":
            s *= 1.1
        scored.append((s, r))
    scored.sort(key=lambda x: x[0], reverse=True)
    return [Article(id=r["id"], doc_number=r["doc_number"], doc_title=r["doc_title"],
                    article_number=r["article_number"], article_title=r["article_title"], content=r["content"],
                    priority=r["priority"], score=round(s, 3)) for s, r in scored[:top_k]]


# "khoản 2 Điều 10 Luật số 108/2025/QH15", "Điều 95 Nghị định này"...
_REF_RE = re.compile(r"Điều (\d+)(?: của)? (Luật|Nghị định|Thông tư)(?: số (\d+/\d{4}/[A-ZĐa-z0-9\-]+)| này)")


def with_references(db: Session, articles: list[Article], max_extra: int = 2) -> list[Article]:
    """Bổ sung các điều luật được điều khác dẫn chiếu tới (vd Điều 4 TT 90 dẫn 'khoản 2 Điều 10 Luật số 108/2025/QH15').
    Chỉ xét 2 kết quả đầu, tối đa max_extra điều, để Claude có đủ nội dung mà không tốn quá nhiều token."""
    have = {(a.doc_number, a.article_number) for a in articles}
    wanted = []
    for a in articles[:2]:
        for m in _REF_RE.finditer(a.content):
            doc = m.group(3) or a.doc_number
            key = (doc, f"Điều {m.group(1)}")
            if key not in have and key not in wanted:
                wanted.append(key)
    extra = []
    for doc, art in wanted:
        if len(extra) >= max_extra:
            break
        row = db.execute(text(f"""
            SELECT a.id, d.doc_number, d.title AS doc_title, a.article_number, a.article_title, a.content, a.priority
            FROM law_articles a JOIN legal_documents d ON d.id = a.document_id
            WHERE {ACTIVE} AND d.doc_number = :doc AND a.article_number = :art
            ORDER BY a.version DESC LIMIT 1"""), {"doc": doc, "art": art}).mappings().first()
        if row:
            extra.append(Article(**row, score=0.0))
    return articles + extra


def format_context(articles: list[Article]) -> str:
    if not articles:
        return "(Không tìm thấy điều luật liên quan trong kho dữ liệu.)"
    blocks = []
    for i, a in enumerate(articles, 1):
        blocks.append(f"[{i}] {a.article_number} – {a.doc_number} ({a.doc_title})\n{a.content}")
    return "\n\n".join(blocks)