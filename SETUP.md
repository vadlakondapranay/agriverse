# Setup Guide

## Prerequisites

- Node.js 18+ and npm
- Python 3.8+
- OpenWeatherMap API key (optional, for weather features)

## Quick Start

### 1. Frontend Setup

```bash
# Install dependencies
npm install

# Run development server
npm run dev
```

Frontend will be available at `http://localhost:3000`

### 2. Backend Setup

```bash
# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On Mac/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env file in backend directory
cd backend
echo "OPENWEATHER_API_KEY=your_api_key_here" > .env

# Run backend server
python main.py
```

Backend will be available at `http://localhost:8000`

## Getting OpenWeatherMap API Key

1. Go to https://openweathermap.org/api
2. Sign up for a free account
3. Get your API key from the dashboard
4. Add it to `backend/.env` file

## Features Overview

### 1. Crop Recommendation
- Enter location, soil type, budget, previous crop, and season
- Get AI-powered crop recommendations with fertilizer and pesticide suggestions

### 2. Pest Detection
- Upload image of affected crop/plant
- Specify duration of the problem
- Get traditional methods and pesticide recommendations

### 3. Crop Health Monitoring
- Enter location/coordinates
- View satellite-based crop health status using NDVI analysis

### 4. Yield Prediction
- Enter crop details, area, bags, market price, and investment
- Calculate profit and revenue

### 5. Alerts
- Get weather alerts and risk assessments
- Receive solutions for upcoming weather disturbances

### 6. Government Schemes
- Browse information about government farming schemes
- Access links to official websites

### 7. Voice Assistant
- Chat with multilingual farming assistant
- Use voice input for questions
- Pre-written questions available

## Language Support

The application supports 4 languages:
- English (en)
- Hindi (hi)
- Urdu (ur)
- Telugu (te)

Switch languages using the language selector in the navbar.

## Troubleshooting

### Backend not connecting
- Ensure backend is running on port 8000
- Check CORS settings in `backend/main.py`
- Verify API endpoints are correct

### Image upload issues
- Ensure backend is running
- Check file size (should be < 10MB)
- Supported formats: PNG, JPG, GIF

### Weather data not loading
- Verify OpenWeatherMap API key is set
- Check internet connection
- API has rate limits on free tier

## Development

### Frontend Structure
```
app/                    # Next.js app directory
  page.tsx             # Home page
  crop-recommendation/ # Crop recommendation feature
  pest-detection/      # Pest detection feature
  crop-health/         # Crop health monitoring
  yield-prediction/    # Yield prediction
  alerts/              # Weather alerts
  schemes/             # Government schemes
  assistant/           # Voice assistant
components/            # React components
lib/                   # Utilities and i18n
public/locales/        # Translation files
```

### Backend Structure
```
backend/
  main.py              # FastAPI application
  routes/              # API route handlers
    crop_recommendation.py
    pest_detection.py
    crop_health.py
    yield_prediction.py
    alerts.py
    assistant.py
```

## Production Deployment

### Frontend
```bash
npm run build
npm start
```

### Backend
```bash
uvicorn backend.main:app --host 0.0.0.0 --port 8000
```

## Notes

- The pest detection uses simplified heuristics. For production, integrate trained ML models.
- Satellite imagery analysis uses mock data. Integrate real NASA/Sentinel-2 APIs for production.
- Weather API requires valid API key for full functionality.











