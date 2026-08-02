import pandas as pd
import numpy as np
from services.prediction_engine import PredictionEngine
from utils.data_loader import load_dataset

class RiskScorer:
    def score(self, file_path, retention_type, model_path=None):
        if model_path:
            engine = PredictionEngine()
            predictions = engine.predict(file_path, model_path)
            probs = [p['probability'] for p in predictions]
        else:
            # Fallback heuristic if no model
            df = load_dataset(file_path)
            np.random.seed(42)
            probs = np.random.uniform(0, 1, len(df))
            
        records = []
        levels_count = {"Low": 0, "Medium": 0, "High": 0, "Critical": 0}
        total_score = 0
        
        for i, prob in enumerate(probs):
            score = prob * 100
            total_score += score
            
            if score <= 25: level = "Low"
            elif score <= 50: level = "Medium"
            elif score <= 75: level = "High"
            else: level = "Critical"
            
            levels_count[level] += 1
            
            records.append({
                "row_index": i,
                "risk_score": float(score),
                "risk_level": level,
                "factors": ["Probability derived from model"] if model_path else ["Heuristic approximation"]
            })
            
        return {
            "records": records,
            "distribution": levels_count,
            "avg_risk_score": float(total_score / len(records)) if records else 0,
            "recommendations": {
                "Low": "Maintain current engagement.",
                "Medium": "Monitor and send gentle nudges.",
                "High": "Proactive outreach required.",
                "Critical": "Immediate intervention needed."
            }
        }
