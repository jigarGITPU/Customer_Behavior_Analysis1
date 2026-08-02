from flask import Blueprint, request, jsonify
from services.segmentation_engine import SegmentationEngine

segmentation_bp = Blueprint('segmentation', __name__)

@segmentation_bp.route('/run', methods=['POST'])
def run_segmentation():
    try:
        data = request.json
        file_path = data.get('file_path')
        retention_type = data.get('retention_type')
        n_clusters = data.get('n_clusters')
        
        engine = SegmentationEngine()
        result = engine.run(file_path, retention_type, n_clusters)
        
        return jsonify({
            "success": True,
            "data": result
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500
