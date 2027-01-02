import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import text

from app.core.config import settings
from app.core.database import engine
from app.routers import conversations

# from app.routers import auth      # bật lại khi phần đăng nhập xong

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")

app = FastAPI(title="FTaxAI API", version="0.1.0",
              docs_url=None if settings.ENV == "prod" else "/docs", redoc_url=None)

# chỉ cho phép frontend của mình gọi API từ trình duyệt
app.add_middleware(CORSMiddleware, allow_origins=[settings.FRONTEND_URL], allow_credentials=True,
                   allow_methods=["*"], allow_headers=["*"])

# app.include_router(auth.router)
app.include_router(conversations.router)


@app.get("/health")
def health():
    with engine.connect() as c:
        c.execute(text("SELECT 1"))
    return {"status": "ok"}