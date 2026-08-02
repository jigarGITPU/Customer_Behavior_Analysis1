from utils.data_loader import load_dataset
from utils.helpers import get_target_column

class ModelSelector:
    def analyze(self, file_path, retention_type):
        df = load_dataset(file_path)
        target_col = get_target_column(df, retention_type)
        
        stats = {
            "dataset_size": len(df),
            "features_count": len(df.columns),
            "missing_pct": round((df.isna().sum().sum() / (df.shape[0] * df.shape[1])) * 100, 2),
            "numeric_features": len(df.select_dtypes(include=['int64', 'float64']).columns),
            "categorical_features": len(df.select_dtypes(include=['object', 'category']).columns)
        }
        
        if target_col and target_col in df.columns:
            problem_type = "classification" if df[target_col].nunique() <= 10 else "regression"
            vc = df[target_col].value_counts(normalize=True)
            imbalance = f"{(vc.max() * 100):.1f}% / {(vc.min() * 100):.1f}%" if problem_type == "classification" else "N/A"
            stats["class_imbalance"] = imbalance
        else:
            problem_type = "clustering"
            
        models = []
        if problem_type == "classification":
            models = [
                {"name": "XGBoost", "rank": 1, "score": 95, "reasoning": ["Handles mixed data types well", "Robust to missing values", "High performance on tabular data"], "strengths": ["Accuracy", "Speed"], "limitations": ["Can overfit on small datasets"]},
                {"name": "Random Forest", "rank": 2, "score": 90, "reasoning": ["Good baseline model", "Handles non-linear relationships"], "strengths": ["Robustness", "Feature Importance"], "limitations": ["Slower prediction time"]},
                {"name": "Logistic Regression", "rank": 3, "score": 75, "reasoning": ["Fast and interpretable", "Good for linear boundaries"], "strengths": ["Interpretability", "Speed"], "limitations": ["Cannot capture complex relationships"]},
                {"name": "Decision Tree", "rank": 4, "score": 60, "reasoning": ["Very interpretable but prone to overfitting"], "strengths": ["Interpretability"], "limitations": ["Overfitting"]}
            ]
        elif problem_type == "regression":
            models = [
                {"name": "XGBoost Regressor", "rank": 1, "score": 90, "reasoning": ["Top performer for tabular regression"], "strengths": ["Accuracy"], "limitations": ["Tuning complexity"]}
            ]
        else:
            models = [
                {"name": "KMeans", "rank": 1, "score": 85, "reasoning": ["Standard clustering algorithm"], "strengths": ["Simplicity"], "limitations": ["Assumes spherical clusters"]}
            ]
            
        return {
            "problem_type": problem_type,
            "target_column": target_col,
            "dataset_stats": stats,
            "recommended_models": models
        }
