# RetentionIQ Testing Guide

## 1. Prerequisites
- MongoDB running
- Backend started on port 5000
- Frontend started on port 5173
- At least one CSV or Excel dataset ready for upload

---

## 2. Manual Test Flow

### Authentication
1. Register a new user.
2. Login with the same user.
3. Refresh browser and confirm session persists.
4. Visit a protected route and confirm JWT protection works.

### Dataset Upload
1. Upload a CSV/XLS/XLSX file.
2. Confirm dataset appears in dataset list.
3. Open dataset details.
4. Confirm preview, metadata, and history exist.

### Validation
1. Open Validation page.
2. Select uploaded dataset.
3. Run validation.
4. Confirm MongoDB stores a `ValidationReport`.
5. Confirm warnings/errors/recommendations appear in UI.

### Cleaning
1. Open Cleaning page.
2. Run cleaning.
3. Confirm cleaned report renders.
4. Download cleaned dataset.
5. Confirm original file remains unchanged.
6. Confirm MongoDB stores a `CleaningReport`.

### Missing Value Detection
1. Open Missing Values page.
2. Run analysis.
3. Confirm summary cards, tables, and chart render.
4. Confirm MongoDB stores a `MissingValueReport`.

### Duplicate Detection
1. Open Duplicates page.
2. Run detection.
3. Confirm duplicate rows and identity groups render.
4. Confirm MongoDB stores a `DuplicateReport`.

### Readiness
1. Open Readiness page.
2. Run readiness analysis.
3. Confirm score, grade, badge, recommendations render.
4. Confirm MongoDB stores a `ReadinessReport`.

### Statistics
1. Open Statistics page.
2. Run statistics generation.
3. Confirm overview, numeric stats, categorical stats, and correlations render.
4. Confirm MongoDB stores a `DatasetStatistic` document.

### Dashboard
1. Return to Dashboard.
2. Confirm dataset cards update from real processed data.
3. Confirm upload trend / validation distribution / readiness trend / recent activity are real.

---

## 3. Smoke Checks Performed on This Package

- Backend JavaScript syntax check passed.
- Frontend production build passed.

---

## 4. Suggested Dataset Scenarios

Test with:
- clean dataset
- dataset with missing values
- dataset with duplicate IDs/emails/phones
- dataset with mixed datatypes
- CSV with semicolon delimiter
- Excel workbook with dates and booleans

---

## 5. Failure Investigation Tips

- Inspect backend logs
- Inspect browser network tab
- Inspect MongoDB collections for generated reports
- Verify uploaded file still exists under configured uploads path
