"""
Crop Recommendation ML Model
Uses Random Forest Classifier for crop recommendation based on soil, weather, and farming conditions
"""
import os
import pickle
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import LabelEncoder
from typing import Dict, Optional, List

class CropRecommendationModel:
    def __init__(self):
        self.model = None
        self.label_encoders = {}
        self.crop_mapping = {
            0: "rice", 1: "wheat", 2: "cotton", 3: "sugarcane", 4: "maize",
            5: "soybean", 6: "groundnut", 7: "chilli", 8: "tomato", 9: "potato"
        }
        self.model_path = os.path.join(os.path.dirname(__file__), 'crop_recommendation_model.pkl')
        self.encoders_path = os.path.join(os.path.dirname(__file__), 'crop_encoders.pkl')
        self._initialize_model()
    
    def _initialize_model(self):
        """Initialize or load the model"""
        if os.path.exists(self.model_path) and os.path.exists(self.encoders_path):
            try:
                with open(self.model_path, 'rb') as f:
                    self.model = pickle.load(f)
                with open(self.encoders_path, 'rb') as f:
                    self.label_encoders = pickle.load(f)
                return
            except:
                pass
        
        # Train a new model if not found
        self._train_model()
    
    def _create_training_data(self):
        """Create synthetic training data based on agricultural knowledge"""
        # Soil types: alluvial, black, red, laterite, mountain, saline
        # Seasons: rabi, kharif, monsoon, summer
        # Previous crops: rice, wheat, cotton, maize, soybean, groundnut, none
        
        data = []
        
        # Rice - best in alluvial/black soil, kharif/monsoon, after wheat/maize
        for _ in range(200):
            data.append({
                'soil_type': np.random.choice(['alluvial', 'black', 'red']),
                'season': np.random.choice(['kharif', 'monsoon']),
                'previous_crop': np.random.choice(['wheat', 'maize', 'none']),
                'temperature': np.random.uniform(20, 35),
                'humidity': np.random.uniform(60, 90),
                'rainfall': np.random.uniform(100, 300),
                'ph': np.random.uniform(5.5, 7.5),
                'nitrogen': np.random.uniform(0.5, 1.5),
                'phosphorus': np.random.uniform(0.3, 1.0),
                'potassium': np.random.uniform(0.5, 1.5),
                'crop': 'rice'
            })
        
        # Wheat - best in alluvial/black soil, rabi season, after rice/soybean
        for _ in range(200):
            data.append({
                'soil_type': np.random.choice(['alluvial', 'black']),
                'season': 'rabi',
                'previous_crop': np.random.choice(['rice', 'soybean', 'none']),
                'temperature': np.random.uniform(15, 25),
                'humidity': np.random.uniform(40, 70),
                'rainfall': np.random.uniform(50, 150),
                'ph': np.random.uniform(6.0, 7.5),
                'nitrogen': np.random.uniform(0.5, 1.5),
                'phosphorus': np.random.uniform(0.4, 1.2),
                'potassium': np.random.uniform(0.5, 1.5),
                'crop': 'wheat'
            })
        
        # Cotton - best in black/red soil, kharif season
        for _ in range(150):
            data.append({
                'soil_type': np.random.choice(['black', 'red', 'alluvial']),
                'season': 'kharif',
                'previous_crop': np.random.choice(['wheat', 'maize', 'none']),
                'temperature': np.random.uniform(25, 35),
                'humidity': np.random.uniform(50, 80),
                'rainfall': np.random.uniform(50, 200),
                'ph': np.random.uniform(6.0, 8.0),
                'nitrogen': np.random.uniform(0.4, 1.2),
                'phosphorus': np.random.uniform(0.3, 1.0),
                'potassium': np.random.uniform(0.4, 1.2),
                'crop': 'cotton'
            })
        
        # Sugarcane - best in alluvial/black soil, all seasons
        for _ in range(150):
            data.append({
                'soil_type': np.random.choice(['alluvial', 'black']),
                'season': np.random.choice(['kharif', 'rabi', 'monsoon']),
                'previous_crop': np.random.choice(['wheat', 'rice', 'none']),
                'temperature': np.random.uniform(20, 30),
                'humidity': np.random.uniform(50, 85),
                'rainfall': np.random.uniform(100, 250),
                'ph': np.random.uniform(6.0, 7.5),
                'nitrogen': np.random.uniform(0.6, 1.8),
                'phosphorus': np.random.uniform(0.4, 1.2),
                'potassium': np.random.uniform(0.6, 1.8),
                'crop': 'sugarcane'
            })
        
        # Maize - best in alluvial/black soil, kharif season
        for _ in range(150):
            data.append({
                'soil_type': np.random.choice(['alluvial', 'black', 'red']),
                'season': np.random.choice(['kharif', 'monsoon']),
                'previous_crop': np.random.choice(['wheat', 'rice', 'none']),
                'temperature': np.random.uniform(18, 30),
                'humidity': np.random.uniform(50, 80),
                'rainfall': np.random.uniform(60, 200),
                'ph': np.random.uniform(5.5, 7.5),
                'nitrogen': np.random.uniform(0.5, 1.5),
                'phosphorus': np.random.uniform(0.3, 1.0),
                'potassium': np.random.uniform(0.4, 1.2),
                'crop': 'maize'
            })
        
        # Soybean - best in black/alluvial soil, kharif season
        for _ in range(100):
            data.append({
                'soil_type': np.random.choice(['black', 'alluvial']),
                'season': 'kharif',
                'previous_crop': np.random.choice(['wheat', 'maize', 'none']),
                'temperature': np.random.uniform(20, 30),
                'humidity': np.random.uniform(60, 85),
                'rainfall': np.random.uniform(80, 200),
                'ph': np.random.uniform(6.0, 7.5),
                'nitrogen': np.random.uniform(0.3, 1.0),
                'phosphorus': np.random.uniform(0.4, 1.2),
                'potassium': np.random.uniform(0.4, 1.0),
                'crop': 'soybean'
            })
        
        # Groundnut - best in red/sandy soil, kharif season
        for _ in range(100):
            data.append({
                'soil_type': np.random.choice(['red', 'alluvial', 'laterite']),
                'season': 'kharif',
                'previous_crop': np.random.choice(['wheat', 'maize', 'none']),
                'temperature': np.random.uniform(25, 35),
                'humidity': np.random.uniform(50, 75),
                'rainfall': np.random.uniform(50, 150),
                'ph': np.random.uniform(6.0, 7.5),
                'nitrogen': np.random.uniform(0.2, 0.8),
                'phosphorus': np.random.uniform(0.3, 0.9),
                'potassium': np.random.uniform(0.3, 0.8),
                'crop': 'groundnut'
            })
        
        # Chilli - best in red/black soil, all seasons
        for _ in range(100):
            data.append({
                'soil_type': np.random.choice(['red', 'black', 'alluvial']),
                'season': np.random.choice(['kharif', 'rabi']),
                'previous_crop': np.random.choice(['wheat', 'maize', 'none']),
                'temperature': np.random.uniform(20, 30),
                'humidity': np.random.uniform(50, 80),
                'rainfall': np.random.uniform(60, 150),
                'ph': np.random.uniform(6.0, 7.5),
                'nitrogen': np.random.uniform(0.4, 1.2),
                'phosphorus': np.random.uniform(0.3, 1.0),
                'potassium': np.random.uniform(0.4, 1.2),
                'crop': 'chilli'
            })
        
        # Tomato - best in alluvial/black soil, rabi season
        for _ in range(100):
            data.append({
                'soil_type': np.random.choice(['alluvial', 'black']),
                'season': np.random.choice(['rabi', 'kharif']),
                'previous_crop': np.random.choice(['wheat', 'maize', 'none']),
                'temperature': np.random.uniform(18, 28),
                'humidity': np.random.uniform(60, 85),
                'rainfall': np.random.uniform(50, 150),
                'ph': np.random.uniform(6.0, 7.0),
                'nitrogen': np.random.uniform(0.5, 1.5),
                'phosphorus': np.random.uniform(0.4, 1.2),
                'potassium': np.random.uniform(0.6, 1.8),
                'crop': 'tomato'
            })
        
        # Potato - best in alluvial/black soil, rabi season
        for _ in range(100):
            data.append({
                'soil_type': np.random.choice(['alluvial', 'black']),
                'season': 'rabi',
                'previous_crop': np.random.choice(['rice', 'wheat', 'none']),
                'temperature': np.random.uniform(15, 25),
                'humidity': np.random.uniform(60, 85),
                'rainfall': np.random.uniform(50, 120),
                'ph': np.random.uniform(5.5, 6.5),
                'nitrogen': np.random.uniform(0.4, 1.2),
                'phosphorus': np.random.uniform(0.5, 1.5),
                'potassium': np.random.uniform(0.6, 1.8),
                'crop': 'potato'
            })
        
        return pd.DataFrame(data)
    
    def _train_model(self):
        """Train the Random Forest model"""
        print("Training crop recommendation model...")
        df = self._create_training_data()
        
        # Encode categorical variables
        categorical_cols = ['soil_type', 'season', 'previous_crop']
        for col in categorical_cols:
            le = LabelEncoder()
            df[col] = le.fit_transform(df[col])
            self.label_encoders[col] = le
        
        # Encode target variable
        target_le = LabelEncoder()
        y = target_le.fit_transform(df['crop'])
        self.label_encoders['crop'] = target_le
        
        # Features
        feature_cols = ['soil_type', 'season', 'previous_crop', 'temperature', 
                       'humidity', 'rainfall', 'ph', 'nitrogen', 'phosphorus', 'potassium']
        X = df[feature_cols]
        
        # Train model
        self.model = RandomForestClassifier(
            n_estimators=100,
            max_depth=10,
            random_state=42,
            n_jobs=-1
        )
        self.model.fit(X, y)
        
        # Save model
        os.makedirs(os.path.dirname(self.model_path), exist_ok=True)
        with open(self.model_path, 'wb') as f:
            pickle.dump(self.model, f)
        with open(self.encoders_path, 'wb') as f:
            pickle.dump(self.label_encoders, f)
        
        print(f"Model trained and saved. Accuracy: {self.model.score(X, y):.2%}")
    
    def predict(self, soil_type: str, season: str, previous_crop: str, 
                temperature: float = 25.0, humidity: float = 65.0, 
                rainfall: float = 150.0, ph: float = 6.5,
                nitrogen: float = 0.8, phosphorus: float = 0.6, 
                potassium: float = 0.8) -> str:
        """Predict crop recommendation"""
        if self.model is None:
            self._initialize_model()
        
        # Encode inputs
        try:
            soil_encoded = self.label_encoders['soil_type'].transform([soil_type])[0]
            season_encoded = self.label_encoders['season'].transform([season])[0]
            prev_crop_encoded = self.label_encoders['previous_crop'].transform([previous_crop])[0]
        except:
            # If encoding fails, use default values
            soil_encoded = 0
            season_encoded = 0
            prev_crop_encoded = 0
        
        # Prepare feature vector
        features = np.array([[
            soil_encoded, season_encoded, prev_crop_encoded,
            temperature, humidity, rainfall, ph,
            nitrogen, phosphorus, potassium
        ]])
        
        # Predict
        prediction = self.model.predict(features)[0]
        crop_idx = prediction
        
        # Get crop name
        crop_name = self.label_encoders['crop'].inverse_transform([crop_idx])[0]
        
        return crop_name
    
    def predict_proba(self, soil_type: str, season: str, previous_crop: str,
                     temperature: float = 25.0, humidity: float = 65.0,
                     rainfall: float = 150.0, ph: float = 6.5,
                     nitrogen: float = 0.8, phosphorus: float = 0.6,
                     potassium: float = 0.8) -> List[Dict[str, float]]:
        """Get probability scores for all crops"""
        if self.model is None:
            self._initialize_model()
        
        # Encode inputs
        try:
            soil_encoded = self.label_encoders['soil_type'].transform([soil_type])[0]
            season_encoded = self.label_encoders['season'].transform([season])[0]
            prev_crop_encoded = self.label_encoders['previous_crop'].transform([previous_crop])[0]
        except:
            soil_encoded = 0
            season_encoded = 0
            prev_crop_encoded = 0
        
        # Prepare feature vector
        features = np.array([[
            soil_encoded, season_encoded, prev_crop_encoded,
            temperature, humidity, rainfall, ph,
            nitrogen, phosphorus, potassium
        ]])
        
        # Get probabilities
        probabilities = self.model.predict_proba(features)[0]
        
        # Map to crop names
        crop_names = self.label_encoders['crop'].inverse_transform(range(len(probabilities)))
        
        # Create list of crop-probability pairs
        results = []
        for crop, prob in zip(crop_names, probabilities):
            results.append({'crop': crop, 'probability': float(prob)})
        
        # Sort by probability
        results.sort(key=lambda x: x['probability'], reverse=True)
        
        return results

