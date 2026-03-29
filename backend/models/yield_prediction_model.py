"""
Yield Prediction ML Model
Uses Linear Regression/Neural Network for yield prediction
"""
import os
import pickle
import numpy as np
from sklearn.linear_model import LinearRegression
from sklearn.preprocessing import StandardScaler
from typing import Dict, Optional

class YieldPredictionModel:
    def __init__(self):
        self.model = None
        self.scaler = StandardScaler()
        self.model_path = os.path.join(os.path.dirname(__file__), 'yield_prediction_model.pkl')
        self.scaler_path = os.path.join(os.path.dirname(__file__), 'yield_scaler.pkl')
        self._initialize_model()
    
    def _initialize_model(self):
        """Initialize or load the model"""
        if os.path.exists(self.model_path) and os.path.exists(self.scaler_path):
            try:
                with open(self.model_path, 'rb') as f:
                    self.model = pickle.load(f)
                with open(self.scaler_path, 'rb') as f:
                    self.scaler = pickle.load(f)
                return
            except:
                pass
        
        # Train a new model if not found
        self._train_model()
    
    def _create_training_data(self):
        """Create synthetic training data for yield prediction"""
        # Features: crop_type, area, season, soil_quality, rainfall, temperature
        # Target: yield_per_acre (in bags)
        
        crops = ['rice', 'wheat', 'cotton', 'sugarcane', 'maize']
        seasons = ['kharif', 'rabi', 'monsoon']
        
        data = []
        for crop in crops:
            for _ in range(100):
                area = np.random.uniform(1, 10)  # acres
                season_idx = np.random.choice(len(seasons))
                soil_quality = np.random.uniform(0.6, 1.0)  # 0-1 scale
                rainfall = np.random.uniform(50, 300)  # mm
                temperature = np.random.uniform(15, 35)  # Celsius
                
                # Base yield varies by crop
                base_yields = {
                    'rice': 25, 'wheat': 20, 'cotton': 8, 
                    'sugarcane': 50, 'maize': 15
                }
                
                base_yield = base_yields.get(crop, 15)
                
                # Calculate yield with factors
                yield_per_acre = base_yield * (
                    0.3 * soil_quality +
                    0.2 * (rainfall / 200) +
                    0.2 * (1 - abs(temperature - 25) / 20) +
                    0.3 * np.random.uniform(0.8, 1.2)
                )
                
                data.append({
                    'crop': crop,
                    'area': area,
                    'season': seasons[season_idx],
                    'soil_quality': soil_quality,
                    'rainfall': rainfall,
                    'temperature': temperature,
                    'yield_per_acre': max(5, yield_per_acre)  # Minimum 5 bags
                })
        
        return data
    
    def _train_model(self):
        """Train the yield prediction model"""
        print("Training yield prediction model...")
        
        # Create training data
        data = self._create_training_data()
        
        # Convert to numpy arrays
        X = []
        y = []
        
        crop_encoding = {'rice': 0, 'wheat': 1, 'cotton': 2, 'sugarcane': 3, 'maize': 4}
        season_encoding = {'kharif': 0, 'rabi': 1, 'monsoon': 2}
        
        for item in data:
            X.append([
                crop_encoding.get(item['crop'], 0),
                item['area'],
                season_encoding.get(item['season'], 0),
                item['soil_quality'],
                item['rainfall'],
                item['temperature']
            ])
            y.append(item['yield_per_acre'])
        
        X = np.array(X)
        y = np.array(y)
        
        # Scale features
        X_scaled = self.scaler.fit_transform(X)
        
        # Train model
        self.model = LinearRegression()
        self.model.fit(X_scaled, y)
        
        # Save model
        os.makedirs(os.path.dirname(self.model_path), exist_ok=True)
        with open(self.model_path, 'wb') as f:
            pickle.dump(self.model, f)
        with open(self.scaler_path, 'wb') as f:
            pickle.dump(self.scaler, f)
        
        score = self.model.score(X_scaled, y)
        print(f"Yield prediction model trained. R² Score: {score:.2%}")
    
    def predict(self, crop: str, area: float, season: str = 'kharif',
                soil_quality: float = 0.8, rainfall: float = 150.0,
                temperature: float = 25.0) -> float:
        """Predict yield per acre"""
        if self.model is None:
            self._initialize_model()
        
        crop_encoding = {'rice': 0, 'wheat': 1, 'cotton': 2, 'sugarcane': 3, 'maize': 4}
        season_encoding = {'kharif': 0, 'rabi': 1, 'monsoon': 2}
        
        # Prepare features
        features = np.array([[
            crop_encoding.get(crop.lower(), 0),
            area,
            season_encoding.get(season.lower(), 0),
            soil_quality,
            rainfall,
            temperature
        ]])
        
        # Scale and predict
        features_scaled = self.scaler.transform(features)
        yield_per_acre = self.model.predict(features_scaled)[0]
        
        return max(0, yield_per_acre)  # Ensure non-negative

