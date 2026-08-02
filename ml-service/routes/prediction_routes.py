from flask import Blueprint, request, jsonify
from services.prediction_engine import PredictionEngine

prediction_bp = Blueprint('prediction', __name__)

@prediction_bp.route('/train', methods=['POST'])
def train():
    try:
        data = request.json
        file_path = data.get('file_path')
        retention_type = data.get('retention_type')
        
        engine = PredictionEngine()
        result = engine.train(file_path, retention_type)
        
        return jsonify({
            "success": True,
            "data": result
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

import os
from config import Config

@prediction_bp.route('/predict', methods=['POST'])
def predict():
    try:
        data = request.json
        file_path = data.get('file_path')
        model_path = data.get('model_path')
        model_name = data.get('model_name', 'XGBoost')
        retention_type = data.get('retention_type', 'customer')
        
        if not model_path and model_name:
            model_file = f"{model_name.replace(' ', '_').lower()}.joblib"
            model_path = os.path.join(Config.ML_MODELS_DIR, model_file)
            
        engine = PredictionEngine()
        result = engine.predict(file_path, model_path, retention_type)
        
        return jsonify({
            "success": True,
            "data": result
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500

