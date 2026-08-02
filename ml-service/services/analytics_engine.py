import pandas as pd
import numpy as np
from utils.data_loader import load_dataset
from utils.helpers import get_target_column, safe_json_convert

class AnalyticsEngine:
    def generate(self, file_path, retention_type):
        df = load_dataset(file_path)
        target_col = get_target_column(df, retention_type)
        
        summary_stats = df.describe().to_dict()
        
        numeric_df = df.select_dtypes(include=['number'])
        correlation_matrix = numeric_df.corr().fillna(0).to_dict() if not numeric_df.empty else {}
        
        distributions = {}
        for col in numeric_df.columns:
            counts, bins = np.histogram(df[col].dropna(), bins=20)
            distributions[col] = {
                "bins": bins.tolist(),
                "counts": counts.tolist()
            }
            
        categorical_counts = {}
        for col in df.select_dtypes(include=['object', 'category']).columns:
            if df[col].nunique() < 20:  # Only for low cardinality
                categorical_counts[col] = df[col].value_counts().to_dict()
                
        business_insights = []
        if target_col and target_col in df.columns:
            target_series = df[target_col]
            if target_series.dtype == 'object':
                target_num = target_series.astype(str).str.lower().isin(['1', 'true', 'yes', 'churned', 'attrition', 'left']).astype(int)
            else:
                target_num = target_series
            for cat_col in categorical_counts.keys():
                if cat_col != target_col:
                    try:
                        grouped = df.assign(_t=target_num).groupby(cat_col)['_t'].mean().to_dict()
                        if grouped:
                            high_risk_cat = max(grouped, key=grouped.get)
                            business_insights.append(f"Highest rate of {target_col} observed in {cat_col} = {high_risk_cat}")
                    except Exception:
                        pass

        
        def convert_dict(d):
            if isinstance(d, dict):
                return {str(k): convert_dict(v) for k, v in d.items()}
            elif isinstance(d, list):
                return [convert_dict(i) for i in d]
            else:
                return safe_json_convert(d)

        return {
            "summary_statistics": convert_dict(summary_stats),
            "correlation_matrix": convert_dict(correlation_matrix),
            "distributions": distributions,
            "categorical_counts": convert_dict(categorical_counts),
            "business_insights": business_insights
        }
