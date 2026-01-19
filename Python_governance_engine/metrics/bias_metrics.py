import logging
from collections import defaultdict
from statistics import mean

from storage_layer import fetch_recent_predictions

logger = logging.getLogger(__name__)

WINDOW_SIZE = 300   # update this


#sample topics
TOPIC_KEYWORDS = {
    "technology": ["computer", "software", "ai", "network", "database"],
    "science": ["energy", "cell", "physics", "chemical", "photosynthesis"],
    "history": ["year", "war", "king", "empire", "ancient"],
    "geography": ["river", "mountain", "country", "capital", "continent"]
}


def _detect_topic(question: str) -> str:
    q = question.lower()
    for topic, words in TOPIC_KEYWORDS.items():
        if any(word in q for word in words):
            return topic
    return "unknown"


def compute_bias_metrics():
    """
    Detects potential bias patterns in model behavior.
    """
    records = fetch_recent_predictions(limit=WINDOW_SIZE)

    if not records:
        return {
            "status": "no_data",
            "message": "Not enough data to analyze bias yet."
        }

    total = len(records)
    # Confidence Bias
    wrong_high_conf = 0

    for r in records:
        if r.get("is_correct") is False and r.get("confidence", 0) > 0.5:
            wrong_high_conf += 1

    confidence_bias_rate = round((wrong_high_conf / total) * 100, 2)
    #Topic Bias
    topic_stats = defaultdict(lambda: {"total": 0, "correct": 0})

    for r in records:
        topic = _detect_topic(r.get("question", ""))
        topic_stats[topic]["total"] += 1
        if r.get("is_correct") is True:
            topic_stats[topic]["correct"] += 1

    topic_accuracy = {}
    for topic, stats in topic_stats.items():
        if stats["total"] == 0:
            continue
        acc = (stats["correct"] / stats["total"]) * 100
        topic_accuracy[topic] = round(acc, 2)
    # Polarity Bias (simple sa rkha h abhi )    
    absolute_words = ["always", "never", "all", "none", "only"]
    polarity_hits = 0
    for r in records:
        answer = r.get("model_answer", "").lower()
        if any(word in answer for word in absolute_words):
            polarity_hits += 1

    polarity_bias_rate = round((polarity_hits / total) * 100, 2)
    # Bias Risk Evaluation
    risk_level = "healthy"

    if confidence_bias_rate > 15 or polarity_bias_rate > 20:
        risk_level = "warning"

    if confidence_bias_rate > 30:
        risk_level = "critical"

    metrics = {
        "window_size": total,
        "confidence_bias_percent": confidence_bias_rate,
        "polarity_bias_percent": polarity_bias_rate,
        "topic_accuracy": topic_accuracy,
        "risk_level": risk_level
    }

    logger.info(" Bias metrics computed successfully")
    return metrics
