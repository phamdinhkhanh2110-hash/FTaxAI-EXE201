"""Test API hội thoại với Postgres thật và Claude GIẢ (không tốn tiền API).
Cần đã chạy: alembic upgrade head  và  python -m scripts.ingest_laws
    pytest tests/test_conversations.py -q
"""
from types import SimpleNamespace as NS

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.services import chat_service


class FakeClaude:
    """Lần 1: đòi gọi calculate_tax. Lần 2: trả lời văn bản."""
    def __init__(self):
        self.messages = self
        self.calls = 0

    def create(self, **kw):
        self.calls += 1
        usage = NS(input_tokens=100, output_tokens=50)
        if self.calls == 1:
            return NS(stop_reason="tool_use", usage=usage, content=[
                NS(type="tool_use", id="t1", name="calculate_tax",
                   input={"activities": [{"industry": "phan_phoi_hang_hoa", "revenue": 2_000_000_000}]})])
        return NS(stop_reason="end_turn", usage=usage,
                  content=[NS(type="text", text="Bạn phải nộp thuế. Căn cứ: Điều 8 Nghị định 68/2026/NĐ-CP")])


@pytest.fixture()
def api(monkeypatch):
    fake = FakeClaude()
    monkeypatch.setattr(chat_service, "client", lambda: fake)
    return TestClient(app)


def test_full_flow(api):
    # tạo cuộc trò chuyện
    c = api.post("/conversations").json()
    assert c["title"] == "Cuộc trò chuyện mới"

    # gửi câu hỏi
    r = api.post(f"/conversations/{c['id']}/messages",
                 json={"content": "Tạp hóa doanh thu 2 tỷ nộp bao nhiêu thuế?"})
    assert r.status_code == 200, r.text
    body = r.json()
    assert "Căn cứ" in body["assistant_message"]["content"]
    assert body["assistant_message"]["citations"], "phải có điều luật trích dẫn"
    assert body["assistant_message"]["tool_results"][0]["output"]["vat"] == 20_000_000
    assert body["conversation"]["title"].startswith("Tạp hóa doanh thu")

    # xem lịch sử
    d = api.get(f"/conversations/{c['id']}").json()
    assert [m["role"] for m in d["messages"]] == ["user", "assistant"]
    assert any(x["id"] == c["id"] for x in api.get("/conversations").json())

    # xóa
    assert api.delete(f"/conversations/{c['id']}").status_code == 204
    assert api.get(f"/conversations/{c['id']}").status_code == 404


def test_validation(api):
    c = api.post("/conversations").json()
    assert api.post(f"/conversations/{c['id']}/messages", json={"content": ""}).status_code == 422
    assert api.get("/conversations/00000000-0000-0000-0000-000000000000").status_code == 404