from datetime import datetime, timedelta
from storage_layer import get_db_collection


WINDOW_HOURS = 24   # rolling governance window


def compute_governance_metrics():
    """
    Computes governance metrics using time windows.
    Detects drift and evolution trends.
    """
    collection = get_db_collection()

    now = datetime.utcnow()
    current_window_start = now - timedelta(hours=WINDOW_HOURS)
    previous_window_start = now - timedelta(hours=WINDOW_HOURS * 2)

    # Fetch windows
    current_data = list(collection.find({
        "timestamp": {"$gte": current_window_start.isoformat()}
    }))

    previous_data = list(collection.find({
        "timestamp": {
            "$gte": previous_window_start.isoformat(),
            "$lt": current_window_start.isoformat()
        }
    }))

    if not current_data:
        return {
            "status": "no_data",
            "message": "Not enough governance data yet."
        }

    # Helper
    def calc_stats(data):
        if not data:
            return {"acc": 0.0, "sim": 0.0}

        total = len(data)
        acc = sum(1 for r in data if r.get("is_correct") is True) / total
        sim = sum(r.get("similarity", 0.0) for r in data) / total

        return {
            "acc": acc,
            "sim": sim
        }

    curr = calc_stats(current_data)
    prev = calc_stats(previous_data)

    semantic_drift = round(prev["sim"] - curr["sim"], 4)
    accuracy_change = round((curr["acc"] - prev["acc"]) * 100, 2)

    status = "Healthy"
    if semantic_drift > 0.1:
        status = "Warning: Drift Detected"

    return {
        "timestamp": now.isoformat(),
        "window_hours": WINDOW_HOURS,
        "current": {
            "accuracy_percent": round(curr["acc"] * 100, 2),
            "avg_similarity": round(curr["sim"], 4),
            "sample_size": len(current_data)
        },
        "evolution": {
            "accuracy_change_percent": accuracy_change,
            "semantic_drift": semantic_drift,
            "status": status
        }
    }
