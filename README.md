# Smart Farming Assistant

A comprehensive AI-powered agricultural assistance platform supporting multiple languages (English, Hindi, Urdu, Telugu).

## Features

1. **AI-Based Crop Recommendation System (ML-Powered)**
   - Uses Random Forest Classifier for intelligent crop recommendations
   - Inputs: Location, Soil Type, Budget, Previous Crop, Season
   - Outputs: Recommended crop with type, fertilizer and pesticide recommendations
   - Integrates with weather APIs for rainfall and humidity data
   - Provides ML confidence scores and alternative crop suggestions

2. **Pest/Disease Detection (ML-Powered)**
   - Uses TensorFlow/Keras CNN with MobileNetV2 transfer learning
   - Upload image of affected crop/plant/leaf
   - Specify duration of the problem
   - Get ML-based pest/disease classification with confidence scores
   - Get traditional methods and pesticide recommendations

3. **Satellite-Based Crop Health Monitoring**
   - Uses NASA/Sentinel-2 imagery
   - NDVI analysis for crop health status
   - Visual status display

4. **Yield Prediction and Profit Estimator (ML-Powered)**
   - Uses Linear Regression model for yield prediction
   - Input: Crop, Cultivated area, Number of bags, Market price, Investment
   - Output: ML-predicted yield per acre, profit estimation and revenue calculation

5. **Risks and Alerts**
   - Weather alerts and risk assessments
   - Solutions for upcoming weather disturbances

6. **Government Schemes**
   - Information cards with links to government farming schemes

7. **Voice-Based Farming Assistant (Multilingual)**
   - AI-powered chatbot for farming support
   - Answers any farming-related question
   - Pre-written questions for quick access
   - Voice input support
   - Supports multiple languages (English, Hindi, Urdu, Telugu)

## Tech Stack

### Frontend
- Next.js 14
- React 18
- TypeScript
- Tailwind CSS
- i18next for multilingual support

### Backend
- Python FastAPI
- PIL for image processing
- NumPy for calculations
- Requests for API calls
- **Machine Learning:**
  - scikit-learn (Random Forest for crop recommendation, Linear Regression for yield prediction)
  - TensorFlow/Keras (CNN with MobileNetV2 for pest detection)
  - Pandas for data processing

## Setup Instructions

### Frontend Setup

1. Install dependencies:
```bash
npm install
```

2. Run development server:
```bash
npm run dev
```

The frontend will be available at `http://localhost:3000`

### Backend Setup

1. Create virtual environment:
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
```

2. Install dependencies:
```bash
pip install -r requirements.txt
```

3. Create `.env` file in backend directory:
```
OPENWEATHER_API_KEY=your_openweather_api_key_here
OPENAI_API_KEY=your_openai_api_key_here  # Optional: For AI assistant (recommended)
GEMINI_API_KEY=your_gemini_api_key_here   # Optional: Alternative AI assistant (free tier)
```

**Note:** The AI assistant can work with either OpenAI or Google Gemini API. If neither API key is provided, it will fall back to a rule-based system. To enable full AI capabilities for answering any question:
- Get an OpenAI API key from: https://platform.openai.com/api-keys (paid, but more powerful)
- OR get a free Gemini API key from: https://makersuite.google.com/app/apikey (free tier available)

4. (Optional) Train ML models:
```bash
cd backend
python scripts/train_models.py
```
**Note:** Models are automatically trained on first use if not found. Running this script explicitly initializes all models.

5. Run backend server:
```bash
cd backend
python main.py
```

The backend will be available at `http://localhost:8000`

## API Endpoints

- `POST /api/crop-recommendation` - Get crop recommendations
- `POST /api/pest-detection` - Detect pests/diseases from images
- `POST /api/crop-health` - Get crop health from satellite data
- `POST /api/yield-prediction` - Calculate profit and yield
- `POST /api/alerts` - Get weather alerts
- `POST /api/assistant` - Chat with farming assistant

## Environment Variables

- `OPENWEATHER_API_KEY` - API key for OpenWeatherMap (for weather data and geocoding)
- `OPENAI_API_KEY` - (Optional) API key for OpenAI (for AI assistant - enables answering any question)
- `GEMINI_API_KEY` - (Optional) API key for Google Gemini (alternative AI assistant - free tier available)
- `SENTINEL_HUB_API_KEY` - (Optional) API key for Sentinel Hub (for enhanced satellite imagery)

**AI Assistant Setup:**
- The assistant will try OpenAI first, then Gemini, then fall back to rule-based responses
- At least one AI API key is recommended for full functionality
- Without AI keys, the assistant can only answer predefined questions

## ML Models

The application uses three machine learning models:

1. **Crop Recommendation Model** (`backend/models/crop_recommendation_model.py`)
   - Algorithm: Random Forest Classifier
   - Features: Soil type, season, previous crop, temperature, humidity, rainfall, pH, NPK levels
   - Output: Recommended crop with confidence scores
   - Auto-trains on first use with synthetic data based on agricultural knowledge

2. **Pest Detection Model** (`backend/models/pest_detection_model.py`)
   - Algorithm: CNN with MobileNetV2 transfer learning
   - Input: Plant/crop images (224x224)
   - Output: Pest/disease classification with confidence scores
   - Classes: aphids, rust, blight, borer, whitefly, leaf_spot, healthy, mosaic_virus, powdery_mildew
   - Note: For production use, train with real agricultural image datasets

3. **Yield Prediction Model** (`backend/models/yield_prediction_model.py`)
   - Algorithm: Linear Regression with feature scaling
   - Features: Crop type, area, season, soil quality, rainfall, temperature
   - Output: Predicted yield per acre (in bags)
   - Auto-trains on first use with synthetic data

**Model Storage:**
- Models are saved in `backend/models/` directory
- Models are automatically loaded on application startup
- Models auto-train if not found (using synthetic training data)

## Future Enhancements

- Smart irrigation management using IoT
- Farm Activity and Yield Tracker
- Enhanced ML models with real-world training datasets
- Real-time satellite imagery integration
- Model retraining with user feedback

## License

MIT

