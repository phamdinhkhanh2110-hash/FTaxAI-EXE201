"""Tìm điều luật liên quan bằng full-text search của PostgreSQL (không dấu, chữ thường).
Sau này có thể thay ruột hàm search() bằng pgvector mà không phải sửa chỗ khác."""
import re
import unicodedata
from dataclasses import dataclass

from sqlalchemy import text
from sqlalchemy.orm import Session

STOPWORDS = set("""toi minh em anh chi ban la thi ma va voi cua co khong duoc bi nhu the nao gi bao nhieu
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
}


def _normalize(s: str) -> str:
    s = s.lower().replace("đ", "d")
    s = unicodedata.normalize("NFD", s)
    s = "".join(c for c in s if unicodedata.category(c) != "Mn")
    s = " ".join(re.findall(r"[a-z0-9]+", s))
    for k in sorted(PHRASES, key=len, reverse=True):          # cụm dài thay trước
        s = re.sub(rf"\b{k}\b", PHRASES[k], s)
    return re.sub(r"[a-z]+", lambda m: ABBREV.get(m.group(0), m.group(0)), s)


_COMMON: set[str] | None = None


def _common_words(db: Session) -> set[str]:
    """Âm tiết xuất hiện trong quá nửa số điều luật (vd: 'thue', 'kinh', 'doanh') ít giá trị phân biệt,
    chỉ giữ lại khi nằm trong cụm 2 âm tiết."""
    global _COMMON
    if _COMMON is None:
        n = db.scalar(text("SELECT count(*) FROM law_articles WHERE is_active AND priority <> 'skip'")) or 1
        rows = db.execute(text("""SELECT word FROM ts_stat($$SELECT search_tsv FROM law_articles
                                   WHERE is_active AND priority <> 'skip'$$) WHERE ndoc > :lim"""),
                          {"lim": n * 0.5}).scalars().all()
        _COMMON = set(rows)
    return _COMMON


def _build_query(question: str, common: set[str]) -> str | None:
    tokens = [t for t in re.findall(r"[a-z0-9]+", _normalize(question)) if t not in STOPWORDS and len(t) > 1]
    if not tokens:
        return None
    singles = [t for t in dict.fromkeys(tokens) if t not in common]
    pairs = [f"({a} <-> {b})" for a, b in zip(tokens, tokens[1:])]      # cụm 2 âm tiết liền nhau
    parts = singles + pairs
    return " | ".join(parts) if parts else None


SEARCH_SQL = text("""
SELECT a.id, d.doc_number, d.title AS doc_title, a.article_number, a.article_title, a.content, a.priority,
       ts_rank_cd(a.search_tsv, q, 1) * CASE WHEN a.priority = 'core' THEN 1.5 ELSE 1.0 END AS score
FROM law_articles a
JOIN legal_documents d ON d.id = a.document_id,
     to_tsquery('simple', :q) q
WHERE a.is_active AND a.priority <> 'skip' AND d.status <> 'het_hieu_luc'
  AND a.search_tsv @@ q
ORDER BY score DESC
LIMIT :k
""")


def search(db: Session, question: str, top_k: int = 5) -> list[Article]:
    q = _build_query(question, _common_words(db))
    if not q:
        return []
    rows = db.execute(SEARCH_SQL, {"q": q, "k": top_k}).mappings().all()
    return [Article(**r) for r in rows]


def format_context(articles: list[Article]) -> str:
    if not articles:
        return "(Không tìm thấy điều luật liên quan trong kho dữ liệu.)"
    blocks = []
    for i, a in enumerate(articles, 1):
        blocks.append(f"[{i}] {a.article_number} – {a.doc_number} ({a.doc_title})\n{a.content}")
    return "\n\n".join(blocks)