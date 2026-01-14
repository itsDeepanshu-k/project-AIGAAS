# predictor.py
import time
import uuid
import logging
from datetime import datetime

from model_loader import get_model
from validator import validate_input
from storage_layer import save_prediction   # Phase-2 persistence

# ------------------------
# Logging Configuration
# ------------------------
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

# ------------------------
# Constants
# ------------------------
MODEL_VERSION = "qa_v1_distilbert_squad"
CONFIDENCE_THRESHOLD = 0.25   # Frontend flag threshold (tunable later)

# ------------------------
# Core Prediction Function
# ------------------------
def predict_answer(question: str, context: str):
    """
    Validates input, runs inference, and returns a structured response
    with governance-ready metadata and confidence signals.
    """

    # 1️⃣ Validation
    validate_input(question, context)

    # 2️⃣ Model Load (lazy singleton)
    qa_model = get_model()

    # 3️⃣ Inference + Latency
    start_time = time.time()
    try:
        result = qa_model(question=question, context=context)
    except Exception as e:
        logger.error(f"Inference failed: {str(e)}")
        raise RuntimeError("Model failed to process the request.")

    latency_ms = int((time.time() - start_time) * 1000)

    # 4️⃣ Safe extraction
    raw_score = float(result.get("score", 0.0))
    answer = result.get("answer", "")

    # Signal-only low confidence flag
    low_confidence = raw_score < CONFIDENCE_THRESHOLD
    if low_confidence:
        logger.warning(
            f"Low confidence detected | score={raw_score:.4f} | question='{question}'"
        )

    # 5️⃣ API Response (stable contract)
    response = {
        "request_id": str(uuid.uuid4()),
        "question": question,
        "answer": answer,
        "confidence": round(raw_score, 4),
        "low_confidence": low_confidence,
        "model_version": MODEL_VERSION,
        "latency_ms": latency_ms,
        "timestamp": datetime.utcnow().isoformat()
    }

    # 6️⃣ DB Record (internal – flexible schema)
    db_record = {
        **response,
        "context_preview": context[:120],
        "raw_score": raw_score
    }

    # 7️⃣ Persist to MongoDB (Phase-2)
    # DB failure should NOT break API response
    try:
        save_prediction(db_record)
    except Exception as e:
        logger.error(f"Non-blocking DB save failed: {str(e)}")

    logger.info(
        f"Request processed | id={response['request_id']} | "
        f"latency={latency_ms}ms | confidence={raw_score:.4f}"
    )

    return response
