"""
Shared utility helpers.
"""
from datetime import datetime, timedelta


def format_percentage(score: int, total: int) -> float:
    """Safely format a score as a percentage."""
    if total == 0:
        return 0.0
    return round((score / total) * 100, 1)


def time_ago(dt: datetime) -> str:
    """Return a human-readable 'time ago' string."""
    delta = datetime.utcnow() - dt
    if delta < timedelta(minutes=1):
        return "just now"
    elif delta < timedelta(hours=1):
        mins = int(delta.total_seconds() / 60)
        return f"{mins}m ago"
    elif delta < timedelta(days=1):
        hours = int(delta.total_seconds() / 3600)
        return f"{hours}h ago"
    elif delta < timedelta(days=30):
        days = delta.days
        return f"{days}d ago"
    else:
        return dt.strftime("%b %d, %Y")


def clamp(value, min_val, max_val):
    """Clamp a value within a range."""
    return max(min_val, min(max_val, value))
