# main.py
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from predictor import predict_answer

app = FastAPI(title="AIGaaS – Phase 1 QA Engine")

# ------------------------
# Request Schema
# ------------------------
class QARequest(BaseModel):
    question: str
    context: str

# ------------------------
# Health Check (optional but useful)
# ------------------------
@app.get("/health")
def health():
    return {"status": "ok"}

# ------------------------
# Prediction Endpoint
# ------------------------
@app.post("/predict")
def predict(req: QARequest):
    try:
        return predict_answer(req.question, req.context)

    except ValueError as e:
        # Validation errors
        raise HTTPException(status_code=422, detail=str(e))

    except Exception as e:
        # Internal system errors
        raise HTTPException(status_code=500, detail="Internal Server Error")
