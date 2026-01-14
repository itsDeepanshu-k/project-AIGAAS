from transformers import pipeline
import logging
logging.basicConfig(level=logging.INFO)
logger=logging.getLogger(__name__)
MODEL_NAME="distilbert/distilbert-base-cased"
qa_pipeline=None
def get_model():
    global qa_pipeline
    if qa_pipeline is None:
        logger.info(f"--Initialising Model:{MODEL_NAME}---")
        try:
            qa_pipeline=pipeline("question-answering",model=MODEL_NAME,
        tokenizer=MODEL_NAME)
            logger.info("---Model Loaded Successfully")
        except Exception as e:
            logger.error(f"Failed to load model:{str(e)}")
            raise RuntimeError("Could not initialise the NLP pipeline")    

    return qa_pipeline