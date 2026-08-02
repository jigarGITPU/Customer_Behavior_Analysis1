const {
  buildColumnProfiles,
  copyDatasetVersion,
  inferColumnType,
  loadDataset,
  normalizeWhitespace,
  roundNumber,
  safeString,
  stripControlCharacters
} = require('../dataProcessing/datasetProcessingService');

const RECOMMENDED_IDENTIFIER_COLUMNS = ['customer_id', 'customerid', 'email', 'phone', 'id'];
const EMPLOYEE_IDENTIFIER_COLUMNS = ['employee_id', 'employeeid', 'emp_id', 'empid', 'staff_id', 'staffid'];

const CUSTOMER_REQUIRED_COLUMNS = ['customerid', 'churn'];
const EMPLOYEE_REQUIRED_COLUMNS = ['employeeid', 'attrition'];

const CUSTOMER_EXPECTED_COLUMNS = ['customerid', 'gender', 'age', 'tenure', 'monthlycharges', 'contract', 'email', 'phone', 'churn'];
const EMPLOYEE_EXPECTED_COLUMNS = ['employeeid', 'department', 'jobrole', 'education', 'monthlyincome', 'yearsatcompany', 'overtime', 'performancerating', 'attrition'];

const runRule = async (ruleName, ruleFn) => {
  const startedAt = Date.now();
  try {
    const result = await ruleFn();
    return { ruleName, ...result, executionTimeMs: Date.now() - startedAt };
  } catch (error) {
    return {
      ruleName,
      status: 'failed',
      message: error.message,
      recommendation: 'Review the dataset source file for structural issues.',
      executionTimeMs: Date.now() - startedAt
    };
  }
};

const detectInvalidDatatypeColumns = (parsedDataset) => {
  const invalidColumns = [];
  const { profiles } = buildColumnProfiles(parsedDataset);

  Object.values(profiles).forEach((profile) => {
    const nonMissing = profile.values;
    if (!nonMissing.length) return;

    const inferredType = inferColumnType(nonMissing);
    if (inferredType === 'numeric') {
      const invalidValueCount = nonMissing.filter((value) => Number.isNaN(Number(normalizeWhitespace(value).replace(/,/g, '')))).length;
      if (invalidValueCount > 0) {
        invalidColumns.push(`${profile.name} (${invalidValueCount} invalid numeric value(s))`);
      }
    }
  });

  return invalidColumns;
};

async function runValidation(dataset) {
  const startedAt = Date.now();
  let parsedDataset;

  try {
    parsedDataset = await loadDataset(dataset, { preferCleaned: false, preferValidated: false });
  } catch (error) {
    return {
      status: 'failed',
      sourceFilePath: dataset.filePath,
      validatedFilePath: null,
      rules: [{
        ruleName: 'Dataset Access Validation',
        status: 'failed',
        message: error.message,
        recommendation: 'Ensure the uploaded dataset still exists on the server.',
        executionTimeMs: Date.now() - startedAt
      }],
      passedRules: [],
      warnings: [],
      errors: [error.message],
      recommendations: ['Re-upload the dataset and try again.'],
      summary: {
        totalRules: 1,
        passed: 0,
        warnings: 0,
        failed: 1,
        totalExecutionTimeMs: Date.now() - startedAt
      }
    };
  }

  const rules = await Promise.all([
    runRule('Required Column Validation', async () => {
      if (!parsedDataset.columnCount) {
        return {
          status: 'failed',
          message: 'The dataset does not contain any usable columns.',
          recommendation: 'Ensure the first row contains column headers.'
        };
      }

      const normalizedHeaders = parsedDataset.headerMetadata.headers.map((header) => header.toLowerCase().replace(/\s+/g, '').replace(/_/g, ''));
      const retentionType = dataset.retentionType || 'customer';
      const identifierColumns = retentionType === 'employee'
        ? [...EMPLOYEE_IDENTIFIER_COLUMNS, ...RECOMMENDED_IDENTIFIER_COLUMNS]
        : RECOMMENDED_IDENTIFIER_COLUMNS;

      const hasRecommendedIdentifier = normalizedHeaders.some((header) => identifierColumns.includes(header));
      if (!hasRecommendedIdentifier) {
        return {
          status: 'warning',
          message: `No ${retentionType} identifier-like column was detected automatically.`,
          recommendation: retentionType === 'employee'
            ? 'Include a stable identifier such as employee_id, emp_id, email, or id.'
            : 'Include a stable identifier such as customer_id, email, phone, or id for downstream deduplication.'
        };
      }

      return {
        status: 'pass',
        message: `Detected ${parsedDataset.columnCount} columns including identifier-like fields.`,
        recommendation: ''
      };
    }),
    runRule('Missing Header Detection', async () => {
      if (parsedDataset.headerMetadata.missingHeaderColumns.length) {
        return {
          status: 'warning',
          message: `Missing headers found in column position(s): ${parsedDataset.headerMetadata.missingHeaderColumns.join(', ')}.`,
          recommendation: 'Add explicit header names for unnamed columns.'
        };
      }
      return {
        status: 'pass',
        message: 'All columns contain non-empty header names.',
        recommendation: ''
      };
    }),
    runRule('Empty Dataset Detection', async () => {
      if (!parsedDataset.rowCount) {
        return {
          status: 'failed',
          message: 'The dataset contains zero data rows.',
          recommendation: 'Upload a file with at least one populated data row.'
        };
      }
      return {
        status: 'pass',
        message: `Detected ${parsedDataset.rowCount} data rows.`,
        recommendation: ''
      };
    }),
    runRule('Unsupported File Detection', async () => {
      if (!['csv', 'xlsx', 'xls'].includes(dataset.fileType)) {
        return {
          status: 'failed',
          message: `File type ${dataset.fileType} is not supported.`,
          recommendation: 'Upload CSV or Excel datasets only.'
        };
      }
      return {
        status: 'pass',
        message: `File type ${dataset.fileType.toUpperCase()} is supported.`,
        recommendation: ''
      };
    }),
    runRule('Invalid Datatype Detection', async () => {
      const invalidColumns = detectInvalidDatatypeColumns(parsedDataset);
      if (invalidColumns.length) {
        return {
          status: 'warning',
          message: `Potential datatype inconsistencies detected in: ${invalidColumns.join(', ')}.`,
          recommendation: 'Review mixed-format columns before modeling or analytics.'
        };
      }
      return {
        status: 'pass',
        message: 'No critical datatype inconsistencies detected.',
        recommendation: ''
      };
    }),
    runRule('Incorrect Delimiter Detection', async () => {
      if (parsedDataset.fileType === 'csv' && parsedDataset.detectedDelimiter !== ',') {
        const displayDelimiter = parsedDataset.detectedDelimiter === '\t' ? 'tab' : parsedDataset.detectedDelimiter;
        return {
          status: 'warning',
          message: `CSV appears to use '${displayDelimiter}' as the delimiter.`,
          recommendation: 'Confirm downstream tools expect the same delimiter or re-export using comma-separated values.'
        };
      }
      return {
        status: 'pass',
        message: 'Delimiter structure is valid for the uploaded dataset.',
        recommendation: ''
      };
    }),
    runRule('Duplicate Column Detection', async () => {
      if (parsedDataset.headerMetadata.duplicateColumns.length) {
        return {
          status: 'warning',
          message: `Duplicate column names detected: ${parsedDataset.headerMetadata.duplicateColumns.join(', ')}.`,
          recommendation: 'Rename duplicate columns to avoid ambiguous downstream mapping.'
        };
      }
      return {
        status: 'pass',
        message: 'Column names are unique.',
        recommendation: ''
      };
    }),
    runRule('Corrupted Dataset Detection', async () => {
      const corruptedRowCount = parsedDataset.rawRowLengths.filter((length) => length !== parsedDataset.columnCount).length;
      if (corruptedRowCount > 0) {
        return {
          status: 'warning',
          message: `${corruptedRowCount} row(s) have inconsistent column counts.`,
          recommendation: 'Review rows with missing separators or shifted cells.'
        };
      }
      return {
        status: 'pass',
        message: 'Row structures are consistent across the dataset.',
        recommendation: ''
      };
    }),
    runRule('Encoding Validation', async () => {
      if (parsedDataset.fileType === 'csv' && parsedDataset.detectedEncoding === 'latin1') {
        return {
          status: 'warning',
          message: 'The CSV file appears to use a non-UTF8 encoding.',
          recommendation: 'Re-export as UTF-8 if you notice garbled characters.'
        };
      }

      const headersWithControlCharacters = parsedDataset.headerMetadata.rawHeaders.filter((header) => stripControlCharacters(header) !== safeString(header));
      if (headersWithControlCharacters.length) {
        return {
          status: 'warning',
          message: 'Control characters were detected in one or more headers.',
          recommendation: 'Clean the source file encoding and header values.'
        };
      }

      return {
        status: 'pass',
        message: 'No blocking encoding issues detected.',
        recommendation: ''
      };
    }),
    // === Domain-Specific Validation Rules ===
    runRule('Domain Schema Validation', async () => {
      const retentionType = dataset.retentionType || 'customer';
      const normalizedHeaders = parsedDataset.headerMetadata.headers.map(h => h.toLowerCase().replace(/\s+/g, '').replace(/_/g, ''));
      const requiredCols = retentionType === 'employee' ? EMPLOYEE_REQUIRED_COLUMNS : CUSTOMER_REQUIRED_COLUMNS;
      const missingRequired = requiredCols.filter(col => !normalizedHeaders.includes(col));

      if (missingRequired.length > 0) {
        return {
          status: 'warning',
          message: `Missing required ${retentionType} columns: ${missingRequired.join(', ')}. Schema mapping may resolve this.`,
          recommendation: `Ensure your dataset contains ${requiredCols.join(', ')} columns, or use the Schema Mapper to map your columns.`
        };
      }
      return {
        status: 'pass',
        message: `All required ${retentionType} retention columns are present.`,
        recommendation: ''
      };
    }),
    runRule('Target Column Validation', async () => {
      const retentionType = dataset.retentionType || 'customer';
      const normalizedHeaders = parsedDataset.headerMetadata.headers.map(h => h.toLowerCase().replace(/\s+/g, '').replace(/_/g, ''));
      const targetCol = retentionType === 'employee' ? 'attrition' : 'churn';

      if (!normalizedHeaders.includes(targetCol)) {
        return {
          status: 'warning',
          message: `Target column '${targetCol}' not found. The ${retentionType === 'employee' ? 'Attrition' : 'Churn'} prediction module requires this column.`,
          recommendation: `Add or map a '${targetCol}' column for prediction capabilities.`
        };
      }

      // Check if target column has valid binary values
      const { profiles } = buildColumnProfiles(parsedDataset);
      const targetProfile = Object.values(profiles).find(p => p.name.toLowerCase().replace(/\s+/g, '').replace(/_/g, '') === targetCol);
      if (targetProfile) {
        const uniqueValues = [...new Set(targetProfile.values.map(v => String(v).toLowerCase().trim()))];
        const validBinary = uniqueValues.every(v => ['0', '1', 'yes', 'no', 'true', 'false', 'y', 'n'].includes(v));
        if (!validBinary && uniqueValues.length > 5) {
          return {
            status: 'warning',
            message: `Target column '${targetCol}' has ${uniqueValues.length} unique values. Expected binary values (0/1, Yes/No).`,
            recommendation: 'Ensure the target column contains binary values for classification.'
          };
        }
      }

      return {
        status: 'pass',
        message: `Target column '${targetCol}' is present and appears valid.`,
        recommendation: ''
      };
    }),
    runRule('Business Rule Validation', async () => {
      const retentionType = dataset.retentionType || 'customer';
      const { profiles } = buildColumnProfiles(parsedDataset);
      const issues = [];

      Object.values(profiles).forEach(profile => {
        const colName = profile.name.toLowerCase().replace(/\s+/g, '').replace(/_/g, '');
        const numericValues = profile.values.map(v => Number(v)).filter(v => !isNaN(v));

        if (numericValues.length === 0) return;

        // Age validation
        if (colName === 'age') {
          const negatives = numericValues.filter(v => v < 0);
          const unreasonable = numericValues.filter(v => v > 120);
          if (negatives.length) issues.push(`Age has ${negatives.length} negative value(s)`);
          if (unreasonable.length) issues.push(`Age has ${unreasonable.length} value(s) > 120`);
        }

        // Income/charges validation
        if (['monthlycharges', 'monthlyincome', 'salary'].includes(colName)) {
          const negatives = numericValues.filter(v => v < 0);
          if (negatives.length) issues.push(`${profile.name} has ${negatives.length} negative value(s)`);
        }

        // Tenure/years validation
        if (['tenure', 'yearsatcompany', 'totalworkingyears'].includes(colName)) {
          const negatives = numericValues.filter(v => v < 0);
          if (negatives.length) issues.push(`${profile.name} has ${negatives.length} negative value(s)`);
        }
      });

      if (issues.length > 0) {
        return {
          status: 'warning',
          message: `Business rule issues: ${issues.join('; ')}.`,
          recommendation: 'Review and correct values that violate business logic constraints.'
        };
      }
      return {
        status: 'pass',
        message: 'No business rule violations detected.',
        recommendation: ''
      };
    })
  ]);

  const failed = rules.filter((rule) => rule.status === 'failed');
  const warnings = rules.filter((rule) => rule.status === 'warning');
  const passed = rules.filter((rule) => rule.status === 'pass');
  const overallStatus = failed.length ? 'failed' : warnings.length ? 'warning' : 'pass';
  const validatedFilePath = overallStatus === 'failed' ? null : copyDatasetVersion(dataset.filePath, 'validated');

  const recommendations = [...new Set(
    rules
      .map((rule) => rule.recommendation)
      .filter(Boolean)
  )];

  return {
    status: overallStatus,
    sourceFilePath: dataset.filePath,
    validatedFilePath,
    rules,
    passedRules: passed.map((rule) => `${rule.ruleName}: ${rule.message}`),
    warnings: warnings.map((rule) => `${rule.ruleName}: ${rule.message}`),
    errors: failed.map((rule) => `${rule.ruleName}: ${rule.message}`),
    recommendations,
    summary: {
      totalRules: rules.length,
      passed: passed.length,
      warnings: warnings.length,
      failed: failed.length,
      totalExecutionTimeMs: roundNumber(Date.now() - startedAt, 0)
    }
  };
}

module.exports = { runValidation };
