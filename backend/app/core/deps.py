"""Các "dependency" dùng chung cho router.

get_current_user: trả về User đang gọi API.
  - HIỆN TẠI (tạm thời, chỉ khi ENV=dev): luôn trả về 1 user thử nghiệm cố định, để test chat khi
    phần đăng nhập chưa xong.
  - KHI PHẦN AUTH XONG: người làm auth viết get_current_user thật trong app/core/security.py
    (đọc header "Authorization: Bearer <JWT>"), rồi thay toàn bộ file này bằng 1 dòng:
        from app.core.security import get_current_user  # noqa: F401
    Các router không phải sửa gì vì đều import từ app.core.deps.
"""
from fastapi import Depends, HTTPException, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.models.models import User

DEV_EMAIL = "dev@ftaxai.local"


def get_current_user(db: Session = Depends(get_db)) -> User:
    if settings.ENV != "dev":
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "Chưa đăng nhập")
    user = db.scalar(select(User).where(User.email == DEV_EMAIL))
    if not user:
        user = User(email=DEV_EMAIL, full_name="Người dùng thử", auth_provider="local")
        db.add(user)
        db.commit()
    return user