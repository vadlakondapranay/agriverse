from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import os
import sys

# Add models directory to path
sys.path.append(os.path.join(os.path.dirname(__file__), '..'))
from models.yield_prediction_model import YieldPredictionModel

router = APIRouter()

# Initialize ML model
yield_model = YieldPredictionModel()

class YieldPredictionRequest(BaseModel):
    crop: str
    area: str
    bags: str
    marketPrice: str
    investment: str

@router.post("/yield-prediction")
async def calculate_profit(request: YieldPredictionRequest):
    try:
        # Parse inputs
        area = float(request.area)
        bags = float(request.bags)
        market_price = float(request.marketPrice)
        investment = float(request.investment)
        
        # Use ML model to predict yield per acre if bags not provided or for validation
        try:
            # Predict yield using ML model
            predicted_yield = yield_model.predict(
                crop=request.crop.lower(),
                area=area,
                season='kharif'  # Default, can be enhanced to accept season
            )
            
            # If bags provided, use it; otherwise use predicted yield
            if bags == 0 or bags is None:
                bags = predicted_yield * area
        except:
            # Fallback to provided bags if ML prediction fails
            pass
        
        # Calculate revenue
        revenue = bags * market_price
        
        # Calculate profit
        profit = revenue - investment
        
        # Calculate profit margin
        profit_margin = (profit / investment * 100) if investment > 0 else 0
        
        # Calculate yield per acre
        yield_per_acre = bags / area if area > 0 else 0
        
        return {
            "revenue": round(revenue, 2),
            "profit": round(profit, 2),
            "profitMargin": round(profit_margin, 2),
            "yieldPerAcre": round(yield_per_acre, 2),
            "investment": investment,
            "ml_predicted_yield": round(predicted_yield, 2) if 'predicted_yield' in locals() else None
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))











