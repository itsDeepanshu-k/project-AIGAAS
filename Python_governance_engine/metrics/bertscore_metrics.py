import logging
from bert_score import score
import torch

logger = logging.getLogger(__name__)

# Auto device selection
DEVICE = "cuda" if torch.cuda.is_available() else "cpu"
MODEL_TYPE = "bert-base-uncased"


def compute_bertscore_batch(candidates: list, references: list) -> list:
    """
    Computes batch BERTScore F1 similarity between model answers and reference answers.
    Returns list of float scores aligned with input order.
    """

    if not candidates:
        return []

    if len(candidates) != len(references):
        raise ValueError("Candidates and references length mismatch")

    try:
        logger.info(f" BERTScore running on device: {DEVICE}")
        logger.info(f" Computing BERTScore for batch size: {len(candidates)}")

        
        _, _, F1 = score(
            candidates,
            references,
            model_type=MODEL_TYPE,
            lang="en",
            device=DEVICE,      
            verbose=False
        )

        scores = [round(f.item(), 4) for f in F1]
        return scores

    except Exception as e:
        logger.error(f" Bulk BERTScore failed: {e}")
        return [0.0] * len(candidates)
