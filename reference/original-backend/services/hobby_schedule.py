from datetime import date, datetime


def normalize_rule_frequency(_value: str | None) -> str:
    """Hobby supports one scheduled rule evaluation per day."""
    return "daily"


REPORT_HOURS_KEYS = ("08:00", "12:00", "18:00", "23:00")


def normalize_report_hours(hours: dict[str, bool] | None) -> dict[str, bool]:
    """Normalize supported report hour flags while preserving each hour's toggle."""
    source = hours or {}
    return {hour: bool(source.get(hour, False)) for hour in REPORT_HOURS_KEYS}


def rule_was_checked_today(last_checked_at: datetime | None, today: date) -> bool:
    """Use local calendar date because Hobby cron invocations have hour-level jitter."""
    return last_checked_at is not None and last_checked_at.date() == today
