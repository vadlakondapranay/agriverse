from fastapi import FastAPI, File, UploadFile, Form
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
from typing import Optional, List
import uvicorn
import requests
import os
from dotenv import load_dotenv

from routes import crop_recommendation, pest_detection, crop_health, yield_prediction, alerts, assistant

load_dotenv()

app = FastAPI(title="Smart Farming API", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(crop_recommendation.router, prefix="/api", tags=["crop-recommendation"])
app.include_router(pest_detection.router, prefix="/api", tags=["pest-detection"])
app.include_router(crop_health.router, prefix="/api", tags=["crop-health"])
app.include_router(yield_prediction.router, prefix="/api", tags=["yield-prediction"])
app.include_router(alerts.router, prefix="/api", tags=["alerts"])
app.include_router(assistant.router, prefix="/api", tags=["assistant"])

@app.get("/")
def read_root():
    return {"message": "Smart Farming API is running"}

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)











