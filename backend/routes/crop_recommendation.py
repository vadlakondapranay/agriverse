from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
import requests
import os
import sys

# Add models directory to path
sys.path.append(os.path.join(os.path.dirname(__file__), '..'))
from models.crop_recommendation_model import CropRecommendationModel

router = APIRouter()

# Initialize ML model
crop_model = CropRecommendationModel()

class CropRecommendationRequest(BaseModel):
    location: str
    soilType: str
    budget: str
    previousCrop: str
    season: str

def get_weather_data(location: str):
    """Fetch weather data from OpenWeatherMap API"""
    api_key = os.getenv("OPENWEATHER_API_KEY", "your_api_key_here")
    try:
        # Geocoding to get coordinates
        geo_url = f"http://api.openweathermap.org/geo/1.0/direct?q={location}&limit=1&appid={api_key}"
        geo_response = requests.get(geo_url, timeout=5)
        if geo_response.status_code == 200 and geo_response.json():
            lat = geo_response.json()[0]["lat"]
            lon = geo_response.json()[0]["lon"]
            
            # Get weather data
            weather_url = f"https://api.openweathermap.org/data/2.5/weather?lat={lat}&lon={lon}&appid={api_key}"
            weather_response = requests.get(weather_url, timeout=5)
            if weather_response.status_code == 200:
                return weather_response.json()
    except:
        pass
    return None

def get_crop_details(crop_name: str):
    """Get detailed information for a recommended crop"""
    recommendations = {
        "rice": {
            "crop": "Rice",
            "cropType": "Basmati/Pusa Basmati 1121",
            "fertilizers": [
                "NPK 20:20:20 - 50kg per acre",
                "Urea - 100kg per acre",
                "Potash - 30kg per acre",
                "Zinc Sulphate - 25kg per acre"
            ],
            "pesticides": [
                "Chlorpyriphos for stem borer",
                "Carbendazim for blast disease",
                "Tricyclazole for brown spot"
            ],
            "image": "🌾"
        },
        "wheat": {
            "crop": "Wheat",
            "cropType": "Durum/HD 3086",
            "fertilizers": [
                "DAP - 80kg per acre",
                "Urea - 120kg per acre",
                "Potash - 40kg per acre",
                "Zinc Sulphate - 20kg per acre"
            ],
            "pesticides": [
                "Malathion for aphids",
                "Tebuconazole for rust",
                "Mancozeb for leaf blight"
            ],
            "image": "🌾"
        },
        "cotton": {
            "crop": "Cotton",
            "cropType": "BT Cotton/BG-II",
            "fertilizers": [
                "NPK 19:19:19 - 100kg per acre",
                "Urea - 150kg per acre",
                "DAP - 50kg per acre"
            ],
            "pesticides": [
                "Acephate for bollworms",
                "Imidacloprid for whiteflies",
                "Spinosad for thrips"
            ],
            "image": "🌱"
        },
        "sugarcane": {
            "crop": "Sugarcane",
            "cropType": "Co 0238/Co 86032",
            "fertilizers": [
                "NPK 12:32:16 - 200kg per acre",
                "Urea - 250kg per acre",
                "Potash - 100kg per acre"
            ],
            "pesticides": [
                "Chlorpyriphos for borers",
                "Mancozeb for red rot",
                "Trichoderma for wilt"
            ],
            "image": "🌾"
        },
        "maize": {
            "crop": "Maize",
            "cropType": "Hybrid/Pioneer 30V92",
            "fertilizers": [
                "DAP - 100kg per acre",
                "Urea - 150kg per acre",
                "Potash - 50kg per acre"
            ],
            "pesticides": [
                "Cypermethrin for stem borer",
                "Carbendazim for leaf blight",
                "Atrazine for weeds"
            ],
            "image": "🌽"
        },
        "soybean": {
            "crop": "Soybean",
            "cropType": "JS 335/JS 9560",
            "fertilizers": [
                "DAP - 50kg per acre",
                "Urea - 20kg per acre",
                "Rhizobium culture - 200g per acre"
            ],
            "pesticides": [
                "Quinalphos for pod borer",
                "Carbendazim for rust",
                "Imidacloprid for aphids"
            ],
            "image": "🫘"
        },
        "groundnut": {
            "crop": "Groundnut",
            "cropType": "TMV 2/TAG 24",
            "fertilizers": [
                "DAP - 50kg per acre",
                "Gypsum - 200kg per acre",
                "Rhizobium culture - 200g per acre"
            ],
            "pesticides": [
                "Chlorpyriphos for pod borer",
                "Carbendazim for leaf spot",
                "Mancozeb for rust"
            ],
            "image": "🥜"
        },
        "chilli": {
            "crop": "Chilli",
            "cropType": "Guntur Sannam/Byadgi",
            "fertilizers": [
                "DAP - 50kg per acre",
                "Urea - 100kg per acre",
                "Potash - 50kg per acre"
            ],
            "pesticides": [
                "Imidacloprid for thrips",
                "Mancozeb for anthracnose",
                "Spinosad for fruit borer"
            ],
            "image": "🌶️"
        },
        "tomato": {
            "crop": "Tomato",
            "cropType": "Pusa Ruby/Arka Vikas",
            "fertilizers": [
                "DAP - 50kg per acre",
                "Urea - 100kg per acre",
                "Potash - 50kg per acre"
            ],
            "pesticides": [
                "Imidacloprid for whiteflies",
                "Mancozeb for early blight",
                "Spinosad for fruit borer"
            ],
            "image": "🍅"
        },
        "potato": {
            "crop": "Potato",
            "cropType": "Kufri Jyoti/Kufri Pukhraj",
            "fertilizers": [
                "DAP - 100kg per acre",
                "Urea - 150kg per acre",
                "Potash - 100kg per acre"
            ],
            "pesticides": [
                "Imidacloprid for aphids",
                "Mancozeb for late blight",
                "Chlorpyriphos for cutworms"
            ],
            "image": "🥔"
        }
    }
    return recommendations.get(crop_name.lower(), recommendations.get("rice", {}))
    
def recommend_crop(soil_type: str, season: str, previous_crop: str, budget: float, weather_data: Optional[dict] = None):
    """ML-based crop recommendation using Random Forest model"""
    try:
        # Extract weather parameters
        temperature = 25.0
        humidity = 65.0
        rainfall = 150.0
        
        if weather_data:
            temp_kelvin = weather_data.get('main', {}).get('temp', 298.15)
            temperature = temp_kelvin - 273.15  # Convert Kelvin to Celsius
            humidity = weather_data.get('main', {}).get('humidity', 65.0)
            rainfall = weather_data.get('rain', {}).get('1h', 0) * 24 if weather_data.get('rain') else 150.0
        
        # Normalize previous crop input
        prev_crop_normalized = previous_crop.lower() if previous_crop.lower() in ['rice', 'wheat', 'cotton', 'maize', 'soybean', 'groundnut', 'none'] else 'none'
        
        # Use ML model to predict crop
        predicted_crop = crop_model.predict(
            soil_type=soil_type.lower(),
            season=season.lower(),
            previous_crop=prev_crop_normalized,
            temperature=temperature,
            humidity=humidity,
            rainfall=rainfall
        )
        
        # Get crop details
        crop_details = get_crop_details(predicted_crop)
        
        # Get probability scores for top 3 crops
        probabilities = crop_model.predict_proba(
            soil_type=soil_type.lower(),
            season=season.lower(),
            previous_crop=prev_crop_normalized,
            temperature=temperature,
            humidity=humidity,
            rainfall=rainfall
        )
        
        # Add ML confidence score
        top_prob = next((p['probability'] for p in probabilities if p['crop'] == predicted_crop), 0.5)
        crop_details['ml_confidence'] = round(top_prob * 100, 2)
        crop_details['alternative_crops'] = [
            {**get_crop_details(p['crop']), 'confidence': round(p['probability'] * 100, 2)}
            for p in probabilities[1:3] if p['probability'] > 0.1
        ]
        
        return crop_details
        
    except Exception as e:
        # Fallback to static recommendations if ML model fails
        print(f"ML model error: {e}, using fallback")
        return get_crop_details("rice")

@router.post("/crop-recommendation")
async def get_crop_recommendation(request: CropRecommendationRequest):
    try:
        # Get weather data
        weather_data = get_weather_data(request.location)
        
        # Get recommendation
        budget = float(request.budget) if request.budget else 50000
        recommendation = recommend_crop(
            request.soilType,
            request.season,
            request.previousCrop,
            budget,
            weather_data
        )
        
        return recommendation
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

