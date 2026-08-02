# RetentionIQ – Agentic AI-Powered Retention Intelligence Platform

RetentionIQ is an enterprise-grade, multi-domain Retention Intelligence Platform supporting both **Customer Retention** and **Employee Retention**. It enables organizations to upload retention datasets, create structured retention analyses, perform data validation and cleaning, leverage intelligent AI modules (Schema Mapper, Self-Healing Dataset, Smart Model Selector, Data Drift Detector), and execute machine learning workflows (EDA, Feature Engineering, Segmentation, Churn/Attrition Prediction, Risk Scoring, Model Evaluation).

---

## 1. Key Capabilities & Features

### Core Multi-Domain Architecture
- **Customer Retention**: Analyze and predict customer churn, tenure impact, billing charge distributions, and lifetime retention scores.
- **Employee Retention**: Analyze staff attrition, department-wise flight risk, experience levels, overtime impact, and employee retention scores.
- **Modular Design**: Extensible architecture supporting seamless addition of future domains (Student, Subscriber, Patient, etc.).

### Analysis Creation Workflow
- Replaces traditional dataset upload with a guided **Analysis Creation** page (`/analysis/create`).
- Allows users to specify Analysis Name, Description, Retention Domain (Customer / Employee), upload CSV/Excel files, and preview expected domain schemas.

### Phase 2 Data Engineering Suite
- **Dataset Validation**: Domain-aware schema validation, missing header checks, invalid datatype detection, business rule checks (e.g. positive age/income).
- **Dataset Cleaning**: Whitespace trimming, empty/duplicate row removal, text normalization, date standardizations, datatype conversions.
- **Missing Value Detection**: Cell, row, and column missingness statistics, suggested imputation methods.
- **Duplicate Detection**: Duplicate rows, duplicate Customer IDs, Employee IDs, Emails, Phone Numbers, and Transactions.
- **Data Readiness Analyzer**: Completeness, consistency, validity, accuracy, and uniqueness scoring (0-100) with grade and recommendations.
- **Dataset Statistics**: Summary stats, correlation matrix, categorical/numeric distributions, column profiling.

### Phase 3 Intelligent AI Modules (`ml-service`)
- **Intelligent Schema Mapper**: RapidFuzz fuzzy & alias matching against Customer/Employee schemas with confidence scoring and manual override options.
- **Self-Healing Dataset**: Automatic datatype repair, date formatting (`YYYY-MM-DD`), phone/email normalization, boolean standardization, hidden character stripping, and healed file download.
- **Smart Model Selector**: Automated task type detection (Classification, Regression, Clustering) based on target column (`Churn`/`Attrition`), imbalance, dataset size, recommending XGBoost, Random Forest, Logistic Regression, Decision Tree, KMeans with clear rationale.
- **Data Drift Detector**: Version comparison using Population Stability Index (PSI), Kolmogorov-Smirnov (KS) test, and Jensen-Shannon distance metrics.

### Phase 4 Machine Learning Engine
- **Customer / Employee Analytics**: Automated EDA summary, business insights, correlation matrices, categorical and numerical charts.
- **Feature Engineering**: Imputation, One-Hot / Label encoding, StandardScaler / MinMaxScaler, variance threshold feature selection.
- **Segmentation**: Customer and Employee segmentation using KMeans clustering with cluster summaries and centroid profiles.
- **Prediction**: Predict Customer Churn or Employee Attrition using Logistic Regression, Random Forest, XGBoost with prediction probabilities and confidence scores.
- **Risk Score Prediction**: Calculate 0-100 retention risk score and assign risk level (`Low`, `Medium`, `High`, `Critical`) with recommended actions.
- **Model Evaluation**: Comparative cross-validation metrics (Accuracy, Precision, Recall, F1, ROC AUC, Training Time) and model recommendation.

### Domain-Aware Dashboard & Universal Exports
- Domain filter on Dashboard (`All`, `Customer Retention`, `Employee Retention`) dynamically updates KPIs and charts.
- Report export engine supports downloading reports in **CSV**, **Excel**, and **JSON** formats across all 14 modules.

---

## 2. Technology Stack

### Frontend
- React (Vite)
- Tailwind CSS
- React Router
- Axios
- React Hook Form
- Recharts

### Node.js Backend
- Node.js & Express.js
- MongoDB & Mongoose
- JWT Authentication & bcrypt
- Multer & csv-parser & xlsx

### Python ML Service (`ml-service`)
- Python 3.10+ / Flask
- pandas, numpy, scikit-learn, xgboost
- RapidFuzz, scipy, joblib, openpyxl

---

## 3. Quick Start & Execution

### 1. Start Node.js Backend
```bash
cd backend
npm install
npm run dev
# Running at http://localhost:5000
```

### 2. Start Python ML Service
```bash
cd ml-service
pip install -r requirements.txt
python app.py
# Running at http://localhost:5001
```

### 3. Start Frontend
```bash
cd frontend
npm install
npm run dev
# Running at http://localhost:5173
```

---

## 4. Documentation Links

- [API Documentation](file:///d:/project/R!/t5_second_gemni/docs/API_DOCUMENTATION.md)
- [Database Documentation](file:///d:/project/R!/t5_second_gemni/docs/DATABASE_DOCUMENTATION.md)
- [Testing Guide](file:///d:/project/R!/t5_second_gemni/docs/TESTING_GUIDE.md)

