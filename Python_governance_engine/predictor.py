import time
import uuid
import logging
from datetime import datetime

from model_loader import get_model
from validator import validate_input
 

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s"
)
logger = logging.getLogger(__name__)

MODEL_VERSION = "qa_v1_distilbert_squad"
CONFIDENCE_THRESHOLD = 0.25   # Frontend flag threshold 

# Garbage tokens 
GARBAGE_ANSWERS = {"", ".", ",", "?", "!", ":", ";"}

# Core Prediction Function
def predict_answer(question: str, context: str):
    """
    Validates input, runs inference, and returns a structured response
    with governance-ready metadata and confidence signals.
    """

 
    validate_input(question, context)

    
    qa_model = get_model()

    
    start_time = time.time()
    try:
        result = qa_model(question=question, context=context)
    except Exception as e:
        logger.error(f"Inference failed: {str(e)}")
        raise RuntimeError("Model failed to process the request.")

    latency_ms = int((time.time() - start_time) * 1000)


    raw_score = float(result.get("score", 0.0))
    answer = str(result.get("answer", "")).strip()

    garbage_detected = answer.lower() in GARBAGE_ANSWERS
    if garbage_detected:
        logger.warning(f"Garbage answer detected: '{answer}'")
        answer = ""

    low_confidence = (
        raw_score < CONFIDENCE_THRESHOLD
        or garbage_detected
        or len(answer) < 2
    )

    if low_confidence:
        logger.warning(
            f"Low confidence detected | score={raw_score:.4f} | answer='{answer}'"
        )

  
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

    db_record = {
        **response,
        "context_preview": context[:120],
        "raw_score": raw_score,
        "garbage_detected": garbage_detected
    }

    

    logger.info(
        f"Request processed | id={response['request_id']} | "
        f"latency={latency_ms}ms | confidence={raw_score:.4f}"
    )

    return response
