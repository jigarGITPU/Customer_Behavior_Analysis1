import numpy as np
from scipy.stats import ks_2samp
from scipy.spatial.distance import jensenshannon
from utils.data_loader import load_dataset
from utils.helpers import get_target_column

class DriftDetector:
    def calculate_psi(self, expected, actual, buckets=10):
        def scale_range(input, min, max):
            input += -(np.min(input))
            # Handle division by zero
            range_val = max - min
            if range_val == 0:
                return input
            input /= np.max(input) / range_val
            input += min
            return input

        if len(expected) == 0 or len(actual) == 0:
            return 0.0
            
        try:
            breakpoints = np.arange(0, buckets + 1) / (buckets) * 100
            breakpoints = scale_range(breakpoints, np.min(expected), np.max(expected))
            
            expected_percents = np.histogram(expected, breakpoints)[0] / len(expected)
            actual_percents = np.histogram(actual, breakpoints)[0] / len(actual)
            
            expected_percents = np.where(expected_percents == 0, 0.0001, expected_percents)
            actual_percents = np.where(actual_percents == 0, 0.0001, actual_percents)
            
            psi = np.sum((actual_percents - expected_percents) * np.log(actual_percents / expected_percents))
            return psi
        except Exception:
            return 0.0

    def detect(self, current_path, reference_path, retention_type):
        df_curr = load_dataset(current_path)
        df_ref = load_dataset(reference_path)
        
        num_cols = set(df_curr.select_dtypes(include=['number']).columns).intersection(
                   df_ref.select_dtypes(include=['number']).columns)
        cat_cols = set(df_curr.select_dtypes(include=['object']).columns).intersection(
                   df_ref.select_dtypes(include=['object']).columns)
                   
        feature_drift = []
        for col in num_cols:
            curr_val = df_curr[col].dropna()
            ref_val = df_ref[col].dropna()
            
            if len(curr_val) == 0 or len(ref_val) == 0:
                continue
                
            psi = self.calculate_psi(ref_val, curr_val)
            ks_stat, ks_pval = ks_2samp(ref_val, curr_val)
            
            hist_ref, bins = np.histogram(ref_val, bins=10, density=True)
            hist_curr, _ = np.histogram(curr_val, bins=bins, density=True)
            try:
                js_dist = jensenshannon(hist_ref, hist_curr)
                js_val = float(js_dist) if (js_dist is not None and not np.isnan(js_dist)) else 0.0
            except Exception:
                js_val = 0.0
            
            severity = "none"
            if psi > 0.5: severity = "high"
            elif psi > 0.2: severity = "medium"
            elif psi > 0.1: severity = "low"
            
            feature_drift.append({
                "feature": col,
                "psi": float(psi),
                "ks_statistic": float(ks_stat),
                "ks_pvalue": float(ks_pval),
                "js_distance": js_val,
                "severity": severity
            })

            
        category_changes = []
        for col in cat_cols:
            ref_cats = set(df_ref[col].dropna().astype(str).unique())
            curr_cats = set(df_curr[col].dropna().astype(str).unique())
            new_cats = curr_cats - ref_cats
            missing_cats = ref_cats - curr_cats
            if new_cats or missing_cats:
                category_changes.append({
                    "feature": col,
                    "new_categories": list(new_cats),
                    "missing_categories": list(missing_cats)
                })
                
        target_col = get_target_column(df_ref, retention_type)
        target_drift = None
        if target_col and target_col in df_curr.columns:
            if df_ref[target_col].dtype in ['object', 'bool']:
                ref_dist = df_ref[target_col].value_counts(normalize=True).to_dict()
                curr_dist = df_curr[target_col].value_counts(normalize=True).to_dict()
                target_drift = {"feature": target_col, "reference_distribution": {str(k): float(v) for k, v in ref_dist.items()}, "current_distribution": {str(k): float(v) for k, v in curr_dist.items()}}
            else:
                curr_val = df_curr[target_col].dropna()
                ref_val = df_ref[target_col].dropna()
                target_drift = {"feature": target_col, "psi": float(self.calculate_psi(ref_val, curr_val))}
                
        missing = []
        for col in df_ref.columns.intersection(df_curr.columns):
            ref_pct = df_ref[col].isna().mean()
            curr_pct = df_curr[col].isna().mean()
            if abs(curr_pct - ref_pct) > 0.05:
                missing.append({"feature": col, "reference_missing_pct": float(ref_pct), "current_missing_pct": float(curr_pct)})
                
        high_drift = len([f for f in feature_drift if f['severity'] in ['high', 'medium']])
        summary = f"Detected significant drift in {high_drift} features."
        
        return {
            "featureDrift": feature_drift,
            "targetDrift": target_drift,
            "categoryChanges": category_changes,
            "missingValueChanges": missing,
            "summary": summary,
            "recommendations": ["Consider retraining the model if target drift is detected.", "Investigate high-drift features."]
        }
