from flask import Blueprint, request, jsonify
from services.self_healer import SelfHealer

healing_bp = Blueprint('healing', __name__)

@healing_bp.route('/run', methods=['POST'])
def run_healing():
    try:
        data = request.json
        file_path = data.get('file_path')
        schema_mapping = data.get('schema_mapping', [])
        
        healer = SelfHealer()
        result = healer.heal(file_path, schema_mapping)
        
        return jsonify({
            "success": True,
            "data": result
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500
