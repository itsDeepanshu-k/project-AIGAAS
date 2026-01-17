# gemini_judge.py
import json
import time
import logging
import traceback
from typing import List, Dict
from gemini_client import get_gemini_model

logger = logging.getLogger(__name__)

MAX_RETRIES = 3
RETRY_DELAY_SEC = 3

BULK_JUDGE_PROMPT = """
You are an AI Governance Auditor.

You will receive a JSON array of evaluation items.
Each item contains:
- id
- question
- context
- ideal_answer
- model_answer

Your task:
1. Compare model_answer with ideal_answer using the context.
2. Decide if the model answer is factually correct.
3. Provide a semantic similarity score between 0.0 and 1.0.
4. Give a short reason.

Return STRICT JSON ARRAY only in this format:

[
  {{
    "id": "string",
    "is_correct": true,
    "similarity": 0.0,
    "reason": "string"
  }}
]

Evaluation Data:
{payload}
"""



def judge_bulk_answers(items: List[Dict]) -> List[Dict]:
    model = get_gemini_model()

    payload_json = json.dumps(items, ensure_ascii=False)
    prompt = BULK_JUDGE_PROMPT.format(payload=payload_json)

    for attempt in range(1, MAX_RETRIES + 1):
        try:
            logger.info(f"Bulk judging {len(items)} answers (attempt {attempt})")

            response = model.generate_content(prompt)
            raw_text = response.text.strip()

            logger.debug(" Raw Gemini response:")
            logger.debug(raw_text)

            parsed = json.loads(raw_text)

            if not isinstance(parsed, list):
                raise ValueError("Judge response must be JSON array")

            results = []
            for item in parsed:
                results.append({
                    "id": str(item.get("id")),
                    "is_correct": bool(item.get("is_correct")),
                    "similarity": round(float(item.get("similarity", 0.0)), 4),
                    "reason": str(item.get("reason", "")).strip()
                })

            logger.info(" Bulk judgment completed successfully")
            return results

        except Exception:
            logger.warning(f" Bulk judge attempt {attempt} failed")
            logger.warning(traceback.format_exc())

            if attempt < MAX_RETRIES:
                time.sleep(RETRY_DELAY_SEC)

    raise RuntimeError("Gemini bulk judge failed after all retries")



