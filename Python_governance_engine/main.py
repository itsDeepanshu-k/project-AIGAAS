from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

from predictor import predict_answer
from canary_runner import run_canary_cycle
from storage_layer import save_prediction

app = FastAPI(title="AIGaaS – Phase 1 QA Engine")


class QARequest(BaseModel):
    question: str
    context: str


@app.get("/health")
def health():
    return {"status": "ok"}


# ------------------------
# User Prediction Endpoint
# ------------------------
@app.post("/predict")
def predict(req: QARequest):
    try:
        response = predict_answer(req.question, req.context)

        # ✅ Persist ONLY user traffic here
        try:
            save_prediction({
                **response,
                "pipeline": "user_request"
            })
        except Exception as e:
            # Non-blocking DB failure
            print(f"DB save failed for user request: {str(e)}")

        return response

    except ValueError as e:
        raise HTTPException(status_code=422, detail=str(e))

    except Exception:
        raise HTTPException(status_code=500, detail="Internal Server Error")


# ------------------------
# Canary Governance Runner
# ------------------------
@app.post("/run-canary")
def run_canary():
    try:
        return {
            "status": "completed",
            "results": run_canary_cycle()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
