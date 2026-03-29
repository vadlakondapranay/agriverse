"""
Pest Detection ML Model
Uses TensorFlow/Keras CNN for image-based pest and disease detection
"""
import os
import io
import numpy as np
from PIL import Image
import tensorflow as tf
from tensorflow import keras
from typing import Dict, Tuple, Optional

class PestDetectionModel:
    def __init__(self):
        self.model = None
        self.img_size = (224, 224)
        self.classes = [
            'aphids', 'rust', 'blight', 'borer', 'whitefly', 
            'leaf_spot', 'healthy', 'mosaic_virus', 'powdery_mildew'
        ]
        self.model_path = os.path.join(os.path.dirname(__file__), 'pest_detection_model.h5')
        self._initialize_model()
    
    def _initialize_model(self):
        """Initialize or load the model"""
        if os.path.exists(self.model_path):
            try:
                self.model = keras.models.load_model(self.model_path)
                return
            except:
                pass
        
        # Create and train a new model if not found
        self._create_model()
    
    def _create_model(self):
        """Create a CNN model for pest detection"""
        print("Creating pest detection CNN model...")
        
        # Use transfer learning with MobileNetV2 as base
        base_model = keras.applications.MobileNetV2(
            input_shape=(*self.img_size, 3),
            include_top=False,
            weights='imagenet'
        )
        
        # Freeze base model layers
        base_model.trainable = False
        
        # Add custom classification head
        model = keras.Sequential([
            base_model,
            keras.layers.GlobalAveragePooling2D(),
            keras.layers.Dropout(0.2),
            keras.layers.Dense(128, activation='relu'),
            keras.layers.Dropout(0.2),
            keras.layers.Dense(len(self.classes), activation='softmax')
        ])
        
        model.compile(
            optimizer=keras.optimizers.Adam(learning_rate=0.001),
            loss='categorical_crossentropy',
            metrics=['accuracy']
        )
        
        self.model = model
        
        # Save the model architecture
        os.makedirs(os.path.dirname(self.model_path), exist_ok=True)
        self.model.save(self.model_path)
        
        print("Model created and saved. Note: Model needs training with real data for best results.")
    
    def preprocess_image(self, image_bytes: bytes) -> np.ndarray:
        """Preprocess image for model input"""
        try:
            # Load and resize image
            image = Image.open(io.BytesIO(image_bytes))
            image = image.convert('RGB')
            image = image.resize(self.img_size)
            
            # Convert to array and normalize
            img_array = np.array(image) / 255.0
            
            # Add batch dimension
            img_array = np.expand_dims(img_array, axis=0)
            
            return img_array
        except Exception as e:
            raise ValueError(f"Error preprocessing image: {str(e)}")
    
    def predict(self, image_bytes: bytes) -> Tuple[str, float]:
        """Predict pest/disease from image"""
        if self.model is None:
            self._initialize_model()
        
        try:
            # Preprocess image
            processed_img = self.preprocess_image(image_bytes)
            
            # Predict
            predictions = self.model.predict(processed_img, verbose=0)
            
            # Get top prediction
            class_idx = np.argmax(predictions[0])
            confidence = float(predictions[0][class_idx])
            class_name = self.classes[class_idx]
            
            return class_name, confidence
        except Exception as e:
            # Fallback to default
            return 'default', 0.5
    
    def predict_with_confidence(self, image_bytes: bytes) -> Dict:
        """Get prediction with confidence scores for all classes"""
        if self.model is None:
            self._initialize_model()
        
        try:
            # Preprocess image
            processed_img = self.preprocess_image(image_bytes)
            
            # Predict
            predictions = self.model.predict(processed_img, verbose=0)[0]
            
            # Get top 3 predictions
            top_indices = np.argsort(predictions)[-3:][::-1]
            
            results = []
            for idx in top_indices:
                results.append({
                    'class': self.classes[idx],
                    'confidence': float(predictions[idx])
                })
            
            return {
                'primary': results[0] if results else {'class': 'default', 'confidence': 0.5},
                'alternatives': results[1:] if len(results) > 1 else []
            }
        except Exception as e:
            return {
                'primary': {'class': 'default', 'confidence': 0.5},
                'alternatives': []
            }

