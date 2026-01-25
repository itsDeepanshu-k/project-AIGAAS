import os
import logging
from datetime import datetime, timedelta
from dotenv import load_dotenv
from pymongo import MongoClient

logger = logging.getLogger(__name__)
load_dotenv()

MONGO_URI = os.getenv("MONGO_URI")
DB_NAME = "aigaas"
COLLECTION_NAME = "predictions"

_client = None
_collection = None


def get_collection():
    """
    Lazy MongoDB connection.
    Connects only once and reuses the client.
    """
    global _client, _collection

    if not MONGO_URI:
        raise RuntimeError("MONGO_URI not found in environment variables")

    if _collection is None:
        try:
            logger.info("Connecting to MongoDB Atlas...")
            _client = MongoClient(MONGO_URI)
            db = _client[DB_NAME]
            _collection = db[COLLECTION_NAME]
            logger.info("MongoDB connection established.")
        except Exception as e:
            logger.error(f"MongoDB connection failed: {str(e)}")
            raise RuntimeError("Could not connect to MongoDB")

    return _collection


def save_prediction(record: dict):
    """
    Saves a prediction record into MongoDB.
    DB failure should NOT crash prediction flow.
    """
    try:
        collection = get_collection()
        collection.insert_one(record)
        logger.info("Prediction saved to MongoDB.")
    except Exception as e:
        logger.error(f"Failed to save prediction: {str(e)}")

from pymongo import DESCENDING

def fetch_recent_predictions(limit: int = 200):
    """
    Fetch latest governance records for metrics calculation.
    """
    try:
        collection = get_collection()
        cursor = (
            collection
            .find({})
            .sort("timestamp", DESCENDING)
            .limit(limit)
        )
        return list(cursor)
    except Exception as e:
        logger.error(f"Failed to fetch predictions: {str(e)}")
        return []


def fetch_predictions_by_date_range(days: int = 7):
    """
    Fetch predictions for the last N days.
    """
    try:
        collection = get_collection()
        start_date = (datetime.utcnow() - timedelta(days=days)).isoformat()
        
        cursor = (
            collection
            .find({"timestamp": {"$gte": start_date}})
            .sort("timestamp", DESCENDING)
        )
        return list(cursor)
    except Exception as e:
        logger.error(f"Failed to fetch range predictions: {str(e)}")
        return []


def get_db_collection():
    return get_collection()