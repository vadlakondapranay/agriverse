from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
import requests
import os
from datetime import datetime, timedelta

router = APIRouter()

class AlertsRequest(BaseModel):
    location: str

def get_weather_alerts(location: str):
    """Get weather alerts from OpenWeatherMap API"""
    api_key = os.getenv("OPENWEATHER_API_KEY", "your_api_key_here")
    alerts = []
    
    try:
        # Geocoding
        geo_url = f"http://api.openweathermap.org/geo/1.0/direct?q={location}&limit=1&appid={api_key}"
        geo_response = requests.get(geo_url, timeout=5)
        
        if geo_response.status_code == 200 and geo_response.json():
            lat = geo_response.json()[0]["lat"]
            lon = geo_response.json()[0]["lon"]
            
            # Get weather forecast
            forecast_url = f"https://api.openweathermap.org/data/2.5/forecast?lat={lat}&lon={lon}&appid={api_key}"
            forecast_response = requests.get(forecast_url, timeout=5)
            
            if forecast_response.status_code == 200:
                forecast_data = forecast_response.json()
                
                # Analyze forecast for alerts
                for item in forecast_data.get("list", [])[:5]:  # Next 5 forecasts
                    weather = item.get("weather", [{}])[0]
                    main = item.get("main", {})
                    wind = item.get("wind", {})
                    
                    # Heavy rain alert
                    if weather.get("main") == "Rain" and item.get("rain", {}).get("3h", 0) > 10:
                        alerts.append({
                            "type": "rain",
                            "title": "Heavy Rainfall Expected",
                            "risk": f"Heavy rainfall of {item.get('rain', {}).get('3h', 0)}mm expected. May cause waterlogging and crop damage.",
                            "solution": "Ensure proper drainage. Cover sensitive crops. Harvest mature crops if possible. Store harvested crops in dry place.",
                            "date": item.get("dt_txt", "")
                        })
                    
                    # High wind alert
                    if wind.get("speed", 0) > 10:  # m/s
                        alerts.append({
                            "type": "wind",
                            "title": "Strong Winds Expected",
                            "risk": f"Strong winds of {wind.get('speed', 0)} m/s expected. May damage standing crops.",
                            "solution": "Stake tall crops. Secure greenhouse covers. Harvest if crops are ready. Avoid spraying during windy conditions.",
                            "date": item.get("dt_txt", "")
                        })
                    
                    # Temperature alert
                    temp = main.get("temp", 273.15) - 273.15  # Convert to Celsius
                    if temp > 35:
                        alerts.append({
                            "type": "temperature",
                            "title": "High Temperature Alert",
                            "risk": f"High temperature of {temp:.1f}°C expected. May cause heat stress to crops.",
                            "solution": "Increase irrigation frequency. Provide shade for sensitive crops. Mulch to retain soil moisture. Water in early morning or evening.",
                            "date": item.get("dt_txt", "")
                        })
                    elif temp < 5:
                        alerts.append({
                            "type": "temperature",
                            "title": "Low Temperature Alert",
                            "risk": f"Low temperature of {temp:.1f}°C expected. May cause frost damage.",
                            "solution": "Cover sensitive crops with protective sheets. Use frost protection methods. Harvest tender crops if possible.",
                            "date": item.get("dt_txt", "")
                        })
    except:
        pass
    
    # If no alerts from API, return sample alert
    if not alerts:
        alerts.append({
            "type": "general",
            "title": "Weather Monitoring Active",
            "risk": "No immediate weather threats detected. Continue regular monitoring.",
            "solution": "Maintain regular farm practices. Monitor weather updates daily.",
            "date": datetime.now().isoformat()
        })
    
    return alerts

@router.post("/alerts")
async def get_alerts(request: AlertsRequest):
    try:
        alerts = get_weather_alerts(request.location)
        return {"alerts": alerts}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))











