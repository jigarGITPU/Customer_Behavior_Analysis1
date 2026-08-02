from flask import Blueprint, request, jsonify
from services.drift_detector import DriftDetector

drift_bp = Blueprint('drift', __name__)

@drift_bp.route('/detect', methods=['POST'])
def detect_drift():
    try:
        data = request.json
        current_file = data.get('current_file_path')
        reference_file = data.get('reference_file_path')
        retention_type = data.get('retention_type')
        
        detector = DriftDetector()
        result = detector.detect(current_file, reference_file, retention_type)
        
        return jsonify({
            "success": True,
            "data": result
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500
