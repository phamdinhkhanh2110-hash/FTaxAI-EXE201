"""Schema (Pydantic) cho dữ liệu vào/ra của API.
Phần hội thoại ở dưới. Người làm auth thêm schema của auth (RegisterIn, LoginIn, TokenOut...) vào cuối file.
"""
import uuid
from datetime import datetime

from pydantic import BaseModel, Field


# ---------------- Hội thoại ----------------
class Citation(BaseModel):
    doc_number: str                 # 68/2026/NĐ-CP
    article_number: str             # Điều 8
    article_title: str | None
    excerpt: str = ""               # đoạn đầu nội dung điều luật, để frontend hiện trong bảng trích dẫn
    source_url: str | None = None   # link văn bản gốc (nếu file JSON có)


class MessageOut(BaseModel):
    id: uuid.UUID
    role: str                       # user | assistant
    content: str
    created_at: datetime
    citations: list[Citation] = []
    tool_results: list | None = None


class ConversationOut(BaseModel):
    id: uuid.UUID
    title: str
    updated_at: datetime
    model_config = {"from_attributes": True}


class ConversationDetail(ConversationOut):
    messages: list[MessageOut]


class SendIn(BaseModel):
    content: str = Field(min_length=1, max_length=2000)


class SendOut(BaseModel):
    user_message: MessageOut
    assistant_message: MessageOut
    conversation: ConversationOut