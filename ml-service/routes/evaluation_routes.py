from flask import Blueprint, request, jsonify
from services.evaluation_engine import EvaluationEngine

evaluation_bp = Blueprint('evaluation', __name__)

@evaluation_bp.route('/compare', methods=['POST'])
def compare_models():
    try:
        data = request.json
        file_path = data.get('file_path')
        retention_type = data.get('retention_type')
        
        engine = EvaluationEngine()
        result = engine.compare(file_path, retention_type)
        
        return jsonify({
            "success": True,
            "data": result
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500
