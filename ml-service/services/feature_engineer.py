import pandas as pd
import numpy as np
import os
from datetime import datetime
from sklearn.preprocessing import StandardScaler, MinMaxScaler, LabelEncoder
from utils.data_loader import load_dataset
from utils.helpers import get_target_column

class FeatureEngineer:
    def process(self, file_path, retention_type, options):
        df = load_dataset(file_path)
        target_col = get_target_column(df, retention_type)
        report = []
        
        imputation = options.get('imputation_strategy', 'mean')
        encoding = options.get('encoding_method', 'label')
        scaling = options.get('scaling_method', 'standard')
        
        # 1. Missing Values
        for col in df.columns:
            if df[col].isna().sum() > 0:
                if df[col].dtype in ['int64', 'float64']:
                    if imputation == 'mean': val = df[col].mean()
                    elif imputation == 'median': val = df[col].median()
                    else: val = df[col].mode()[0]
                    df[col] = df[col].fillna(val)
                else:
                    df[col] = df[col].fillna(df[col].mode()[0])
                report.append(f"Imputed missing values in {col} using {imputation}")
                
        # 2. Encoding
        cat_cols = df.select_dtypes(include=['object', 'category']).columns
        if target_col in cat_cols:
            cat_cols = cat_cols.drop(target_col)
            
        for col in cat_cols:
            if df[col].nunique() < 10 and encoding == 'onehot':
                dummies = pd.get_dummies(df[col], prefix=col, drop_first=True)
                df = pd.concat([df, dummies], axis=1)
                df = df.drop(columns=[col])
                report.append(f"One-hot encoded {col}")
            else:
                le = LabelEncoder()
                df[col] = le.fit_transform(df[col].astype(str))
                report.append(f"Label encoded {col}")
                
        if target_col and target_col in df.columns and df[target_col].dtype == 'object':
             le = LabelEncoder()
             df[target_col] = le.fit_transform(df[target_col].astype(str))
             report.append(f"Label encoded target column {target_col}")

        # 3. Scaling
        num_cols = df.select_dtypes(include=['int64', 'float64']).columns
        if target_col in num_cols:
            num_cols = num_cols.drop(target_col)
            
        if len(num_cols) > 0:
            scaler = StandardScaler() if scaling == 'standard' else MinMaxScaler()
            df[num_cols] = scaler.fit_transform(df[num_cols])
            report.append(f"Scaled numeric features using {scaling}")
            
        # 4. Feature Selection
        if options.get('feature_selection'):
            corr_matrix = df.corr().abs()
            upper = corr_matrix.where(np.triu(np.ones(corr_matrix.shape), k=1).astype(bool))
            to_drop = [column for column in upper.columns if any(upper[column] > 0.95)]
            if to_drop:
                df = df.drop(columns=to_drop)
                report.append(f"Dropped highly correlated features: {', '.join(to_drop)}")
                
        timestamp = datetime.now().strftime("%Y%m%d%H%M%S")
        base, ext = os.path.splitext(file_path)
        out_path = f"{base}-engineered-{timestamp}.csv"
        df.to_csv(out_path, index=False)
        
        return {
            "engineered_file_path": out_path,
            "report": report
        }
