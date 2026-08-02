from flask import Blueprint, request, jsonify
from services.analytics_engine import AnalyticsEngine

analytics_bp = Blueprint('analytics', __name__)

@analytics_bp.route('/generate', methods=['POST'])
def generate_analytics():
    try:
        data = request.json
        file_path = data.get('file_path')
        retention_type = data.get('retention_type')
        
        engine = AnalyticsEngine()
        result = engine.generate(file_path, retention_type)
        
        return jsonify({
            "success": True,
            "data": result
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500
