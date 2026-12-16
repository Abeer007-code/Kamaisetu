import time
from collections import defaultdict, deque
from datetime import datetime
from typing import Any, Literal, Protocol

import httpx

from app.api.routes_dashboard import _aggregate_for_dates, _vehicle_cfg_from_dict
from app.core.calc_engine import simulate_ev_comparison
from app.core.config import settings
from app.services.repository import repo

ReplyLang = Literal["en", "hi", "hinglish"]


class InMemoryRateLimiter:
    """Simple per-user sliding window rate limiter."""

    def __init__(self, max_requests: int = 20, window_seconds: int = 60) -> None:
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._hits: dict[str, deque[float]] = defaultdict(deque)

    def allow(self, user_id: str) -> bool:
        now = time.monotonic()
        q = self._hits[user_id]
        cutoff = now - self.window_seconds
        while q and q[0] < cutoff:
            q.popleft()
        if len(q) >= self.max_requests:
            return False
        q.append(now)
        return True


assistant_rate_limiter = InMemoryRateLimiter(max_requests=20, window_seconds=60)


def detect_reply_language(question: str, preferred: str = "en") -> ReplyLang:
    if any("\u0900" <= ch <= "\u097f" for ch in question):
        return "hi"
    hinglish_markers = ("aaj", "kitna", "hua", "petrol", "kharch", "kaisa", "kaunsa", "mera", "batao", "karna")
    low = question.lower()
    if any(w in low for w in hinglish_markers):
        return "hinglish"
    return "hi" if preferred == "hi" else "en"


def build_user_financial_context(user_id: str) -> dict[str, Any]:
    """Compute all figures strictly from this user's stored records."""
    vehicle_dict = repo.get_or_create_vehicle(user_id)
    vehicle_cfg = _vehicle_cfg_from_dict(vehicle_dict)
    earnings = repo.list_earnings(user_id)
    expenses = repo.list_expenses(user_id)
    sessions = repo.list_sessions(user_id)

    today = datetime.now().date().isoformat()
    month_start = f"{today[:7]}-01"

    today_agg = _aggregate_for_dates(
        earnings=earnings,
        expenses=expenses,
        sessions=sessions,
        vehicle_cfg=vehicle_cfg,
        start_date=today,
        end_date=today,
    )
    month_agg = _aggregate_for_dates(
        earnings=earnings,
        expenses=expenses,
        sessions=sessions,
        vehicle_cfg=vehicle_cfg,
        start_date=month_start,
        end_date=today,
    )

    month_fuel_actual = sum(
        x["amount_paise"]
        for x in expenses
        if x["category"] in ("fuel", "charging") and x["expense_date"].startswith(today[:7])
    )
    month_energy_paise = (
        month_fuel_actual
        if month_fuel_actual > 0
        else month_agg["summary"]["energy_paise"]
    )

    monthly_km = vehicle_cfg.daily_km * vehicle_cfg.working_days_per_month
    ev_sim = simulate_ev_comparison(
        monthly_km=monthly_km,
        petrol_mileage_km_per_l=vehicle_cfg.petrol_mileage_km_per_l,
        petrol_price_paise_per_l=vehicle_cfg.petrol_price_paise_per_l,
        petrol_maintenance_paise=vehicle_cfg.monthly_maintenance_paise,
        ev_efficiency_km_per_kwh=vehicle_cfg.ev_efficiency_km_per_kwh,
        electricity_price_paise_per_kwh=vehicle_cfg.electricity_price_paise_per_kwh,
        ev_maintenance_paise=50000,
        ev_battery_monthly_paise=70000,
        ev_rental_monthly_paise=450000,
        owned_ev_upfront_paise=4500000,
    )
    owned_ev = next(o for o in ev_sim.options if o.option_key == "owned_ev")

    return {
        "has_any_data": len(earnings) > 0 or len(expenses) > 0 or len(sessions) > 0,
        "today_has_data": today_agg["days_active"] > 0,
        "today": {
            "gross_rupees": round(today_agg["summary"]["gross_paise"] / 100),
            "expenses_rupees": round(today_agg["summary"]["total_expenses_paise"] / 100),
            "profit_rupees": round(today_agg["summary"]["operating_profit_paise"] / 100),
            "net_hourly_rupees": (
                round(today_agg["summary"]["net_hourly_paise"] / 100)
                if today_agg["summary"]["net_hourly_paise"] is not None
                else None
            ),
        },
        "month": {
            "gross_rupees": round(month_agg["summary"]["gross_paise"] / 100),
            "expenses_rupees": round(month_agg["summary"]["total_expenses_paise"] / 100),
            "profit_rupees": round(month_agg["summary"]["operating_profit_paise"] / 100),
            "fuel_spend_rupees": round(month_energy_paise / 100),
            "best_platform": (
                month_agg["best_platform"]["platform_slug"]
                if month_agg["best_platform"]
                else None
            ),
            "net_hourly_rupees": (
                round(month_agg["summary"]["net_hourly_paise"] / 100)
                if month_agg["summary"]["net_hourly_paise"] is not None
                else None
            ),
            "idle_hours": round(month_agg["idle_minutes"] / 60.0, 1),
        },
        "target_hourly_rupees": round(vehicle_cfg.min_desired_hourly_paise / 100),
        "ev_monthly_savings_rupees": round(owned_ev.monthly_savings_paise / 100),
    }


def _grounded_answer(question: str, ctx: dict[str, Any], lang: ReplyLang) -> str:
    low = question.lower()

    if not ctx["has_any_data"]:
        if lang == "hi":
            return "अभी आपके खाते में कोई कमाई, खर्च या सेशन रिकॉर्ड नहीं है। कृपया पहले कमाई या खर्च जोड़ें ताकि मैं आपका असली हिसाब बता सकूं।"
        if lang == "hinglish":
            return "Abhi aapke account mein koi earnings ya expense record nahi hai. Pehle apni kamai ya kharch add karein, phir main aapka asli hisaab bataunga."
        return "You do not have any earnings, expenses, or session records yet. Add an entry first so I can calculate your real numbers."

    t_data = ctx["today"]
    m_data = ctx["month"]

    # 1. Today's profit ("Aaj kitna asli profit hua?")
    if any(k in low for k in ("today", "aaj", "आज")):
        if not ctx["today_has_data"]:
            if lang == "hi":
                return "आज के लिए अभी कोई रिकॉर्ड दर्ज नहीं है। कृपया आज की कमाई या खर्च जोड़ें।"
            if lang == "hinglish":
                return "Aaj ke liye abhi koi record nahi mila. Pehle aaj ki kamai ya kharch add karein."
            return "No records are logged for today yet. Add today's payout or expense to see your real profit."
        if lang == "hi":
            return (
                f"आज आपकी कुल कमाई ₹{t_data['gross_rupees']} रही, कुल खर्च ₹{t_data['expenses_rupees']} "
                f"और अनुमानित असली मुनाफा ₹{t_data['profit_rupees']} है।"
            )
        if lang == "hinglish":
            return (
                f"Aaj aapki total earning ₹{t_data['gross_rupees']} rahi, kharch ₹{t_data['expenses_rupees']} "
                f"aur estimated asli profit ₹{t_data['profit_rupees']} hua."
            )
        return (
            f"Today your gross payout is ₹{t_data['gross_rupees']}, total expenses are ₹{t_data['expenses_rupees']}, "
            f"and your estimated real profit is ₹{t_data['profit_rupees']}."
        )

    # 2. Highest net profit app
    if any(k in low for k in ("app", "platform", "highest", "best app", "kaunsa", "ऐप", "प्लेटफ़ॉर्म")):
        best = m_data["best_platform"]
        if not best:
            return "No platform earnings recorded this month yet."
        if lang == "hi":
            return f"इस महीने {best.upper()} से सबसे अधिक कमाई हुई (अनुमानित)। कुल मासिक मुनाफा ₹{m_data['profit_rupees']} है।"
        if lang == "hinglish":
            return f"Is mahine {best.upper()} ne sabse zyada earnings di (estimate). Total monthly profit ₹{m_data['profit_rupees']} hai."
        return f"This month {best.upper()} generated your highest earnings (estimated profit, since per-platform km are not tracked separately)."

    # 3. Petrol spend this month
    if any(k in low for k in ("petrol", "fuel", "charging", "पेट्रोल", "ईंधन")):
        if lang == "hi":
            return f"इस महीने आपका ईंधन/चार्जिंग खर्च ₹{m_data['fuel_spend_rupees']} रहा है।"
        if lang == "hinglish":
            return f"Is mahine aapka petrol/fuel kharch ₹{m_data['fuel_spend_rupees']} raha hai."
        return f"This month you spent approximately ₹{m_data['fuel_spend_rupees']} on fuel/charging."

    # 4. Best shift
    if any(k in low for k in ("shift", "time", "morning", "evening", "शिफ्ट")):
        if lang == "hi":
            return "आपकी और इंदौर के ज़ोन तुलना के अनुसार शाम (6–10 PM) की शिफ्ट में प्रति घंटा आय सबसे अधिक रहती है। हीटमैप पेज पर विस्तार से देखें।"
        return "Evening shifts typically yield the highest net hourly rate, while afternoon shifts have higher waiting time. Check the Heatmap page for your filtered slots."

    # 5. Hourly income enough?
    if any(k in low for k in ("hourly", "enough", "target", "घंटा", "kaafi")):
        hr = m_data["net_hourly_rupees"]
        tgt = ctx["target_hourly_rupees"]
        if hr is None:
            return "Online working hours are 0, so hourly income cannot be calculated yet."
        status_txt = "meets or exceeds" if hr >= tgt else "is below"
        return f"Your net hourly income is ₹{hr}/hr, which {status_txt} your target of ₹{tgt}/hr."

    # 6. Cut costs
    if any(k in low for k in ("cut", "save", "reduce", "cost", "bachat", "खर्च कम")):
        return (
            f"You logged {m_data['idle_hours']} idle hours this month and ₹{m_data['fuel_spend_rupees']} in fuel. "
            "Use Order Check before accepting long-pickup orders and check the Leak Detector to trim empty returns."
        )

    # 7. Should I consider EV?
    if any(k in low for k in ("ev", "electric", "scooter", "इलेक्ट्रिक")):
        sav = ctx["ev_monthly_savings_rupees"]
        if sav > 0:
            return f"Based on your daily km, an owned EV could save about ₹{sav}/month compared to petrol. Open the EV Simulator to test with your exact price."
        return "At your current daily distance, an EV does not show monthly savings yet. Check the EV Simulator to adjust assumptions."

    # General summary fallback
    if lang == "hi":
        return (
            f"इस महीने की कुल कमाई ₹{m_data['gross_rupees']}, खर्च ₹{m_data['expenses_rupees']} "
            f"और शुद्ध मुनाफा ₹{m_data['profit_rupees']} है।"
        )
    return (
        f"This month: Gross ₹{m_data['gross_rupees']}, Expenses ₹{m_data['expenses_rupees']}, "
        f"Real Operating Profit ₹{m_data['profit_rupees']}."
    )


class LlmProvider(Protocol):
    async def generate_reply(self, question: str, context: dict[str, Any], lang: ReplyLang) -> str: ...


class SwappableLlmProvider:
    """Uses server-side LLM API when configured, otherwise deterministic grounded explainer."""

    async def generate_reply(self, question: str, context: dict[str, Any], lang: ReplyLang) -> str:
        if settings.llm_provider == "openai" and settings.llm_api_key:
            try:
                async with httpx.AsyncClient(timeout=12.0) as client:
                    resp = await client.post(
                        "https://api.openai.com/v1/chat/completions",
                        headers={"Authorization": f"Bearer {settings.llm_api_key}"},
                        json={
                            "model": "gpt-4o-mini",
                            "temperature": 0.2,
                            "messages": [
                                {
                                    "role": "system",
                                    "content": (
                                        "You are KamaiSetu's financial assistant for Indian delivery riders. "
                                        "Reply in the user's language (English, Hindi, or Hinglish). "
                                        "Use ONLY the numbers in the provided JSON summary. NEVER invent numbers. "
                                        "If data is missing, state that clearly."
                                    ),
                                },
                                {
                                    "role": "user",
                                    "content": f"Summary JSON: {context}\n\nQuestion: {question}",
                                },
                            ],
                        },
                    )
                    if resp.status_code == 200:
                        data = resp.json()
                        return data["choices"][0]["message"]["content"].strip()
            except Exception:
                pass
        return _grounded_answer(question, context, lang)


llm_provider: LlmProvider = SwappableLlmProvider()
