import logging
from datetime import datetime, timedelta
from statistics import mean

from storage_layer import fetch_recent_predictions

logger = logging.getLogger(__name__)

# Time windows
CURRENT_WINDOW_HOURS = 24
BASELINE_WINDOW_HOURS = 48


def _filter_by_time(records, start_time, end_time):
    """
    Filters records between start_time and end_time.
    """
    filtered = []

    for r in records:
        try:
            ts = datetime.fromisoformat(r["timestamp"])
            if start_time <= ts < end_time:
                filtered.append(r)
        except Exception:
            continue

    return filtered


def _compute_window_stats(records):
    """
    Computes metrics for a single time window.
    """
    if not records:
        return {
            "count": 0,
            "accuracy": 0.0,
            "avg_similarity": 0.0,
            "avg_latency": 0.0,
        }

    total = len(records)

    accuracy = sum(
        1 for r in records if r.get("is_correct") is True
    ) / total

    similarities = [
        r.get("similarity", 0.0)
        for r in records
        if isinstance(r.get("similarity"), (int, float))
    ]

    latencies = [
        r.get("latency_ms", 0.0)
        for r in records
        if isinstance(r.get("latency_ms"), (int, float))
    ]

    return {
        "count": total,
        "accuracy": round(accuracy * 100, 2),
        "avg_similarity": round(mean(similarities), 4) if similarities else 0.0,
        "avg_latency": round(mean(latencies), 2) if latencies else 0.0,
    }


def compute_drift_metrics():
    """
    Computes drift metrics comparing current window vs baseline window.
    """
    records = fetch_recent_predictions(limit=1000)

    if not records:
        return {
            "status": "no_data",
            "message": "No governance data available yet."
        }

    now = datetime.utcnow()

    current_start = now - timedelta(hours=CURRENT_WINDOW_HOURS)
    baseline_start = now - timedelta(hours=BASELINE_WINDOW_HOURS)

    current_records = _filter_by_time(
        records,
        current_start,
        now
    )

    baseline_records = _filter_by_time(
        records,
        baseline_start,
        current_start
    )

    current_stats = _compute_window_stats(current_records)
    baseline_stats = _compute_window_stats(baseline_records)

    # Drift calculations
    accuracy_drift = round(
        current_stats["accuracy"] - baseline_stats["accuracy"], 2
    )

    similarity_drift = round(
        current_stats["avg_similarity"] - baseline_stats["avg_similarity"], 4
    )

    volume_drift = current_stats["count"] - baseline_stats["count"]

    # Health evaluation
    drift_risk = "healthy"

    if abs(similarity_drift) > 0.15:
        drift_risk = "warning"

    if abs(similarity_drift) > 0.30:
        drift_risk = "critical"

    metrics = {
        "timestamp": now.isoformat(),
        "current_window_hours": CURRENT_WINDOW_HOURS,
        "baseline_window_hours": BASELINE_WINDOW_HOURS,
        "current": current_stats,
        "baseline": baseline_stats,
        "drift": {
            "accuracy_change_percent": accuracy_drift,
            "similarity_change": similarity_drift,
            "volume_change": volume_drift,
        },
        "risk_level": drift_risk
    }

    logger.info("📉 Drift metrics computed successfully")
    return metrics
