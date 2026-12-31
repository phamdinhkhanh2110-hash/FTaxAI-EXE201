# FTaxAI

Chatbot hỏi đáp thuế và tính thuế cho hộ kinh doanh (EXE101).

Stack: FastAPI · PostgreSQL · SQLAlchemy 2 · Alembic · Claude API · React (Vite)

## Chạy ở máy cá nhân (Windows)

Yêu cầu: Python 3.12+, PostgreSQL (16 trở lên), Git.

```powershell
git clone <link-repo>
cd ftaxai\backend
python -m venv .venv
.venv\Scripts\activate
pip install -r requirements.txt
```

1. Tạo database `ftaxai` trong PostgreSQL (pgAdmin hoặc psql: `CREATE DATABASE ftaxai;`).
2. Copy `.env.example` thành `.env`, điền `DATABASE_URL` theo mật khẩu Postgres của bạn và tạo `JWT_SECRET`:
   ```powershell
   copy .env.example .env
   python -c "import secrets; print(secrets.token_urlsafe(48))"
   ```
3. Tạo bảng và nạp dữ liệu luật:
   ```powershell
   alembic upgrade head
   python -m scripts.ingest_laws
   ```
   Kết quả đúng: `Văn bản: 7 | Điều luật: 96 | Active & không skip: 54`.
4. Chạy server:
   ```powershell
   uvicorn app.main:app --reload
   ```
   Mở http://localhost:8000/docs để xem API.
5. Chạy test: `pytest`

## Cấu trúc

```
backend/
  app/
    core/        config.py (đọc .env), database.py, security.py (hash mật khẩu, JWT)
    models/      models.py (7 bảng)
    routers/     auth.py, conversations.py
    services/    rag_service.py, chat_service.py, tools.py, tax_calculator.py
    prompts/     system_prompt.md
  alembic/       migration
  data/laws/     7 file JSON văn bản luật (nguồn gốc dữ liệu, sửa ở đây rồi chạy lại ingest)
  data/tax_rates.json
  scripts/       ingest_laws.py
  tests/
frontend/
```

## Quy tắc làm việc nhóm

- **Không commit `.env`**, API key, mật khẩu. 
- Sửa model thì phải tạo migration: `alembic revision --autogenerate -m "mo ta"`, đọc file sinh ra, rồi `alembic upgrade head`. Không sửa bảng trực tiếp bằng pgAdmin.
- Trước khi mở PR: `pytest` phải pass.
- Mọi truy vấn dữ liệu của người dùng (conversations, messages) đều phải lọc theo `user_id` của người đang đăng nhập.