from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from predictor import predict_answer
from canary_runner import run_canary_cycle
from storage_layer import save_prediction
from metrics.realtime_metrics import compute_realtime_metrics
from metrics.governance_metrics import compute_governance_metrics
from metrics.drifts_metrics import compute_drift_metrics
from metrics.bias_metrics import compute_bias_metrics

app = FastAPI(title="AIGaaS – Phase 1 QA Engine")
class QARequest(BaseModel):
    question: str
    context: str
@app.get("/health")
def health():
    return {"status": "ok"}
#End points
@app.post("/predict")
def predict(req: QARequest):
    try:
        response = predict_answer(req.question, req.context)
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


@app.post("/run-canary")
def run_canary():
    try:
        return {
            "status": "completed",
            "results": run_canary_cycle()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
@app.get("/metrics/realtime")
def realtime_metrics():
    try:
        return compute_realtime_metrics()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/metrics/governance")
def governance_metrics():
    try:
        return compute_governance_metrics()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/metrics/drift")
def drift_metrics():
    try:
        return compute_drift_metrics()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
@app.get("/metrics/bias")
def bias_metrics():
    try:
        return compute_bias_metrics()
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

#what if we send the alerts to email 

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)