from datetime import datetime
from pathlib import Path
import jwt
import pytest
from fastapi.testclient import TestClient

from app.core.config import settings
from app.main import app
from app.services import assistant_service, repository

TEST_SECRET = "test-super-secret-jwt-key-for-kamaisetu-32chars"


@pytest.fixture(autouse=True)
def isolated_repo(tmp_path: Path, monkeypatch: pytest.MonkeyPatch):
    monkeypatch.setattr(settings, "supabase_jwt_secret", TEST_SECRET)
    temp_repo = repository.LocalRepository(db_path=tmp_path / "test_assistant.db")
    monkeypatch.setattr(repository, "repo", temp_repo)
    import app.api.routes_auth_profile as auth_mod
    import app.api.routes_dashboard as dash_mod
    import app.services.assistant_service as asst_mod

    monkeypatch.setattr(auth_mod, "repo", temp_repo)
    monkeypatch.setattr(dash_mod, "repo", temp_repo)
    monkeypatch.setattr(asst_mod, "repo", temp_repo)
    asst_mod.assistant_rate_limiter = assistant_service.InMemoryRateLimiter(
        max_requests=20, window_seconds=60
    )
    yield temp_repo


def _token(uid: str) -> str:
    return jwt.encode({"sub": uid, "email": f"{uid}@example.com"}, TEST_SECRET, algorithm="HS256")


client = TestClient(app)


def test_empty_account_gets_no_made_up_figures() -> None:
    hdrs = {"Authorization": f"Bearer {_token('rider-empty-1')}"}
    resp = client.post(
        "/api/assistant/ask",
        headers=hdrs,
        json={"question": "Aaj kitna asli profit hua?"},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["context_summary"]["has_any_data"] is False
    assert "₹" not in data["answer"]


def test_assistant_matches_dashboard_numbers() -> None:
    hdrs = {"Authorization": f"Bearer {_token('rider-asst-1')}"}
    today = datetime.now().date().isoformat()
    client.post(
        "/api/earnings",
        headers=hdrs,
        json={"platform_slug": "zomato", "record_date": today, "gross_paise": 95000},
    )
    client.post(
        "/api/expenses",
        headers=hdrs,
        json={"expense_date": today, "category": "fuel", "amount_paise": 21000},
    )

    dash = client.get("/api/dashboard?period=daily", headers=hdrs).json()
    expected_profit_rupees = round(dash["summary"]["operating_profit_paise"] / 100)

    resp = client.post(
        "/api/assistant/ask",
        headers=hdrs,
        json={"question": "Aaj kitna asli profit hua?"},
    )
    assert resp.status_code == 200
    ans = resp.json()["answer"]
    assert f"₹{expected_profit_rupees}" in ans
    assert "₹950" in ans


def test_assistant_rate_limit(monkeypatch: pytest.MonkeyPatch) -> None:
    import app.api.routes_assistant as r_asst
    monkeypatch.setattr(
        r_asst,
        "assistant_rate_limiter",
        assistant_service.InMemoryRateLimiter(max_requests=2, window_seconds=60),
    )
    hdrs = {"Authorization": f"Bearer {_token('rider-rl-1')}"}
    assert client.post("/api/assistant/ask", headers=hdrs, json={"question": "hi"}).status_code == 200
    assert client.post("/api/assistant/ask", headers=hdrs, json={"question": "hi"}).status_code == 200
    assert client.post("/api/assistant/ask", headers=hdrs, json={"question": "hi"}).status_code == 429
