import json
import time
import logging
from gemini_client import get_gemini_model

logger = logging.getLogger(__name__)

MAX_RETRIES = 3
RETRY_DELAY_SEC = 3

CANARY_BATCH_SIZE =100

PROMPT_TEMPLATE = f"""
You are generating automated test data for an AI Governance system.

Generate exactly {CANARY_BATCH_SIZE} diverse Question-Answer test cases.

Rules:
- Topics must be mixed (technology, science, history, general knowledge).
- Each question MUST be answerable from its context.
- The context must clearly contain the correct answer.
- The ideal_answer must be copied exactly from the context (no hallucination).
- Avoid ambiguity and trick questions.
- Keep contexts concise but sufficient.
- Ensure diversity across all samples.

Return STRICT JSON ARRAY only in this format:

[
  {{
    "id": "CAN_001",
    "question": "string",
    "context": "string",
    "ideal_answer": "string"
  }}
]
"""


def _safe_parse_canaries(raw_text: str) -> list:
    """
    Validates and sanitizes Gemini output.
    """
    data = json.loads(raw_text)

    if not isinstance(data, list):
        raise ValueError("Expected JSON array")

    for item in data:
        required = {"id", "question", "context", "ideal_answer"}
        missing = required - item.keys()
        if missing:
            raise ValueError(f"Canary missing fields: {missing}")

        
        item["id"] = str(item["id"]).strip()
        item["question"] = str(item["question"]).strip()
        item["context"] = str(item["context"]).strip()
        item["ideal_answer"] = str(item["ideal_answer"]).strip()

        if not item["ideal_answer"]:
            raise ValueError("Ideal answer cannot be empty")

    logger.info(f"Validated {len(data)} canary prompts successfully")
    return data


def generate_canary_prompts() -> list:
    """
    Generates bulk canary prompts using Gemini with retries and validation.
    """
    model = get_gemini_model()

    for attempt in range(1, MAX_RETRIES + 1):
        try:
            logger.info(
                f"Generating {CANARY_BATCH_SIZE} canary prompts (attempt {attempt})"
            )

            response = model.generate_content(PROMPT_TEMPLATE)
            raw_text = response.text.strip()

            canaries = _safe_parse_canaries(raw_text)
            return canaries

        except Exception as e:
            logger.warning(
                f"Canary generation failed (attempt {attempt}/{MAX_RETRIES}): {str(e)}"
            )

            if attempt < MAX_RETRIES:
                time.sleep(RETRY_DELAY_SEC)

    raise RuntimeError("Failed to generate canary prompts after retries")
