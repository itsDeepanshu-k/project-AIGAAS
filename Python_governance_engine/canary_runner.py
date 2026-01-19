import logging
from datetime import datetime

from canary_generator import generate_canary_prompts
from predictor import predict_answer
from gemini_judge import judge_bulk_answers
from storage_layer import save_prediction
from metrics.bertscore_metrics import compute_bertscore_batch

logger = logging.getLogger(__name__)


def run_canary_cycle():
    """
    Runs full Canary Governance Cycle:
    1. Generate canary prompts (Gemini)
    2. Run local model inference
    3. Bulk audit using Gemini judge
    4. Merge + store governance records in MongoDB
    """

    try:
        logger.info("Starting Bulk Canary Governance Cycle")

        canaries = generate_canary_prompts()
        logger.info(f"Generated {len(canaries)} canaries")

        if not canaries:
            raise RuntimeError("No canaries generated")

       #local interference
        predictions = []

        for idx, canary in enumerate(canaries, start=1):
            try:
                logger.info(
                    f"Running inference {idx}/{len(canaries)} | {canary['id']}"
                )

                response = predict_answer(
                    question=canary["question"],
                    context=canary["context"]
                )

                predictions.append({
                    "canary_id": canary["id"],
                    "question": canary["question"],
                    "context": canary["context"],
                    "ideal_answer": canary["ideal_answer"],
                    "model_answer": response["answer"],
                    "confidence": response["confidence"],
                    "latency_ms": response["latency_ms"],
                    "model_version": response["model_version"],
                    "timestamp": response["timestamp"]
                })

            except Exception as e:
                logger.error(f" Inference failed for {canary['id']}: {str(e)}")

        if not predictions:
            raise RuntimeError("All inferences failed — no predictions generated")

        logger.info(" Local inference completed")
                # -------------------------------
        # 🧠 BERTScore Batch Computation
        # -------------------------------

        model_answers = [p["model_answer"] for p in predictions]
        ideal_answers = [p["ideal_answer"] for p in predictions]

        bert_scores = compute_bertscore_batch(
            candidates=model_answers,
            references=ideal_answers
        )

        logger.info("🧠 BERTScore computation completed")

#Audit
        logger.info(" Starting bulk Gemini audit")
        judgments = judge_bulk_answers(predictions)

        if not judgments:
            raise RuntimeError("Gemini returned empty audit results")

       #partiallyy audit check
        if len(judgments) != len(predictions):
            logger.warning(
                f" Partial audit detected | "
                f"predictions={len(predictions)} | judgments={len(judgments)}"
            )

            judged_ids = {j["id"] for j in judgments}
            missing = [
                p["canary_id"] for p in predictions
                if p["canary_id"] not in judged_ids
            ]

            logger.warning(f" Missing audit IDs: {missing}")

        
        # Merge + Persist Governance Records
        
        judgment_map = {j["id"]: j for j in judgments}
        saved_count = 0

        for pred in predictions:
            canary_id = pred["canary_id"]
            judgment = judgment_map.get(canary_id)

            if not judgment:
                logger.warning(f"Skipping save for {canary_id} (no audit result)")
                continue

            governance_record = {
                **pred,
                "is_correct": judgment["is_correct"],
                "similarity": judgment["similarity"],
                "bert_similarity": bert_scores[predictions.index(pred)],
                "audit_reason": judgment["reason"],
                "pipeline": "bulk_canary",
                "judge": "gemini",
                "audit_timestamp": datetime.utcnow().isoformat()
            }

            try:
                save_prediction(governance_record)
                saved_count += 1
            except Exception as e:
                logger.error(f" Failed to save record {canary_id}: {str(e)}")

        logger.info(f" Saved {saved_count}/{len(predictions)} governance records")

        
        return {
            "total_canaries": len(canaries),
            "predicted": len(predictions),
            "audited": len(judgments),
            "stored": saved_count,
            "pipeline": "bulk_canary",
            
        }

    except Exception as e:
        logger.exception(" Canary pipeline crashed")
        return {
            "status": "failed",
            "error": str(e)
        }
