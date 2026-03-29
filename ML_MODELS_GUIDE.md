# ML Models - Quick Start Guide

## Prerequisites

Make sure you have all dependencies installed:

```bash
cd backend
pip install -r requirements.txt
```

Required packages:
- scikit-learn
- tensorflow
- keras
- numpy
- pandas
- pillow

## Option 1: Automatic Training (Recommended)

The ML models will **automatically train** when you first use them through the API. No manual setup needed!

Just start the backend server:

```bash
cd backend
python main.py
```

When you make your first API call to:
- `/api/crop-recommendation` → Crop model trains automatically
- `/api/pest-detection` → Pest detection model initializes automatically  
- `/api/yield-prediction` → Yield model trains automatically

## Option 2: Manual Training (Optional)

If you want to train all models upfront before using them:

```bash
cd backend
python scripts/train_models.py
```

This will:
1. Train the crop recommendation model (Random Forest)
2. Initialize the pest detection model (CNN architecture)
3. Train the yield prediction model (Linear Regression)

**Output:**
```
==================================================
Training ML Models for Smart Farming Application
==================================================

1. Training Crop Recommendation Model...
--------------------------------------------------
Training crop recommendation model...
Model trained and saved. Accuracy: XX.XX%
✓ Crop recommendation model trained successfully

2. Initializing Pest Detection Model...
--------------------------------------------------
Creating pest detection CNN model...
Model created and saved. Note: Model needs training with real data for best results.
✓ Pest detection model architecture created

3. Training Yield Prediction Model...
--------------------------------------------------
Training yield prediction model...
Yield prediction model trained. R² Score: XX.XX%
✓ Yield prediction model trained successfully

==================================================
All models trained successfully!
==================================================
```

## Testing the ML Models

### 1. Start the Backend Server

```bash
cd backend
python main.py
```

Server will run at `http://localhost:8000`

### 2. Test Crop Recommendation (ML-Powered)

**Using curl:**
```bash
curl -X POST "http://localhost:8000/api/crop-recommendation" \
  -H "Content-Type: application/json" \
  -d '{
    "location": "Hyderabad",
    "soilType": "alluvial",
    "budget": "60000",
    "previousCrop": "wheat",
    "season": "kharif"
  }'
```

**Expected Response:**
```json
{
  "crop": "Rice",
  "cropType": "Basmati/Pusa Basmati 1121",
  "fertilizers": [...],
  "pesticides": [...],
  "image": "🌾",
  "ml_confidence": 85.5,
  "alternative_crops": [
    {
      "crop": "Maize",
      "confidence": 12.3,
      ...
    }
  ]
}
```

### 3. Test Pest Detection (ML-Powered)

**Using curl:**
```bash
curl -X POST "http://localhost:8000/api/pest-detection" \
  -F "image=@path/to/plant_image.jpg" \
  -F "duration=3days"
```

**Expected Response:**
```json
{
  "disease": "Rust Disease",
  "traditionalMethods": [...],
  "pesticides": [...],
  "ml_detected_class": "rust",
  "ml_confidence": 78.5,
  "alternatives": [
    {
      "class": "blight",
      "confidence": 15.2
    }
  ]
}
```

### 4. Test Yield Prediction (ML-Powered)

**Using curl:**
```bash
curl -X POST "http://localhost:8000/api/yield-prediction" \
  -H "Content-Type: application/json" \
  -d '{
    "crop": "rice",
    "area": "5",
    "bags": "0",
    "marketPrice": "2000",
    "investment": "50000"
  }'
```

**Expected Response:**
```json
{
  "revenue": 250000.0,
  "profit": 200000.0,
  "profitMargin": 400.0,
  "yieldPerAcre": 25.0,
  "investment": 50000.0,
  "ml_predicted_yield": 25.5
}
```

## Using from Frontend

The frontend automatically uses these ML models when you:

1. **Crop Recommendation Page** (`/crop-recommendation`)
   - Fill in the form and submit
   - ML model predicts the best crop
   - Shows confidence score and alternatives

2. **Pest Detection Page** (`/pest-detection`)
   - Upload an image of affected plant
   - ML model classifies the pest/disease
   - Shows confidence and treatment options

3. **Yield Prediction Page** (`/yield-prediction`)
   - Enter crop details
   - ML model predicts yield per acre
   - Calculates profit based on predictions

## Model Files Location

After training, models are saved in:
```
backend/models/
├── crop_recommendation_model.pkl      # Random Forest model
├── crop_encoders.pkl                  # Label encoders
├── pest_detection_model.h5            # CNN model
├── yield_prediction_model.pkl         # Linear Regression model
└── yield_scaler.pkl                   # Feature scaler
```

## Troubleshooting

### Issue: "ModuleNotFoundError: No module named 'models'"
**Solution:** Make sure you're running from the backend directory or the Python path includes the backend folder.

### Issue: "Model training takes too long"
**Solution:** This is normal on first run. Models train once and are saved. Subsequent runs load instantly.

### Issue: "Pest detection accuracy is low"
**Solution:** The pest detection model uses transfer learning but needs real agricultural image datasets for best results. Consider:
- Training with real pest/disease image datasets
- Using a pre-trained agricultural model
- Fine-tuning with your specific crop images

### Issue: "TensorFlow warnings"
**Solution:** These are normal. TensorFlow may show warnings about optimizations. The models will still work correctly.

## Performance Notes

- **First API call:** May take 10-30 seconds (model training)
- **Subsequent calls:** < 1 second (models loaded in memory)
- **Model size:** 
  - Crop recommendation: ~500 KB
  - Pest detection: ~15 MB (MobileNetV2)
  - Yield prediction: ~50 KB

## Next Steps

1. **For Production:** Train pest detection model with real agricultural image datasets
2. **For Better Accuracy:** Collect real farming data and retrain models
3. **For Customization:** Modify training data in model files to match your region/crops

## Need Help?

Check the main README.md for full setup instructions and API documentation.

