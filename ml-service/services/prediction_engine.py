import pandas as pd
import numpy as np
import os
import joblib
import time
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.ensemble import RandomForestClassifier
from sklearn.linear_model import LogisticRegression
from xgboost import XGBClassifier
from sklearn.metrics import accuracy_score, precision_score, recall_score, f1_score, roc_auc_score
from config import Config
from utils.data_loader import load_dataset
from utils.helpers import get_target_column

class PredictionEngine:
    def preprocess(self, df, target_col=None, is_training=True):
        X = df.copy()
        y = None
        if target_col and target_col in X.columns:
            y = X.pop(target_col)
            if y.dtype == 'object':
                y = LabelEncoder().fit_transform(y)
                
        for col in X.columns:
            if X[col].dtype == 'object':
                X[col] = LabelEncoder().fit_transform(X[col].astype(str))
                
        numeric_cols = X.select_dtypes(include=[np.number]).columns
        X[numeric_cols] = X[numeric_cols].fillna(X[numeric_cols].mean())
        X = X.fillna(0)
        scaler = StandardScaler()
        X_scaled = scaler.fit_transform(X)
        return X_scaled, y, list(X.columns)

    def train(self, file_path, retention_type):
        df = load_dataset(file_path)
        target_col = get_target_column(df, retention_type)
        if not target_col:
            raise ValueError("Target column not found")
            
        X, y, features = self.preprocess(df, target_col)
        X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
        
        models = {
            "Logistic Regression": LogisticRegression(),
            "Random Forest": RandomForestClassifier(n_estimators=100, random_state=42),
            "XGBoost": XGBClassifier(use_label_encoder=False, eval_metric='logloss', random_state=42)
        }
        
        results = []
        best_f1 = 0
        best_model_name = ""
        
        os.makedirs(Config.ML_MODELS_DIR, exist_ok=True)
        
        for name, model in models.items():
            start = time.time()
            model.fit(X_train, y_train)
            train_time = time.time() - start
            
            preds = model.predict(X_test)
            probs = model.predict_proba(X_test)[:, 1] if hasattr(model, 'predict_proba') else preds
            
            f1 = f1_score(y_test, preds)
            acc = accuracy_score(y_test, preds)
            
            if f1 > best_f1:
                best_f1 = f1
                best_model_name = name
                
            model_path = os.path.join(Config.ML_MODELS_DIR, f"{name.replace(' ', '_').lower()}.joblib")
            joblib.dump(model, model_path)
            
            results.append({
                "model": name,
                "accuracy": float(acc),
                "precision": float(precision_score(y_test, preds)),
                "recall": float(recall_score(y_test, preds)),
                "f1": float(f1),
                "roc_auc": float(roc_auc_score(y_test, probs)),
                "training_time": float(train_time),
                "model_path": model_path
            })
            
        return {
            "metrics": results,
            "best_model": best_model_name
        }

    def predict(self, file_path, model_path=None, retention_type='customer'):
        if not model_path or not os.path.exists(model_path):
            self.train(file_path, retention_type)
            if not model_path or not os.path.exists(model_path):
                model_path = os.path.join(Config.ML_MODELS_DIR, "xgboost.joblib")

        df = load_dataset(file_path)
        target_col = get_target_column(df, retention_type)
        X, _, _ = self.preprocess(df, target_col=target_col, is_training=False)
        
        model = joblib.load(model_path)
        preds = model.predict(X)
        probs = model.predict_proba(X)[:, 1] if hasattr(model, 'predict_proba') else preds
        
        predictions = []
        for i, (pred, prob) in enumerate(zip(preds, probs)):
            predictions.append({
                "row_index": i,
                "prediction": int(pred),
                "probability": float(prob),
                "confidence": float(max(prob, 1-prob))
            })
            
        return predictions

