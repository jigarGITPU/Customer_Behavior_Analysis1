# RetentionIQ Database Documentation

RetentionIQ uses MongoDB with Mongoose to manage multi-domain retention datasets, processing pipelines, and intelligence reports.

---

## 1. Core Collections

### `users`
Stores user identity, credentials, role, and profile preferences.

### `datasets`
Stores dataset metadata, retention domain, analysis details, pipeline execution statuses, and file version paths.

Multi-domain extended fields:
- `retentionType`: `customer` | `employee` (Enum, default `customer`)
- `analysisName`: String
- `analysisDescription`: String
- `analysisStatus`: `created` | `in_progress` | `completed` | `failed`
- `currentPhase`: `upload` | `validation` | `cleaning` | `analysis` | `ml` | `prediction` | `complete`
- `pipelineStatus`: Object tracking step execution states
- `schemaMapping`: Object storing custom/auto column mapping
- `healedFilePath`: Path to healed dataset version
- `engineeredFilePath`: Path to feature-engineered dataset version
- `analysisCreatedDate`: Date timestamp

---

## 2. Phase 2 Data Engineering Report Collections

- `validationreports`: Required column checks, business rules, target verification, format issues.
- `cleaningreports`: Row transformations, text normalizations, missing replacements.
- `missingvaluereports`: Missingness percentages, column/row analysis, imputation recommendations.
- `duplicatereports`: Duplicate rows, duplicate Customer/Employee IDs, emails, phone numbers.
- `readinessreports`: Quality readiness scores (0-100), weighted domain grade, actionable advice.
- `datasetstatistics`: Summary metrics, correlation matrices, numerical and categorical distributions.

---

## 3. Phase 3 & 4 AI & ML Report Collections

- `schemamappingreports`: RapidFuzz confidence scores, target schema mappings, manual overrides.
- `selfhealingreports`: Datatype repair logs, date standardizations, email/phone cleanings.
- `modelrecommendations`: Classification/regression/clustering task detection, algorithm rankings & reasoning.
- `driftreports`: Population Stability Index (PSI), Kolmogorov-Smirnov (KS) stats, Jensen-Shannon metrics.
- `analyticsreports`: Automated EDA summaries, domain-specific correlation & distribution trends.
- `featurereports`: Imputation methods, One-Hot/Label encodings, feature scaling, variance selection.
- `segmentationreports`: KMeans cluster centroids, member counts, cluster characteristics.
- `predictionreports`: Model evaluation results, Churn/Attrition predictions, confidence scores.
- `riskreports`: Retention risk scores (0-100), risk levels (`Low`, `Medium`, `High`, `Critical`), recommendations.
- `evaluationreports`: Cross-model performance comparison (Accuracy, Precision, Recall, F1, ROC AUC).

---

## 4. Activity Logging & Version Pointers

- `activitylogs`: Action audit trail, execution timing (ms), dataset ID, status, and error logs.
- `filePath`: Original upload.
- `validatedFilePath`: Validation copy.
- `cleanedFilePath`: Cleaned version.
- `healedFilePath`: Self-healed dataset version.
- `engineeredFilePath`: Feature engineered dataset version.

