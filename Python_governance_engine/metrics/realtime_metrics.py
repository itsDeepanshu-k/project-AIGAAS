import logging
from statistics import mean
from storage_layer import fetch_recent_predictions

logger = logging.getLogger(__name__)

WINDOW_SIZE = 200   # sliding window size


def compute_realtime_metrics():
    """
    Computes rolling operational metrics from recent predictions.
    Used for dashboards & live monitoring.
    """
    records = fetch_recent_predictions(limit=WINDOW_SIZE)

    if not records:
        return {
            "status": "no_data",
            "message": "No governance data available yet."
        }

    total = len(records)

    correct_count = 0
    similarities = []
    bert_similarities = []
    latencies = []
    low_confidence_count = 0
    canary_count = 0
    prod_count = 0

    for r in records:
        # Accuracy
        if r.get("is_correct") is True:
            correct_count += 1

        # Similarity (Gemini judge)
        if isinstance(r.get("similarity"), (int, float)):
            similarities.append(r["similarity"])

        # BERTScore similarity (canary-only; stored as bert_similarity)
        if isinstance(r.get("bert_similarity"), (int, float)):
            bert_similarities.append(r["bert_similarity"])

        # Latency
        if isinstance(r.get("latency_ms"), (int, float)):
            latencies.append(r["latency_ms"])

        # Low confidence
        if r.get("low_confidence") is True:
            low_confidence_count += 1

        # Pipeline split
        if r.get("pipeline") == "bulk_canary":
            canary_count += 1
        else:
            prod_count += 1

    accuracy = round((correct_count / total) * 100, 2)
    avg_similarity = round(mean(similarities), 4) if similarities else 0.0
    avg_bert_similarity = round(mean(bert_similarities), 4) if bert_similarities else None
    avg_latency = round(mean(latencies), 2) if latencies else 0.0
    low_conf_rate = round((low_confidence_count / total) * 100, 2)

    metrics = {
        "window_size": total,
        "accuracy_percent": accuracy,
        "avg_similarity": avg_similarity,
        "avg_bert_similarity": avg_bert_similarity,
        "avg_latency_ms": avg_latency,
        "low_confidence_rate_percent": low_conf_rate,
        "canary_records": canary_count,
        "production_records": prod_count
    }

    logger.info("📊 Realtime metrics computed successfully")
    return metrics
