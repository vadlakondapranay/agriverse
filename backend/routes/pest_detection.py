from fastapi import APIRouter, File, UploadFile, Form, HTTPException
from PIL import Image
import io
import numpy as np
import os
import sys

# Add models directory to path
sys.path.append(os.path.join(os.path.dirname(__file__), '..'))
from models.pest_detection_model import PestDetectionModel

router = APIRouter()

# Initialize ML model
pest_model = PestDetectionModel()

PEST_DATABASE = {
    "aphids": {
        "disease": "Aphids Infestation",
        "traditionalMethods": [
            "Spray neem oil solution (5ml per liter of water)",
            "Use garlic and chili spray",
            "Introduce ladybugs as natural predators",
            "Remove affected leaves manually"
        ],
        "pesticides": [
            "Imidacloprid 17.8% SL - 0.5ml per liter",
            "Acephate 75% SP - 1g per liter"
        ]
    },
    "rust": {
        "disease": "Rust Disease",
        "traditionalMethods": [
            "Remove and destroy infected plant parts",
            "Ensure proper spacing for air circulation",
            "Avoid overhead watering",
            "Apply sulfur-based fungicides"
        ],
        "pesticides": [
            "Tebuconazole 25.9% EC - 1ml per liter",
            "Propiconazole 25% EC - 1ml per liter"
        ]
    },
    "blight": {
        "disease": "Early/Late Blight",
        "traditionalMethods": [
            "Remove infected leaves immediately",
            "Use copper-based fungicides",
            "Practice crop rotation",
            "Ensure proper drainage"
        ],
        "pesticides": [
            "Mancozeb 75% WP - 2g per liter",
            "Chlorothalonil 75% WP - 2g per liter"
        ]
    },
    "borer": {
        "disease": "Stem Borer",
        "traditionalMethods": [
            "Remove and destroy affected stems",
            "Use pheromone traps",
            "Apply neem cake to soil",
            "Practice deep plowing"
        ],
        "pesticides": [
            "Chlorpyriphos 20% EC - 2ml per liter",
            "Cartap Hydrochloride 50% SP - 1g per liter"
        ]
    },
    "default": {
        "disease": "General Plant Disease",
        "traditionalMethods": [
            "Remove affected plant parts",
            "Ensure proper watering and drainage",
            "Maintain good air circulation",
            "Apply organic compost"
        ],
        "pesticides": [
            "General fungicide - follow manufacturer instructions",
            "Contact local agricultural extension officer"
        ]
    }
}

def detect_pest_disease(image_bytes: bytes, duration: str) -> dict:
    """Detect pest/disease from image using ML model"""
    try:
        # Use ML model for prediction
        prediction_result = pest_model.predict_with_confidence(image_bytes)
        
        primary_class = prediction_result['primary']['class']
        confidence = prediction_result['primary']['confidence']
        
        # Map ML model classes to our database
        class_mapping = {
            'aphids': 'aphids',
            'rust': 'rust',
            'blight': 'blight',
            'borer': 'borer',
            'whitefly': 'aphids',  # Map to similar treatment
            'leaf_spot': 'blight',
            'mosaic_virus': 'blight',
            'powdery_mildew': 'rust',
            'healthy': 'default'
        }
        
        # Get the mapped class
        mapped_class = class_mapping.get(primary_class, 'default')
        
        # Get result from database
        result = PEST_DATABASE.get(mapped_class, PEST_DATABASE["default"]).copy()
        
        # Add ML confidence and detected class
        result['ml_detected_class'] = primary_class
        result['ml_confidence'] = round(confidence * 100, 2)
        result['alternatives'] = [
            {
                'class': alt['class'],
                'confidence': round(alt['confidence'] * 100, 2)
            }
            for alt in prediction_result.get('alternatives', [])
        ]
        
        return result
        
    except Exception as e:
        print(f"ML model error: {e}, using fallback detection")
        # Fallback to simple image analysis
        try:
            image = Image.open(io.BytesIO(image_bytes))
            image_array = np.array(image)
            avg_color = np.mean(image_array, axis=(0, 1))
            
            if avg_color[0] > 150 and avg_color[1] < 120:
                if duration in ["1day", "2days"]:
                    return PEST_DATABASE["rust"]
                else:
                    return PEST_DATABASE["blight"]
            elif avg_color[1] > 150:
                return PEST_DATABASE["aphids"]
            else:
                return PEST_DATABASE["borer"]
        except:
            return PEST_DATABASE["default"]

@router.post("/pest-detection")
async def detect_pest(
    image: UploadFile = File(...),
    duration: str = Form(...)
):
    try:
        # Read image
        image_bytes = await image.read()
        
        # Detect pest/disease
        result = detect_pest_disease(image_bytes, duration)
        
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))











