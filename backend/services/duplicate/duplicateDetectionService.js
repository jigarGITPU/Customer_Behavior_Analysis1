const {
  detectDuplicates,
  loadDataset,
  roundNumber,
  EMPLOYEE_ID_HEADER_REGEX,
  EMAIL_HEADER_REGEX
} = require('../dataProcessing/datasetProcessingService');

function countGroupEntries(groupMap) {
  return Object.values(groupMap || {}).reduce((sum, entries) => sum + entries.reduce((entrySum, entry) => entrySum + entry.count, 0), 0);
}

function buildEmployeeDuplicateGroups(parsedDataset) {
  const employeeIdColumns = [];
  const employeeEmailColumns = [];

  parsedDataset.headerMetadata.headers.forEach(header => {
    if (EMPLOYEE_ID_HEADER_REGEX.test(header)) employeeIdColumns.push(header);
    // Employee emails - look for columns that contain 'email' and are in employee-context datasets
    if (EMAIL_HEADER_REGEX.test(header)) employeeEmailColumns.push(header);
  });

  const duplicateEmployeeIds = {};
  const duplicateEmployeeEmails = {};

  employeeIdColumns.forEach(col => {
    const valueMap = {};
    parsedDataset.rows.forEach((row, index) => {
      const val = row[col]?.toString().trim().toLowerCase();
      if (!val || val === '') return;
      if (!valueMap[val]) valueMap[val] = [];
      valueMap[val].push({ rowIndex: index, record: row });
    });

    Object.entries(valueMap).forEach(([value, rows]) => {
      if (rows.length > 1) {
        if (!duplicateEmployeeIds[col]) duplicateEmployeeIds[col] = [];
        duplicateEmployeeIds[col].push({ value, count: rows.length, rows });
      }
    });
  });

  employeeEmailColumns.forEach(col => {
    const valueMap = {};
    parsedDataset.rows.forEach((row, index) => {
      const val = row[col]?.toString().trim().toLowerCase();
      if (!val || val === '' || !val.includes('@')) return;
      if (!valueMap[val]) valueMap[val] = [];
      valueMap[val].push({ rowIndex: index, record: row });
    });

    Object.entries(valueMap).forEach(([value, rows]) => {
      if (rows.length > 1) {
        if (!duplicateEmployeeEmails[col]) duplicateEmployeeEmails[col] = [];
        duplicateEmployeeEmails[col].push({ value, count: rows.length, rows });
      }
    });
  });

  return {
    duplicateEmployeeIds,
    duplicateEmployeeEmails,
    employeeIdColumns,
    employeeEmailColumns
  };
}

async function analyzeDuplicates(dataset) {
  const startedAt = Date.now();
  const parsedDataset = await loadDataset(dataset, { preferCleaned: true, preferValidated: true });
  const duplicateResult = detectDuplicates(parsedDataset);

  const duplicateRows = duplicateResult.duplicateRows;
  const duplicateCustomerIds = Object.fromEntries(Object.entries(duplicateResult.duplicateCustomerIds || {}));
  const duplicateEmails = Object.fromEntries(Object.entries(duplicateResult.duplicateEmails || {}));
  const duplicatePhoneNumbers = Object.fromEntries(Object.entries(duplicateResult.duplicatePhoneNumbers || {}));
  const duplicateTransactions = Object.fromEntries(Object.entries(duplicateResult.duplicateTransactions || {}));

  // Employee-specific duplicate detection
  const retentionType = dataset.retentionType || 'customer';
  let duplicateEmployeeIds = {};
  let duplicateEmployeeEmails = {};
  let employeeIdColumns = [];

  if (retentionType === 'employee') {
    const employeeDuplicates = buildEmployeeDuplicateGroups(parsedDataset);
    duplicateEmployeeIds = employeeDuplicates.duplicateEmployeeIds;
    duplicateEmployeeEmails = employeeDuplicates.duplicateEmployeeEmails;
    employeeIdColumns = employeeDuplicates.employeeIdColumns;
  }

  const summary = {
    duplicateRows: duplicateRows.length,
    duplicateCustomerIds: countGroupEntries(duplicateCustomerIds),
    duplicateEmails: countGroupEntries(duplicateEmails),
    duplicatePhoneNumbers: countGroupEntries(duplicatePhoneNumbers),
    duplicateTransactions: countGroupEntries(duplicateTransactions),
    duplicateEmployeeIds: countGroupEntries(duplicateEmployeeIds),
    duplicateEmployeeEmails: countGroupEntries(duplicateEmployeeEmails),
    duplicatePercentage: parsedDataset.rowCount ? roundNumber((duplicateRows.length / parsedDataset.rowCount) * 100, 2) : 0,
    executionTimeMs: roundNumber(Date.now() - startedAt, 0)
  };

  const recommendations = [];
  const hasAnyDuplicates = duplicateRows.length || summary.duplicateCustomerIds || summary.duplicateEmails ||
    summary.duplicatePhoneNumbers || summary.duplicateTransactions ||
    summary.duplicateEmployeeIds || summary.duplicateEmployeeEmails;

  if (!hasAnyDuplicates) {
    recommendations.push('No duplicate records were detected in the active dataset version.');
  } else {
    recommendations.push('Review duplicate entities before training models or generating retention insights.');
    if (retentionType === 'employee') {
      if (summary.duplicateEmployeeIds) {
        recommendations.push('Resolve duplicate employee IDs to prevent inflated headcount and inaccurate attrition rates.');
      }
      if (summary.duplicateEmployeeEmails) {
        recommendations.push('Investigate duplicate employee email addresses which may indicate data entry errors.');
      }
    }
    if (summary.duplicateCustomerIds || summary.duplicateEmails || summary.duplicatePhoneNumbers) {
      recommendations.push('Resolve duplicate customer identity fields to prevent inflated retention counts.');
    }
    if (summary.duplicateTransactions) {
      recommendations.push('Investigate duplicate transaction identifiers to avoid double-counting purchases.');
    }
  }

  return {
    sourceFilePath: parsedDataset.sourcePath,
    sourceVersion: dataset.cleanedFilePath ? 'cleaned' : dataset.validatedFilePath ? 'validated' : 'original',
    summary,
    duplicateRows,
    duplicateCustomerIds,
    duplicateEmails,
    duplicatePhoneNumbers,
    duplicateTransactions,
    duplicateEmployeeIds,
    duplicateEmployeeEmails,
    recommendations,
    semanticColumns: {
      ...duplicateResult.semanticColumns,
      employeeIdColumns
    }
  };
}

module.exports = { analyzeDuplicates };
