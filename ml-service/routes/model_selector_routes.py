from flask import Blueprint, request, jsonify
from services.model_selector import ModelSelector

model_selector_bp = Blueprint('model_selector', __name__)

@model_selector_bp.route('/analyze', methods=['POST'])
def analyze_models():
    try:
        data = request.json
        file_path = data.get('file_path')
        retention_type = data.get('retention_type')
        
        selector = ModelSelector()
        result = selector.analyze(file_path, retention_type)
        
        return jsonify({
            "success": True,
            "data": result
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500
