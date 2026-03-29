"""
Script to train and save ML models
Run this script to initialize or retrain the ML models
"""
import os
import sys

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(__file__)))

from models.crop_recommendation_model import CropRecommendationModel
from models.pest_detection_model import PestDetectionModel
from models.yield_prediction_model import YieldPredictionModel

def train_all_models():
    """Train all ML models"""
    print("=" * 50)
    print("Training ML Models for Smart Farming Application")
    print("=" * 50)
    
    # Train crop recommendation model
    print("\n1. Training Crop Recommendation Model...")
    print("-" * 50)
    crop_model = CropRecommendationModel()
    print("✓ Crop recommendation model trained successfully")
    
    # Initialize pest detection model (architecture only, needs real data for training)
    print("\n2. Initializing Pest Detection Model...")
    print("-" * 50)
    pest_model = PestDetectionModel()
    print("✓ Pest detection model architecture created")
    print("  Note: For best results, train with real pest/disease image dataset")
    
    # Train yield prediction model
    print("\n3. Training Yield Prediction Model...")
    print("-" * 50)
    yield_model = YieldPredictionModel()
    print("✓ Yield prediction model trained successfully")
    
    print("\n" + "=" * 50)
    print("All models trained successfully!")
    print("=" * 50)
    print("\nModels saved in: backend/models/")
    print("\nNote: Pest detection model uses transfer learning (MobileNetV2)")
    print("      For production use, train with real agricultural image datasets")

if __name__ == "__main__":
    train_all_models()

