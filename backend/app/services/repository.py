import sqlite3
import uuid
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

DEFAULT_PLATFORMS = [
    ("zomato", "Zomato", 1),
    ("swiggy", "Swiggy", 2),
    ("blinkit", "Blinkit", 3),
    ("zepto", "Zepto", 4),
    ("rapido", "Rapido", 5),
    ("independent", "Independent", 6),
]


class LocalRepository:
    """SQLite-backed user-isolated repository for local development and tests."""

    def __init__(self, db_path: str | Path = "kamaisetu_local.db") -> None:
        self.db_path = str(db_path)
        self._init_db()

    def _connect(self) -> sqlite3.Connection:
        conn = sqlite3.connect(self.db_path)
        conn.row_factory = sqlite3.Row
        conn.execute("PRAGMA foreign_keys = ON;")
        return conn

    def _init_db(self) -> None:
        with self._connect() as conn:
            conn.executescript(
                """
                CREATE TABLE IF NOT EXISTS platforms (
                    id TEXT PRIMARY KEY,
                    slug TEXT NOT NULL UNIQUE,
                    name TEXT NOT NULL,
                    is_active INTEGER NOT NULL DEFAULT 1,
                    sort_order INTEGER NOT NULL DEFAULT 0
                );

                CREATE TABLE IF NOT EXISTS rider_profiles (
                    user_id TEXT PRIMARY KEY,
                    email TEXT NOT NULL DEFAULT '',
                    full_name TEXT NOT NULL DEFAULT '',
                    city TEXT NOT NULL DEFAULT 'Indore',
                    preferred_language TEXT NOT NULL DEFAULT 'en',
                    onboarding_completed INTEGER NOT NULL DEFAULT 0,
                    updated_at TEXT NOT NULL
                );

                CREATE TABLE IF NOT EXISTS earnings_records (
                    id TEXT PRIMARY KEY,
                    user_id TEXT NOT NULL,
                    platform_slug TEXT NOT NULL,
                    record_date TEXT NOT NULL,
                    gross_paise INTEGER NOT NULL,
                    incentives_paise INTEGER NOT NULL DEFAULT 0,
                    bonuses_paise INTEGER NOT NULL DEFAULT 0,
                    other_payout_paise INTEGER NOT NULL DEFAULT 0,
                    completed_orders INTEGER NOT NULL DEFAULT 0,
                    source TEXT NOT NULL DEFAULT 'manual',
                    is_demo INTEGER NOT NULL DEFAULT 0,
                    notes TEXT NOT NULL DEFAULT '',
                    created_at TEXT NOT NULL,
                    updated_at TEXT NOT NULL
                );
                CREATE INDEX IF NOT EXISTS idx_earnings_user_date
                    ON earnings_records(user_id, record_date DESC);
                """
            )
            for slug, name, sort_order in DEFAULT_PLATFORMS:
                conn.execute(
                    """
                    INSERT INTO platforms (id, slug, name, is_active, sort_order)
                    VALUES (?, ?, ?, 1, ?)
                    ON CONFLICT(slug) DO UPDATE SET name = excluded.name, sort_order = excluded.sort_order
                    """,
                    (str(uuid.uuid5(uuid.NAMESPACE_DNS, f"kamaisetu.platform.{slug}")), slug, name, sort_order),
                )

    def list_platforms(self) -> list[dict[str, Any]]:
        with self._connect() as conn:
            rows = conn.execute(
                "SELECT id, slug, name, is_active, sort_order FROM platforms WHERE is_active = 1 ORDER BY sort_order ASC"
            ).fetchall()
        return [
            {
                "id": r["id"],
                "slug": r["slug"],
                "name": r["name"],
                "is_active": bool(r["is_active"]),
                "sort_order": r["sort_order"],
            }
            for r in rows
        ]

    def get_or_create_profile(self, user_id: str, email: str = "") -> dict[str, Any]:
        now = datetime.now(timezone.utc).isoformat()
        with self._connect() as conn:
            row = conn.execute(
                "SELECT * FROM rider_profiles WHERE user_id = ?", (user_id,)
            ).fetchone()
            if row is None:
                conn.execute(
                    """
                    INSERT INTO rider_profiles (user_id, email, full_name, city, preferred_language, onboarding_completed, updated_at)
                    VALUES (?, ?, '', 'Indore', 'en', 0, ?)
                    """,
                    (user_id, email, now),
                )
                row = conn.execute(
                    "SELECT * FROM rider_profiles WHERE user_id = ?", (user_id,)
                ).fetchone()
        return {
            "user_id": row["user_id"],
            "email": row["email"],
            "full_name": row["full_name"],
            "city": row["city"],
            "preferred_language": row["preferred_language"],
            "onboarding_completed": bool(row["onboarding_completed"]),
            "updated_at": row["updated_at"],
        }

    def update_profile(
        self,
        user_id: str,
        email: str,
        full_name: str,
        city: str,
        preferred_language: str,
        onboarding_completed: bool | None = None,
    ) -> dict[str, Any]:
        existing = self.get_or_create_profile(user_id, email)
        now = datetime.now(timezone.utc).isoformat()
        next_onboarding = (
            existing["onboarding_completed"]
            if onboarding_completed is None
            else onboarding_completed
        )
        with self._connect() as conn:
            conn.execute(
                """
                UPDATE rider_profiles
                SET email = ?, full_name = ?, city = ?, preferred_language = ?, onboarding_completed = ?, updated_at = ?
                WHERE user_id = ?
                """,
                (
                    email or existing["email"],
                    full_name,
                    city,
                    preferred_language,
                    int(next_onboarding),
                    now,
                    user_id,
                ),
            )
        return self.get_or_create_profile(user_id, email)

    def create_earning(self, user_id: str, data: dict[str, Any]) -> dict[str, Any]:
        record_id = str(uuid.uuid4())
        now = datetime.now(timezone.utc).isoformat()
        with self._connect() as conn:
            conn.execute(
                """
                INSERT INTO earnings_records (
                    id, user_id, platform_slug, record_date, gross_paise,
                    incentives_paise, bonuses_paise, other_payout_paise,
                    completed_orders, source, is_demo, notes, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    record_id,
                    user_id,
                    data["platform_slug"],
                    data["record_date"],
                    data["gross_paise"],
                    data.get("incentives_paise", 0),
                    data.get("bonuses_paise", 0),
                    data.get("other_payout_paise", 0),
                    data.get("completed_orders", 0),
                    data.get("source", "manual"),
                    int(data.get("is_demo", False)),
                    data.get("notes", ""),
                    now,
                    now,
                ),
            )
        return self.get_earning(user_id, record_id)  # type: ignore[return-value]

    def list_earnings(self, user_id: str) -> list[dict[str, Any]]:
        with self._connect() as conn:
            rows = conn.execute(
                "SELECT * FROM earnings_records WHERE user_id = ? ORDER BY record_date DESC, created_at DESC",
                (user_id,),
            ).fetchall()
        return [self._row_to_earning(r) for r in rows]

    def get_earning(self, user_id: str, record_id: str) -> dict[str, Any] | None:
        with self._connect() as conn:
            row = conn.execute(
                "SELECT * FROM earnings_records WHERE id = ? AND user_id = ?",
                (record_id, user_id),
            ).fetchone()
        return self._row_to_earning(row) if row else None

    def delete_earning(self, user_id: str, record_id: str) -> bool:
        with self._connect() as conn:
            cur = conn.execute(
                "DELETE FROM earnings_records WHERE id = ? AND user_id = ?",
                (record_id, user_id),
            )
        return cur.rowcount > 0

    @staticmethod
    def _row_to_earning(row: sqlite3.Row) -> dict[str, Any]:
        return {
            "id": row["id"],
            "user_id": row["user_id"],
            "platform_slug": row["platform_slug"],
            "record_date": row["record_date"],
            "gross_paise": row["gross_paise"],
            "incentives_paise": row["incentives_paise"],
            "bonuses_paise": row["bonuses_paise"],
            "other_payout_paise": row["other_payout_paise"],
            "completed_orders": row["completed_orders"],
            "source": row["source"],
            "is_demo": bool(row["is_demo"]),
            "notes": row["notes"],
            "created_at": row["created_at"],
            "updated_at": row["updated_at"],
        }


repo = LocalRepository()
