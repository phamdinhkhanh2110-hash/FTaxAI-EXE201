import json
import logging
from pathlib import Path

import anthropic
from sqlalchemy.orm import Session

from app.core.config import settings
from app.services import rag_service
from app.services.tools import TOOLS, run_tool

log = logging.getLogger("ftaxai.chat")
SYSTEM_PROMPT = (Path(__file__).resolve().parents[1] / "prompts" / "system_prompt.md").read_text(encoding="utf-8")
HISTORY_TURNS = 10
MAX_TOOL_ROUNDS = 4
_client: anthropic.Anthropic | None = None


def client() -> anthropic.Anthropic:
    global _client
    if _client is None:
        _client = anthropic.Anthropic(api_key=settings.ANTHROPIC_API_KEY, timeout=60, max_retries=2)
    return _client


class ChatResult:
    def __init__(self, text, articles, tool_results, usage_in, usage_out):
        self.text, self.articles, self.tool_results = text, articles, tool_results
        self.input_tokens, self.output_tokens = usage_in, usage_out


def answer(db: Session, history: list[dict], question: str) -> ChatResult:
    """history: các tin trước [{'role','content'}] (không gồm câu hỏi hiện tại)."""
    # tìm theo câu hỏi + câu hỏi trước đó (để hiểu câu hỏi nối tiếp như "còn dịch vụ thì sao?")
    prev_user = next((m["content"] for m in reversed(history) if m["role"] == "user"), "")
    articles = rag_service.search(db, f"{question} {prev_user}".strip(), top_k=5)
    articles = rag_service.with_references(db, articles)       # thêm điều luật được dẫn chiếu tới
    context = rag_service.format_context(articles)

    messages = [{"role": m["role"], "content": m["content"]} for m in history[-HISTORY_TURNS * 2:]]
    messages.append({"role": "user", "content":
                     f"<dieu_luat_lien_quan>\n{context}\n</dieu_luat_lien_quan>\n\nCâu hỏi: {question}"})

    system = [{"type": "text", "text": SYSTEM_PROMPT, "cache_control": {"type": "ephemeral"}}]
    tool_results, tin, tout = [], 0, 0
    for _ in range(MAX_TOOL_ROUNDS + 1):
        resp = client().messages.create(model=settings.MODEL_NAME, max_tokens=settings.MAX_TOKENS,
                                        system=system, tools=TOOLS, messages=messages)
        tin += resp.usage.input_tokens
        tout += resp.usage.output_tokens
        if resp.stop_reason != "tool_use":
            text = "".join(b.text for b in resp.content if b.type == "text").strip()
            if resp.stop_reason == "max_tokens":
                # câu trả lời bị cắt vì chạm MAX_TOKENS: cho Claude viết tiếp thêm 1 lần
                log.warning("Câu trả lời chạm max_tokens (%s), đang viết tiếp", settings.MAX_TOKENS)
                more = client().messages.create(model=settings.MODEL_NAME, max_tokens=settings.MAX_TOKENS,
                                                system=system, tools=TOOLS,
                                                messages=messages + [{"role": "assistant", "content": text}])
                tin += more.usage.input_tokens
                tout += more.usage.output_tokens
                text += "".join(b.text for b in more.content if b.type == "text")
                if more.stop_reason == "max_tokens":
                    text = text.rstrip() + "\n\n_(Câu trả lời dài, mình tạm dừng ở đây. Bạn hỏi tiếp phần cần rõ hơn nhé.)_"
            return ChatResult(text.strip(), articles, tool_results or None, tin, tout)
        messages.append({"role": "assistant", "content": resp.content})
        results = []
        for b in resp.content:
            if b.type == "tool_use":
                out = run_tool(b.name, b.input)
                tool_results.append({"tool": b.name, "input": b.input, "output": out})
                results.append({"type": "tool_result", "tool_use_id": b.id,
                                "content": json.dumps(out, ensure_ascii=False)})
        messages.append({"role": "user", "content": results})
    log.warning("Vượt số vòng tool cho phép")
    return ChatResult("Xin lỗi, mình chưa xử lý được yêu cầu này. Bạn thử diễn đạt lại giúp mình nhé.",
                      articles, tool_results or None, tin, tout)