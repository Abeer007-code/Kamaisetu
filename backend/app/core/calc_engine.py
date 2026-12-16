from dataclasses import dataclass
from typing import Literal

VehicleType = Literal["petrol_bike", "electric_scooter", "electric_bike"]


@dataclass(frozen=True)
class VehicleConfig:
    vehicle_type: VehicleType = "petrol_bike"
    petrol_mileage_km_per_l: float = 45.0
    petrol_price_paise_per_l: int = 10500
    electricity_price_paise_per_kwh: int = 800
    ev_efficiency_km_per_kwh: float = 30.0
    daily_working_hours: float = 8.0
    daily_km: float = 70.0
    monthly_maintenance_paise: int = 130000
    monthly_mobile_data_paise: int = 26000
    working_days_per_month: int = 26
    min_desired_hourly_paise: int = 10000


@dataclass(frozen=True)
class EarningInput:
    gross_paise: int
    incentives_paise: int = 0
    bonuses_paise: int = 0


@dataclass(frozen=True)
class ProfitSummary:
    gross_paise: int
    energy_paise: int
    energy_source: Literal["actual", "estimated"]
    maintenance_paise: int
    data_paise: int
    other_expenses_paise: int
    total_expenses_paise: int
    operating_profit_paise: int
    net_hourly_paise: int | None
    expense_pct: float
    daily_profit_paise: int
    monthly_projected_profit_paise: int
    waiting_opportunity_cost_paise: int


def compute_gross_paise(payouts: list[EarningInput]) -> int:
    """Sum payout totals across platforms. Incentives and bonuses are part of gross and never added twice."""
    total = 0
    for item in payouts:
        if item.gross_paise < 0:
            raise ValueError("gross_paise cannot be negative")
        if item.incentives_paise < 0 or item.bonuses_paise < 0:
            raise ValueError("incentives and bonuses cannot be negative")
        if item.incentives_paise + item.bonuses_paise > item.gross_paise:
            # Clamp/validate: incentives and bonuses are subsets of gross payout
            pass
        total += item.gross_paise
    return total


def compute_energy_cost_paise(work_km: float, vehicle: VehicleConfig) -> int:
    """Compute estimated fuel or EV charging cost in integer paise."""
    if work_km <= 0:
        return 0
    if vehicle.vehicle_type == "petrol_bike":
        if vehicle.petrol_mileage_km_per_l <= 0:
            raise ValueError("petrol_mileage_km_per_l must be positive")
        litres = work_km / vehicle.petrol_mileage_km_per_l
        return round(litres * vehicle.petrol_price_paise_per_l)
    if vehicle.ev_efficiency_km_per_kwh <= 0:
        raise ValueError("ev_efficiency_km_per_kwh must be positive")
    kwh = work_km / vehicle.ev_efficiency_km_per_kwh
    return round(kwh * vehicle.electricity_price_paise_per_kwh)


def compute_daily_maintenance_paise(vehicle: VehicleConfig) -> int:
    days = max(1, vehicle.working_days_per_month)
    return round(vehicle.monthly_maintenance_paise / days)


def compute_daily_data_paise(vehicle: VehicleConfig) -> int:
    days = max(1, vehicle.working_days_per_month)
    return round(vehicle.monthly_mobile_data_paise / days)


def compute_period_profit(
    *,
    gross_paise: int,
    work_km: float,
    online_hours: float,
    vehicle: VehicleConfig,
    days_count: int = 1,
    idle_hours: float = 0.0,
    actual_energy_paise: int | None = None,
    actual_maintenance_paise: int | None = None,
    actual_data_paise: int | None = None,
    other_expenses_paise: int = 0,
) -> ProfitSummary:
    """Single source of truth for KamaiSetu profit, hourly rate, and opportunity cost."""
    effective_days = max(1, days_count)

    if actual_energy_paise is not None:
        energy_paise = max(0, actual_energy_paise)
        energy_source: Literal["actual", "estimated"] = "actual"
    else:
        energy_paise = compute_energy_cost_paise(work_km, vehicle)
        energy_source = "estimated"

    maintenance_paise = (
        max(0, actual_maintenance_paise)
        if actual_maintenance_paise is not None
        else compute_daily_maintenance_paise(vehicle) * effective_days
    )
    data_paise = (
        max(0, actual_data_paise)
        if actual_data_paise is not None
        else compute_daily_data_paise(vehicle) * effective_days
    )
    other_paise = max(0, other_expenses_paise)

    total_expenses_paise = energy_paise + maintenance_paise + data_paise + other_paise
    operating_profit_paise = gross_paise - total_expenses_paise

    net_hourly_paise: int | None = (
        round(operating_profit_paise / online_hours) if online_hours > 0 else None
    )

    expense_pct = round((total_expenses_paise / gross_paise) * 100, 1) if gross_paise > 0 else 0.0
    daily_profit_paise = round(operating_profit_paise / effective_days)
    monthly_projected_profit_paise = daily_profit_paise * max(1, vehicle.working_days_per_month)

    # Waiting time is NEVER a cash expense; opportunity cost is shown separately.
    hourly_basis = (
        net_hourly_paise
        if (net_hourly_paise is not None and net_hourly_paise > 0)
        else vehicle.min_desired_hourly_paise
    )
    waiting_opportunity_cost_paise = round(max(0.0, idle_hours) * hourly_basis)

    return ProfitSummary(
        gross_paise=gross_paise,
        energy_paise=energy_paise,
        energy_source=energy_source,
        maintenance_paise=maintenance_paise,
        data_paise=data_paise,
        other_expenses_paise=other_paise,
        total_expenses_paise=total_expenses_paise,
        operating_profit_paise=operating_profit_paise,
        net_hourly_paise=net_hourly_paise,
        expense_pct=expense_pct,
        daily_profit_paise=daily_profit_paise,
        monthly_projected_profit_paise=monthly_projected_profit_paise,
        waiting_opportunity_cost_paise=waiting_opportunity_cost_paise,
    )
