"""API hội thoại: danh sách, tạo, xem, xóa cuộc trò chuyện và gửi câu hỏi cho FTaxAI.
Mọi truy vấn đều lọc theo user đang đăng nhập (hàm _own), người này không xem được chat của người khác.
"""
import logging
import uuid
from datetime import datetime, timezone

import anthropic
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from app.core.config import settings
from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.models import Conversation, LawArticle, Message, MessageCitation, User
from app.schemas import Citation, ConversationDetail, ConversationOut, MessageOut, SendIn, SendOut
from app.services import chat_service

router = APIRouter(prefix="/conversations", tags=["conversations"])
log = logging.getLogger("ftaxai.api")


def _own(db: Session, cid: uuid.UUID, user: User) -> Conversation:
    c = db.get(Conversation, cid)
    if not c or c.user_id != user.id:        # không phải của mình thì coi như không tồn tại
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Không tìm thấy cuộc trò chuyện")
    return c


def _msg_out(m: Message, db: Session) -> MessageOut:
    cites = []
    for c in sorted(m.citations, key=lambda x: x.rank):
        a = db.get(LawArticle, c.article_id)
        if a:
            excerpt = " ".join(a.content.split())
            if len(excerpt) > 280:
                excerpt = excerpt[:280].rsplit(" ", 1)[0] + "…"
            cites.append(Citation(doc_number=a.document.doc_number, article_number=a.article_number,
                                  article_title=a.article_title, excerpt=excerpt,
                                  source_url=a.document.source_url))
    return MessageOut(id=m.id, role=m.role, content=m.content, created_at=m.created_at,
                      citations=cites, tool_results=m.tool_results)


@router.get("", response_model=list[ConversationOut])
def list_conversations(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    return db.scalars(select(Conversation).where(Conversation.user_id == user.id)
                      .order_by(Conversation.updated_at.desc())).all()


@router.post("", response_model=ConversationOut, status_code=201)
def create_conversation(user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    c = Conversation(user_id=user.id)
    db.add(c)
    db.commit()
    return c


@router.get("/{cid}", response_model=ConversationDetail)
def get_conversation(cid: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    c = _own(db, cid, user)
    return ConversationDetail(id=c.id, title=c.title, updated_at=c.updated_at,
                              messages=[_msg_out(m, db) for m in c.messages])


@router.delete("/{cid}", status_code=204)
def delete_conversation(cid: uuid.UUID, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    db.delete(_own(db, cid, user))
    db.commit()


@router.post("/{cid}/messages", response_model=SendOut)
def send_message(cid: uuid.UUID, body: SendIn, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    c = _own(db, cid, user)

    # giới hạn số tin nhắn mỗi ngày để kiểm soát chi phí AI
    start = datetime.now(timezone.utc).replace(hour=0, minute=0, second=0, microsecond=0)
    used = db.scalar(select(func.count(Message.id)).join(Conversation)
                     .where(Conversation.user_id == user.id, Message.role == "user", Message.created_at >= start))
    if (used or 0) >= settings.DAILY_MESSAGE_LIMIT:
        raise HTTPException(status.HTTP_429_TOO_MANY_REQUESTS,
                            f"Bạn đã dùng hết {settings.DAILY_MESSAGE_LIMIT} câu hỏi hôm nay. Vui lòng quay lại vào ngày mai.")

    history = [{"role": m.role, "content": m.content} for m in c.messages]
    question = body.content.strip()
    try:
        result = chat_service.answer(db, history, question)
    except anthropic.APIError as e:
        log.exception("Lỗi gọi Claude API")
        raise HTTPException(status.HTTP_503_SERVICE_UNAVAILABLE,
                            "Hệ thống AI đang bận, bạn thử lại sau ít phút nhé.") from e

    um = Message(conversation_id=c.id, role="user", content=question)
    am = Message(conversation_id=c.id, role="assistant", content=result.text, tool_results=result.tool_results,
                 model_name=settings.MODEL_NAME, input_tokens=result.input_tokens, output_tokens=result.output_tokens)
    db.add_all([um, am])
    db.flush()
    for rank, a in enumerate(result.articles, 1):
        db.add(MessageCitation(message_id=am.id, article_id=a.id, rank=rank))
    if not history:
        c.title = question[:60] + ("…" if len(question) > 60 else "")
    c.updated_at = datetime.now(timezone.utc)
    db.commit()
    db.refresh(am)
    return SendOut(user_message=_msg_out(um, db), assistant_message=_msg_out(am, db),
                   conversation=ConversationOut.model_validate(c))