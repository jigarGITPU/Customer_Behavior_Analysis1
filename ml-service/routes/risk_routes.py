from flask import Blueprint, request, jsonify
from services.risk_scorer import RiskScorer

risk_bp = Blueprint('risk', __name__)

@risk_bp.route('/score', methods=['POST'])
def score_risk():
    try:
        data = request.json
        file_path = data.get('file_path')
        retention_type = data.get('retention_type')
        model_path = data.get('model_path')
        
        scorer = RiskScorer()
        result = scorer.score(file_path, retention_type, model_path)
        
        return jsonify({
            "success": True,
            "data": result
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500
