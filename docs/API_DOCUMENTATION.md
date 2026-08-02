# RetentionIQ API Documentation

Base URL:
```text
http://localhost:5000/api
```

All dataset/data-engineering/AI/ML routes require JWT authentication via:
```http
Authorization: Bearer <token>
```

---

## 1. Authentication

### POST `/auth/register`
Register a user.

### POST `/auth/login`
Login with email or username.

### POST `/auth/logout`
Logout current session.

### GET `/auth/me`
Get logged-in user profile.

### PUT `/auth/profile`
Update profile.

### PUT `/auth/change-password`
Change password.

---

## 2. Datasets & Analysis Creation

### POST `/datasets/upload`
Upload CSV/XLS/XLSX dataset and create an analysis.

Form fields:
- `name` (required): Analysis name
- `description`: Brief description
- `retentionType`: `customer` | `employee`
- `analysisName`: Name of analysis
- `analysisDescription`: Detailed analysis description
- `tags`: Comma-separated tags
- `file` (required): CSV or Excel dataset file

### GET `/datasets`
List user datasets with optional filtering by `retentionType` (`customer`, `employee`), `fileType`, `status`, `search`.

### GET `/datasets/:id`
Get dataset details, analysis status, and stored metadata.

### DELETE `/datasets/:id`
Soft delete dataset.

### GET `/datasets/:id/download`
Download original dataset file.

### GET `/datasets/:id/export/:module?format=csv|xlsx|pdf`
Export any module report in CSV, Excel, or JSON format.
Supported modules: `validation`, `cleaning`, `missing`, `duplicates`, `readiness`, `statistics`, `schema`, `healing`, `model-selector`, `drift`, `analytics`, `features`, `segmentation`, `prediction`, `risk`, `evaluation`.

---

## 3. Phase 2 Data Engineering

### POST `/validation/run/:datasetId`
Run domain-aware dataset validation.

### GET `/validation/:datasetId`
Get latest validation report.

### POST `/cleaning/run/:datasetId`
Run dataset cleaning and generate cleaned version.

### GET `/cleaning/:datasetId`
Get latest cleaning report.

### GET `/cleaning/:datasetId/download`
Download cleaned dataset file.

### POST `/missing-values/run/:datasetId`
Run missing value detection and imputation analysis.

### GET `/missing-values/:datasetId`
Get latest missing value report.

### POST `/duplicates/run/:datasetId`
Run duplicate detection (rows, customer IDs, employee IDs, emails, phone numbers).

### GET `/duplicates/:datasetId`
Get latest duplicate report.

### POST `/readiness/run/:datasetId`
Run readiness analysis and calculate overall score.

### GET `/readiness/:datasetId`
Get latest readiness report.

### POST `/statistics/run/:datasetId`
Generate statistical report, correlation matrix, distributions.

### GET `/statistics/:datasetId`
Get latest statistics report.

---

## 4. Phase 3 Intelligent AI Modules

### Intelligent Schema Mapper
- `POST /schema/run/:datasetId`: Auto-map uploaded columns to Customer or Employee target schema.
- `GET /schema/:datasetId`: Get schema mapping report.
- `POST /schema/apply/:datasetId`: Apply manual or confirmed schema mappings.

### Self-Healing Dataset
- `POST /healing/run/:datasetId`: Repair datatypes, dates, phone, email, hidden chars, booleans.
- `GET /healing/:datasetId`: Get self-healing report.
- `GET /healing/:datasetId/download`: Download healed dataset file.

### Smart Model Selector
- `POST /model-selector/run/:datasetId`: Detect task type (classification, regression, clustering) and recommend best models.
- `GET /model-selector/:datasetId`: Get model recommendation report.

### Data Drift Detector
- `POST /drift/run/:datasetId`: Compare current dataset with baseline dataset using PSI, KS test, JS distance.
- `GET /drift/:datasetId`: Get data drift report.

---

## 5. Phase 4 Machine Learning Engine

### Customer / Employee Analytics
- `POST /analytics/run/:datasetId`: Generate automated EDA, business insights, correlation, distribution charts.
- `GET /analytics/:datasetId`: Get analytics report.

### Feature Engineering
- `POST /features/run/:datasetId`: Impute missing values, encode categoricals (One-Hot/Label), scale features (MinMax/StandardScaler), perform feature selection.
- `GET /features/:datasetId`: Get feature engineering report.

### Segmentation
- `POST /segmentation/run/:datasetId`: Perform KMeans customer or employee segmentation.
- `GET /segmentation/:datasetId`: Get cluster profiles and statistics report.

### Prediction (Churn / Attrition)
- `POST /prediction/train/:datasetId`: Train Logistic Regression, Random Forest, XGBoost classifiers.
- `POST /prediction/predict/:datasetId`: Generate Churn or Attrition predictions and probabilities.
- `GET /prediction/:datasetId`: Get prediction report.

### Risk Score Prediction
- `POST /risk/run/:datasetId`: Calculate 0-100 retention risk score and assign risk level (Low, Medium, High, Critical).
- `GET /risk/:datasetId`: Get risk report.

### Model Evaluation
- `POST /evaluation/run/:datasetId`: Compare model performance metrics (Accuracy, Precision, Recall, F1, ROC AUC, Training Time).
- `GET /evaluation/:datasetId`: Get model evaluation report.

---

## 6. Dashboard

### GET `/dashboard/stats?retentionType=customer|employee`
Get domain-filtered real-time KPIs and chart datasets.

