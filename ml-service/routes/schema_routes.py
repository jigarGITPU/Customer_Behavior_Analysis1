from flask import Blueprint, request, jsonify
from services.schema_mapper import SchemaMapper

schema_bp = Blueprint('schema', __name__)

@schema_bp.route('/map', methods=['POST'])
def map_schema():
    try:
        data = request.json
        file_path = data.get('file_path')
        retention_type = data.get('retention_type', 'customer')
        column_names = data.get('column_names', [])
        
        if not column_names and file_path:
            from utils.data_loader import load_dataset
            df = load_dataset(file_path)
            column_names = df.columns.tolist()
            
        mapper = SchemaMapper()
        mappings = mapper.map_schema(column_names, retention_type)
        
        return jsonify({
            "success": True,
            "data": mappings
        })
    except Exception as e:
        return jsonify({"success": False, "error": str(e)}), 500
