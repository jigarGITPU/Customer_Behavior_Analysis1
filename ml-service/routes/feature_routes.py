from flask import Blueprint, request, jsonify
from services.feature_engineer import FeatureEngineer

feature_bp = Blueprint('features', __name__)

@feature_bp.route('/engineer', methods=['POST'])
def engineer_features():
    try:
        data = request.json
        file_path = data.get('file_path')
        retention_type = data.get('retention_type')
        options = data.get('options', {})
        
        engineer = FeatureEngineer()
        result = engineer.process(file_path, retention_type, options)
        
        return jsonify({
            "success": True,
            "data": result
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500
