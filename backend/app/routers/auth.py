from datetime import datetime, timezone
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, status
from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator
from sqlalchemy import func, select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.security import (
    hash_password,
    verify_password,
    create_access_token
)
from app.models.models import User


router = APIRouter(
    prefix="/auth",
    tags=["Authentication"]
)


# =========================
# Request Schema
# =========================

class RegisterRequest(BaseModel):
    email: EmailStr
    password: str
    full_name: str | None = Field(default=None, max_length=150)

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return value.strip().lower()

    @field_validator("full_name")
    @classmethod
    def normalize_full_name(cls, value: str | None) -> str | None:
        if value is None:
            return None

        value = value.strip()
        return value or None

    @field_validator("password")
    @classmethod
    def validate_password(cls, value: str) -> str:
        if len(value) < 8:
            raise ValueError("Password phải có ít nhất 8 ký tự.")

        if len(value.encode("utf-8")) > 72:
            raise ValueError("Password không được vượt quá 72 bytes.")

        return value


# =========================
# Response Schema
# =========================

class RegisterResponse(BaseModel):
    id: UUID
    email: EmailStr
    full_name: str | None
    auth_provider: str
    is_active: bool
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


# =========================
# Register API
# =========================

@router.post(
    "/register",
    response_model=RegisterResponse,
    status_code=status.HTTP_201_CREATED
)
def register(
    data: RegisterRequest,
    db: Session = Depends(get_db)
):
    email = str(data.email)

    # 1. Kiểm tra email đã tồn tại
    existing_user = db.scalar(
        select(User).where(
            func.lower(User.email) == email
        )
    )

    if existing_user:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email đã được đăng ký."
        )

    # 2. Hash password
    user = User(
        email=email,
        full_name=data.full_name,
        password_hash=hash_password(data.password),
        auth_provider="local",
        is_active=True
    )

    # 3. Lưu vào database
    db.add(user)

    try:
        db.commit()
        db.refresh(user)

    except IntegrityError:
        db.rollback()

        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail="Email đã được đăng ký."
        )

    # 4. Trả về thông tin người dùng
    return user

class LoginRequest(BaseModel):
    email: EmailStr
    password: str

    @field_validator("email")
    @classmethod
    def normalize_email(cls, value: str) -> str:
        return value.strip().lower()


class LoginUserResponse(BaseModel):
    id: UUID
    email: EmailStr
    full_name: str | None
    auth_provider: str
    is_active: bool

    model_config = ConfigDict(from_attributes=True)


class LoginResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: LoginUserResponse

@router.post("/login", response_model=LoginResponse)
def login(
    data: LoginRequest,
    db: Session = Depends(get_db)
):
    email = str(data.email)

    # 1. Tìm User theo Email
    user = db.scalar(
        select(User).where(
            func.lower(User.email) == email
        )
    )

    # 2. Kiểm tra tài khoản và mật khẩu
    if (
        user is None
        or user.auth_provider != "local"
        or not user.password_hash
        or not verify_password(
            data.password,
            user.password_hash
        )
    ):
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Email hoặc mật khẩu không đúng."
        )

    # 3. Kiểm tra trạng thái tài khoản
    if not user.is_active:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Tài khoản đã bị vô hiệu hóa."
        )

    # 4. Cập nhật thời gian đăng nhập
    user.last_login_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(user)

    # 5. Tạo JWT
    access_token = create_access_token(str(user.id))

    # 6. Trả kết quả
    return LoginResponse(
        access_token=access_token,
        token_type="bearer",
        user=user
    )