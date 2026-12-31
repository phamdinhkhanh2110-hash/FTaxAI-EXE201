"""Nạp/cập nhật dữ liệu luật từ data/laws/*.json vào PostgreSQL.
Chạy lại bao nhiêu lần cũng được (upsert). Tự chạy khi khởi động container (xem start.sh).
    python -m scripts.ingest_laws      (chạy trong thư mục backend)
"""
import json
from pathlib import Path

from sqlalchemy import select, text
from sqlalchemy.dialects.postgresql import insert

from app.core.database import SessionLocal
from app.models.models import LawArticle, LegalDocument

LAW_DIR = Path(__file__).resolve().parents[1] / "data" / "laws"
META_KEYS = ["relations", "consolidates", "note", "need_verify", "effective_note", "legal_basis"]
EXTRA_KEYS = ["tax_facts", "forms", "form_rules", "transition_notes", "tax_rates_note"]


def ingest_file(db, path: Path) -> int:
    data = json.loads(path.read_text(encoding="utf-8"))
    d = data["document"]
    meta = {k: d[k] for k in META_KEYS if k in d} | {k: data[k] for k in EXTRA_KEYS if k in data}
    doc_values = dict(doc_number=d["doc_number"], doc_type=d["doc_type"], title=d["title"],
                      issuing_body=d.get("issuing_body"), issued_date=d.get("issued_date"),
                      effective_from=d.get("effective_from"), status=d.get("status", "con_hieu_luc"),
                      source_url=d.get("source_url"), meta=meta)
    stmt = insert(LegalDocument).values(**doc_values)
    stmt = stmt.on_conflict_do_update(index_elements=["doc_number"],
                                      set_={k: stmt.excluded[k] for k in doc_values if k != "doc_number"})
    db.execute(stmt)
    doc_id = db.scalar(select(LegalDocument.id).where(LegalDocument.doc_number == d["doc_number"]))

    seen = []
    for a in data["articles"]:
        vals = dict(document_id=doc_id, article_number=a["article_number"], article_title=a.get("article_title"),
                    chapter=a.get("chapter") if isinstance(a.get("chapter"), str) else None,
                    content=a["content"], priority=a.get("priority") or "support", topics=a.get("topics") or [],
                    is_active=a.get("is_active", True), version=a.get("version", 1),
                    amended_by=a.get("amended_by"), effective_from=a.get("effective_from"))
        st = insert(LawArticle).values(**vals)
        st = st.on_conflict_do_update(constraint="law_articles_document_id_article_number_version_key",
                                      set_={k: st.excluded[k] for k in vals
                                            if k not in ("document_id", "article_number", "version")})
        db.execute(st)
        seen.append((a["article_number"], a.get("version", 1)))

    # xóa bản ghi không còn trong file JSON
    for art in db.scalars(select(LawArticle).where(LawArticle.document_id == doc_id)):
        if (art.article_number, art.version) not in seen:
            db.delete(art)

    # chỉ mục tìm kiếm: không dấu, chữ thường (khớp với rag_service)
    db.execute(text("""UPDATE law_articles SET search_tsv =
                         setweight(to_tsvector('simple', unaccent(lower(coalesce(article_title,'')))), 'A') ||
                         setweight(to_tsvector('simple', unaccent(lower(content))), 'B')
                       WHERE document_id = :d"""), {"d": doc_id})
    return len(seen)


def main():
    db = SessionLocal()
    try:
        total = 0
        for p in sorted(LAW_DIR.glob("*.json")):
            n = ingest_file(db, p)
            total += n
            print(f"  {p.name}: {n} điều")
        db.commit()
        print(f"Đã nạp {total} bản ghi điều luật.")

        # thống kê để đối chiếu mốc Bước 3
        stats = db.execute(text("""
            SELECT (SELECT count(*) FROM legal_documents)                                        AS docs,
                   count(*)                                                                      AS total,
                   count(*) FILTER (WHERE is_active AND priority <> 'skip')                     AS active_usable,
                   count(*) FILTER (WHERE search_tsv IS NULL)                                    AS missing_tsv
            FROM law_articles""")).one()
        print(f"Văn bản: {stats.docs} | Điều luật: {stats.total} | Active & không skip: {stats.active_usable}"
              f" | Thiếu search_tsv: {stats.missing_tsv}")
    finally:
        db.close()


if __name__ == "__main__":
    main()