import logging
import torch
from transformers import pipeline

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

MODEL_NAME = "distilbert/distilbert-base-cased"
qa_pipeline = None


def get_model():
    global qa_pipeline

    if qa_pipeline is None:
        logger.info(f"-- Initialising Model: {MODEL_NAME} ---")

        try:
            # Auto-select device
            if torch.cuda.is_available():
                device = 0   # First GPU
                device_name = torch.cuda.get_device_name(0)
                logger.info(f"🚀 Using GPU: {device_name}")
            else:
                device = -1  # CPU
                logger.warning("⚠️ GPU not available, falling back to CPU")

            qa_pipeline = pipeline(
                "question-answering",
                model=MODEL_NAME,
                tokenizer=MODEL_NAME,
                device=device
            )

            logger.info("--- Model Loaded Successfully ---")

        except Exception as e:
            logger.error(f"Failed to load model: {str(e)}")
            raise RuntimeError("Could not initialise the NLP pipeline")

    return qa_pipeline
