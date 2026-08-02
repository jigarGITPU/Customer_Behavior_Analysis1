const path = require('path');
const {
  buildColumnProfiles,
  convertValueByType,
  loadDataset,
  normalizeMissingValue,
  normalizeWhitespace,
  roundNumber,
  safeString,
  stripControlCharacters,
  writeRowsToCsv
} = require('../dataProcessing/datasetProcessingService');

async function runCleaning(dataset) {
  const startedAt = Date.now();
  const parsedDataset = await loadDataset(dataset, { preferCleaned: false, preferValidated: true });
  const { profiles } = buildColumnProfiles(parsedDataset);
  const operations = [];
  const recordOperation = (name, rowsAffected, columnsAffected, details) => {
    operations.push({ name, rowsAffected, columnsAffected, details });
  };

  let workingRows = parsedDataset.rows.map((row) => ({ ...row }));
  const headers = parsedDataset.headerMetadata.headers;

  let trimmedCells = 0;
  workingRows = workingRows.map((row) => {
    const nextRow = { ...row };
    headers.forEach((header) => {
      if (typeof nextRow[header] === 'string') {
        const trimmed = nextRow[header].trim();
        if (trimmed !== nextRow[header]) trimmedCells += 1;
        nextRow[header] = trimmed;
      }
    });
    return nextRow;
  });
  recordOperation('Trim Whitespaces', trimmedCells, headers.length, 'Removed leading and trailing whitespace from string fields.');

  const beforeEmptyRows = workingRows.length;
  workingRows = workingRows.filter((row) => headers.some((header) => normalizeWhitespace(row[header]) !== ''));
  recordOperation('Remove Empty Rows', beforeEmptyRows - workingRows.length, headers.length, 'Removed rows where every column was empty after trimming.');

  const seenRows = new Set();
  const beforeDuplicateRows = workingRows.length;
  workingRows = workingRows.filter((row) => {
    const key = JSON.stringify(headers.map((header) => normalizeWhitespace(row[header]).toLowerCase()));
    if (seenRows.has(key)) return false;
    seenRows.add(key);
    return true;
  });
  recordOperation('Remove Duplicate Rows', beforeDuplicateRows - workingRows.length, headers.length, 'Removed exact duplicate rows based on all columns.');

  let normalizedTextCells = 0;
  workingRows = workingRows.map((row) => {
    const nextRow = { ...row };
    headers.forEach((header) => {
      const value = nextRow[header];
      if (typeof value === 'string') {
        const normalized = normalizeWhitespace(value).normalize('NFC');
        if (normalized !== value) normalizedTextCells += 1;
        nextRow[header] = normalized;
      }
    });
    return nextRow;
  });
  recordOperation('Normalize Text', normalizedTextCells, headers.length, 'Collapsed repeated spaces and normalized Unicode text.');

  let standardizedDateCells = 0;
  let convertedTypeCells = 0;
  let invalidCharacterCells = 0;
  let normalizedMissingCells = 0;

  workingRows = workingRows.map((row) => {
    const nextRow = { ...row };
    headers.forEach((header) => {
      const profileType = profiles[header]?.type || 'categorical';
      const originalValue = nextRow[header];
      const withoutInvalidCharacters = stripControlCharacters(originalValue);
      if (safeString(withoutInvalidCharacters) !== safeString(originalValue)) invalidCharacterCells += 1;
      nextRow[header] = withoutInvalidCharacters;

      const missingNormalizedValue = normalizeMissingValue(nextRow[header]);
      if (missingNormalizedValue === null && normalizeWhitespace(originalValue) !== '') normalizedMissingCells += 1;
      nextRow[header] = missingNormalizedValue === null ? '' : missingNormalizedValue;

      const convertedValue = convertValueByType(nextRow[header], profileType);
      if (safeString(convertedValue) !== safeString(nextRow[header])) {
        convertedTypeCells += 1;
        if (profileType === 'date') standardizedDateCells += 1;
      }
      nextRow[header] = convertedValue;
    });
    return nextRow;
  });

  recordOperation('Standardize Dates', standardizedDateCells, headers.length, 'Converted detected date values to YYYY-MM-DD format.');
  recordOperation('Convert Data Types', convertedTypeCells, headers.length, 'Standardized numeric, boolean, and date values where possible.');
  recordOperation('Remove Invalid Characters', invalidCharacterCells, headers.length, 'Removed non-printable control characters from cell values.');
  recordOperation('Normalize Missing Values', normalizedMissingCells, headers.length, 'Normalized NA/null-like markers into blank cells.');

  const sourcePath = parsedDataset.sourcePath;
  const directory = path.dirname(sourcePath);
  const sourceBaseName = path.basename(sourcePath, path.extname(sourcePath));
  const cleanedFilePath = path.join(directory, `${sourceBaseName}-cleaned-${Date.now()}.csv`);
  await writeRowsToCsv(cleanedFilePath, headers, workingRows);

  const recommendations = [];
  if ((beforeEmptyRows - workingRows.length) > 0) recommendations.push('Review empty-row removals to confirm no meaningful records were discarded.');
  if ((beforeDuplicateRows - workingRows.length) > 0) recommendations.push('Verify duplicate-row removals using the duplicate inspection page.');
  recommendations.push('Use the cleaned dataset for downstream missing value, duplicate, readiness, and statistics analysis.');

  return {
    sourceFilePath: dataset.filePath,
    validatedFilePath: dataset.validatedFilePath || null,
    cleanedFilePath,
    originalRowCount: parsedDataset.rowCount,
    cleanedRowCount: workingRows.length,
    operations,
    summary: {
      rowsRemoved: parsedDataset.rowCount - workingRows.length,
      columnsModified: headers.length,
      totalOperations: operations.length,
      executionTimeMs: roundNumber(Date.now() - startedAt, 0)
    },
    recommendations
  };
}

module.exports = { runCleaning };
