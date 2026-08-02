const fs = require('fs');
const path = require('path');
const csv = require('csv-parser');
const xlsx = require('xlsx');
const { TextDecoder } = require('util');

const COMMON_MISSING_TOKENS = new Set([
  '', 'na', 'n/a', 'null', 'none', 'undefined', 'nan', 'nil', '-', '--', '?'
]);

const EMAIL_HEADER_REGEX = /(email|e-mail|mail)/i;
const PHONE_HEADER_REGEX = /(phone|mobile|contact.*number|telephone|tel)/i;
const CUSTOMER_ID_HEADER_REGEX = /(customer[_\s-]*id|client[_\s-]*id|user[_\s-]*id|subscriber[_\s-]*id|member[_\s-]*id|account[_\s-]*id|^id$)/i;
const TRANSACTION_HEADER_REGEX = /(transaction[_\s-]*id|order[_\s-]*id|invoice[_\s-]*id|purchase[_\s-]*id|payment[_\s-]*id|receipt[_\s-]*id)/i;
// === Employee Domain Header Patterns ===
const EMPLOYEE_ID_HEADER_REGEX = /(employee[_\s-]*id|emp[_\s-]*id|staff[_\s-]*id|worker[_\s-]*id|personnel[_\s-]*id|empno|employee[_\s-]*no|emp[_\s-]*no|staff[_\s-]*no)/i;
const DEPARTMENT_HEADER_REGEX = /(department|dept|division|business[_\s-]*unit|team)/i;
const JOB_ROLE_HEADER_REGEX = /(job[_\s-]*role|job[_\s-]*title|position|designation|role|title)/i;
const ATTRITION_HEADER_REGEX = /(attrition|left[_\s-]*company|resigned|terminated|turnover)/i;

const BOM_TO_ENCODING = [
  { signature: [0xef, 0xbb, 0xbf], encoding: 'utf8' },
  { signature: [0xff, 0xfe], encoding: 'utf16le' },
  { signature: [0xfe, 0xff], encoding: 'utf16be' }
];

function safeString(value) {
  if (value === null || value === undefined) return '';
  return String(value);
}

function normalizeWhitespace(value) {
  return safeString(value).replace(/\s+/g, ' ').trim();
}

function stripControlCharacters(value) {
  return safeString(value).replace(/[\x00-\x08\x0B-\x0C\x0E-\x1F\x7F-\x9F]/g, '');
}

function isMissingValue(value) {
  if (value === null || value === undefined) return true;
  const normalized = normalizeWhitespace(value).toLowerCase();
  return COMMON_MISSING_TOKENS.has(normalized);
}

function normalizeMissingValue(value) {
  if (isMissingValue(value)) return null;
  return value;
}

function tryDecode(buffer, encoding) {
  if (encoding === 'utf16be') {
    if (buffer.length < 2) return '';
    const swapped = Buffer.alloc(buffer.length - (buffer.length % 2));
    for (let i = 0; i < swapped.length; i += 2) {
      swapped[i] = buffer[i + 1];
      swapped[i + 1] = buffer[i];
    }
    return swapped.toString('utf16le');
  }

  if (encoding === 'utf8') {
    return new TextDecoder('utf-8', { fatal: true }).decode(buffer);
  }

  if (encoding === 'latin1') {
    return buffer.toString('latin1');
  }

  return buffer.toString(encoding);
}

function detectEncoding(filePath) {
  const sample = fs.readFileSync(path.resolve(filePath));

  for (const bom of BOM_TO_ENCODING) {
    const matches = bom.signature.every((byte, index) => sample[index] === byte);
    if (matches) {
      return { encoding: bom.encoding, hasBom: true };
    }
  }

  try {
    new TextDecoder('utf-8', { fatal: true }).decode(sample.slice(0, 65536));
    return { encoding: 'utf8', hasBom: false };
  } catch (error) {
    return { encoding: 'latin1', hasBom: false };
  }
}

function removeBom(line) {
  return safeString(line).replace(/^\uFEFF/, '');
}

function getFirstNonEmptyLine(filePath, encoding) {
  const fileBuffer = fs.readFileSync(path.resolve(filePath));
  const content = tryDecode(fileBuffer, encoding);
  const lines = content.split(/\r?\n/);
  for (const line of lines) {
    if (line.trim() !== '') {
      return removeBom(line);
    }
  }
  return '';
}

function countDelimiterOutsideQuotes(line, delimiter) {
  let count = 0;
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];
    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === delimiter && !inQuotes) {
      count += 1;
    }
  }

  return count;
}

function detectDelimiter(headerLine) {
  const candidates = [',', ';', '\t', '|'];
  let best = ',';
  let bestCount = -1;

  candidates.forEach((candidate) => {
    const count = countDelimiterOutsideQuotes(headerLine, candidate);
    if (count > bestCount) {
      best = candidate;
      bestCount = count;
    }
  });

  return best;
}

function splitDelimitedLine(line, delimiter) {
  const result = [];
  let current = '';
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const char = line[i];

    if (char === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === delimiter && !inQuotes) {
      result.push(current);
      current = '';
    } else {
      current += char;
    }
  }

  result.push(current);
  return result.map((cell) => removeBom(cell));
}

function createHeaderMetadata(rawHeaders) {
  const missingHeaderColumns = [];
  const duplicateColumns = [];
  const normalizedHeaders = [];
  const seen = new Map();

  rawHeaders.forEach((header, index) => {
    const cleaned = stripControlCharacters(header).trim();
    if (!cleaned) {
      missingHeaderColumns.push(index + 1);
    }

    const baseName = cleaned || `unnamed_column_${index + 1}`;
    const normalizedKey = baseName.toLowerCase();
    const seenCount = seen.get(normalizedKey) || 0;

    if (seenCount > 0) {
      duplicateColumns.push(baseName);
    }

    seen.set(normalizedKey, seenCount + 1);
    normalizedHeaders.push(seenCount > 0 ? `${baseName}__${seenCount + 1}` : baseName);
  });

  return {
    rawHeaders,
    headers: normalizedHeaders,
    missingHeaderColumns,
    duplicateColumns: [...new Set(duplicateColumns)]
  };
}

async function loadCsvDataset(filePath) {
  const resolvedPath = path.resolve(filePath);
  const { encoding, hasBom } = detectEncoding(resolvedPath);
  const firstLine = getFirstNonEmptyLine(resolvedPath, encoding);
  const detectedDelimiter = detectDelimiter(firstLine || ',');
  const rawHeaders = firstLine ? splitDelimitedLine(firstLine, detectedDelimiter) : [];
  const headerMetadata = createHeaderMetadata(rawHeaders);
  const rows = [];
  const rawRowLengths = [];
  const sampleRows = [];

  await new Promise((resolve, reject) => {
    fs.createReadStream(resolvedPath)
      .pipe(csv({
        headers: headerMetadata.headers,
        separator: detectedDelimiter,
        skipLines: 1,
        strict: false
      }))
      .on('data', (row) => {
        const normalizedRow = {};
        headerMetadata.headers.forEach((header) => {
          normalizedRow[header] = row[header] === undefined ? '' : row[header];
        });

        rows.push(normalizedRow);
        rawRowLengths.push(Object.keys(row).length);
        if (sampleRows.length < 5) sampleRows.push(normalizedRow);
      })
      .on('end', resolve)
      .on('error', reject);
  });

  return {
    fileType: 'csv',
    filePath: resolvedPath,
    detectedEncoding: encoding,
    hasBom,
    detectedDelimiter,
    sheetName: null,
    headerMetadata,
    rows,
    sampleRows,
    rowCount: rows.length,
    columnCount: headerMetadata.headers.length,
    rawRowLengths
  };
}

async function loadExcelDataset(filePath) {
  const resolvedPath = path.resolve(filePath);
  const workbook = xlsx.readFile(resolvedPath, { cellDates: true });
  const sheetName = workbook.SheetNames[0];
  const worksheet = workbook.Sheets[sheetName];
  const matrix = worksheet ? xlsx.utils.sheet_to_json(worksheet, { header: 1, defval: '' }) : [];
  const rawHeaders = (matrix[0] || []).map((value) => safeString(value));
  const headerMetadata = createHeaderMetadata(rawHeaders);
  const rows = [];
  const sampleRows = [];
  const rawRowLengths = [];

  matrix.slice(1).forEach((rowArray) => {
    const normalizedRow = {};
    headerMetadata.headers.forEach((header, index) => {
      normalizedRow[header] = rowArray[index] === undefined ? '' : rowArray[index];
    });
    rows.push(normalizedRow);
    rawRowLengths.push(rowArray.length);
    if (sampleRows.length < 5) sampleRows.push(normalizedRow);
  });

  return {
    fileType: 'xlsx',
    filePath: resolvedPath,
    detectedEncoding: 'binary',
    hasBom: false,
    detectedDelimiter: null,
    sheetName,
    headerMetadata,
    rows,
    sampleRows,
    rowCount: rows.length,
    columnCount: headerMetadata.headers.length,
    rawRowLengths
  };
}

async function loadDataset(dataset, options = {}) {
  const preferCleaned = options.preferCleaned !== false;
  const preferValidated = options.preferValidated !== false;
  const sourcePath = preferCleaned && dataset.cleanedFilePath
    ? dataset.cleanedFilePath
    : preferValidated && dataset.validatedFilePath
      ? dataset.validatedFilePath
      : dataset.filePath;

  let effectiveFileType = dataset.fileType;
  if (sourcePath && sourcePath !== dataset.filePath) {
    const ext = path.extname(sourcePath).toLowerCase();
    effectiveFileType = ext === '.csv' ? 'csv' : 'xlsx';
  }

  if (!sourcePath || !fs.existsSync(path.resolve(sourcePath))) {
    throw new Error('Dataset file not found on server');
  }

  const parsed = effectiveFileType === 'csv'
    ? await loadCsvDataset(sourcePath)
    : await loadExcelDataset(sourcePath);

  return {
    ...parsed,
    sourcePath,
    sourceType: effectiveFileType,
    datasetId: dataset._id,
    datasetName: dataset.name,
    originalFileName: dataset.originalFileName,
    fileSize: fs.statSync(path.resolve(sourcePath)).size
  };
}

function inferColumnType(values) {
  const nonMissing = values.filter((value) => !isMissingValue(value));
  if (!nonMissing.length) return 'empty';

  let numericCount = 0;
  let booleanCount = 0;
  let dateCount = 0;

  nonMissing.forEach((value) => {
    const normalized = normalizeWhitespace(value);
    const normalizedNumeric = normalized.replace(/,/g, '');
    if (normalizedNumeric !== '' && !Number.isNaN(Number(normalizedNumeric))) numericCount += 1;
    if (['true', 'false', 'yes', 'no', '0', '1', 'y', 'n'].includes(normalized.toLowerCase())) booleanCount += 1;
    if (!Number.isNaN(Date.parse(normalized)) && /[-/:T ]/.test(normalized)) dateCount += 1;
  });

  const total = nonMissing.length;
  if (numericCount / total >= 0.85) return 'numeric';
  if (booleanCount / total >= 0.9) return 'boolean';
  if (dateCount / total >= 0.8) return 'date';
  return 'categorical';
}

function roundNumber(value, decimals = 4) {
  if (value === null || value === undefined || Number.isNaN(value)) return null;
  return Number(Number(value).toFixed(decimals));
}

function calculateMode(values) {
  if (!values.length) return null;
  const counts = new Map();
  let topValue = values[0];
  let topCount = 0;
  values.forEach((value) => {
    const key = safeString(value);
    const current = (counts.get(key) || 0) + 1;
    counts.set(key, current);
    if (current > topCount) {
      topCount = current;
      topValue = value;
    }
  });
  return topValue;
}

function calculateQuartile(sortedValues, percentile) {
  if (!sortedValues.length) return null;
  const index = (sortedValues.length - 1) * percentile;
  const lower = Math.floor(index);
  const upper = Math.ceil(index);
  if (lower === upper) return sortedValues[lower];
  return sortedValues[lower] + ((sortedValues[upper] - sortedValues[lower]) * (index - lower));
}

function calculateNumericStats(values) {
  if (!values.length) {
    return {
      count: 0,
      mean: null,
      median: null,
      mode: null,
      variance: null,
      stdDev: null,
      min: null,
      max: null,
      q1: null,
      q2: null,
      q3: null,
      iqr: null
    };
  }

  const sorted = [...values].sort((a, b) => a - b);
  const count = sorted.length;
  const sum = sorted.reduce((accumulator, value) => accumulator + value, 0);
  const mean = sum / count;
  const variance = sorted.reduce((accumulator, value) => accumulator + ((value - mean) ** 2), 0) / count;
  const stdDev = Math.sqrt(variance);
  const median = calculateQuartile(sorted, 0.5);
  const q1 = calculateQuartile(sorted, 0.25);
  const q3 = calculateQuartile(sorted, 0.75);

  return {
    count,
    mean: roundNumber(mean),
    median: roundNumber(median),
    mode: roundNumber(Number(calculateMode(sorted))),
    variance: roundNumber(variance),
    stdDev: roundNumber(stdDev),
    min: roundNumber(sorted[0]),
    max: roundNumber(sorted[count - 1]),
    q1: roundNumber(q1),
    q2: roundNumber(median),
    q3: roundNumber(q3),
    iqr: roundNumber(q3 - q1)
  };
}

function calculateCategoricalStats(values) {
  const counts = new Map();
  values.forEach((value) => {
    const key = normalizeWhitespace(value);
    counts.set(key, (counts.get(key) || 0) + 1);
  });

  const sorted = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  const total = values.length || 1;
  return {
    uniqueCount: counts.size,
    mostFrequent: sorted[0] ? { value: sorted[0][0], count: sorted[0][1] } : null,
    leastFrequent: sorted.length ? { value: sorted[sorted.length - 1][0], count: sorted[sorted.length - 1][1] } : null,
    distribution: sorted.slice(0, 10).map(([value, count]) => ({
      value,
      count,
      percentage: roundNumber((count / total) * 100, 2)
    }))
  };
}

function buildColumnProfiles(parsedDataset) {
  const profiles = {};
  const rowMissingCounts = [];
  const rowWisePercentages = [];

  parsedDataset.headerMetadata.headers.forEach((header) => {
    const values = parsedDataset.rows.map((row) => row[header]);
    const nonMissingValues = values.filter((value) => !isMissingValue(value));
    const missingCount = values.length - nonMissingValues.length;
    const type = inferColumnType(values);
    const uniqueValues = new Set(nonMissingValues.map((value) => normalizeWhitespace(value)));

    const profile = {
      name: header,
      type,
      missingCount,
      missingPercentage: parsedDataset.rowCount ? roundNumber((missingCount / parsedDataset.rowCount) * 100, 2) : 0,
      uniqueCount: uniqueValues.size,
      values: nonMissingValues,
      numericStats: null,
      categoricalStats: null
    };

    if (type === 'numeric') {
      const numericValues = nonMissingValues
        .map((value) => Number(normalizeWhitespace(value).replace(/,/g, '')))
        .filter((value) => !Number.isNaN(value));
      profile.numericStats = calculateNumericStats(numericValues);
    } else {
      profile.categoricalStats = calculateCategoricalStats(nonMissingValues.map((value) => safeString(value)));
    }

    profiles[header] = profile;
  });

  parsedDataset.rows.forEach((row) => {
    let missingInRow = 0;
    parsedDataset.headerMetadata.headers.forEach((header) => {
      if (isMissingValue(row[header])) missingInRow += 1;
    });
    rowMissingCounts.push(missingInRow);
    rowWisePercentages.push(parsedDataset.columnCount ? roundNumber((missingInRow / parsedDataset.columnCount) * 100, 2) : 0);
  });

  return {
    profiles,
    rowMissingCounts,
    rowWisePercentages
  };
}

function serializeRow(row, headers) {
  return JSON.stringify(headers.map((header) => normalizeWhitespace(row[header])));
}

function detectSemanticColumns(headers) {
  return {
    customerIdColumns: headers.filter((header) => CUSTOMER_ID_HEADER_REGEX.test(header)),
    emailColumns: headers.filter((header) => EMAIL_HEADER_REGEX.test(header)),
    phoneColumns: headers.filter((header) => PHONE_HEADER_REGEX.test(header)),
    transactionColumns: headers.filter((header) => TRANSACTION_HEADER_REGEX.test(header))
  };
}

function detectDuplicates(parsedDataset) {
  const headers = parsedDataset.headerMetadata.headers;
  const duplicateRows = [];
  const seenRows = new Map();

  parsedDataset.rows.forEach((row, index) => {
    const key = serializeRow(row, headers);
    if (seenRows.has(key)) {
      duplicateRows.push({
        rowIndex: index + 2,
        duplicateOf: seenRows.get(key) + 2,
        record: row
      });
    } else {
      seenRows.set(key, index);
    }
  });

  const semanticColumns = detectSemanticColumns(headers);

  const buildDuplicateGroups = (columnNames, validator) => {
    const groups = {};

    columnNames.forEach((column) => {
      const valueMap = new Map();
      parsedDataset.rows.forEach((row, index) => {
        const rawValue = row[column];
        if (isMissingValue(rawValue)) return;
        const normalizedValue = normalizeWhitespace(rawValue).toLowerCase();
        if (!normalizedValue || (validator && !validator(normalizedValue))) return;
        if (!valueMap.has(normalizedValue)) valueMap.set(normalizedValue, []);
        valueMap.get(normalizedValue).push({ rowIndex: index + 2, record: row });
      });

      const duplicates = [...valueMap.entries()]
        .filter(([, entries]) => entries.length > 1)
        .map(([value, entries]) => ({ value, count: entries.length, rows: entries }));

      if (duplicates.length) {
        groups[column] = duplicates;
      }
    });

    return groups;
  };

  return {
    duplicateRows,
    duplicateCustomerIds: buildDuplicateGroups(semanticColumns.customerIdColumns),
    duplicateEmails: buildDuplicateGroups(semanticColumns.emailColumns, (value) => value.includes('@')),
    duplicatePhoneNumbers: buildDuplicateGroups(semanticColumns.phoneColumns),
    duplicateTransactions: buildDuplicateGroups(semanticColumns.transactionColumns),
    semanticColumns
  };
}

function pearsonCorrelation(valuesX, valuesY) {
  if (!valuesX.length || valuesX.length !== valuesY.length) return 0;

  const meanX = valuesX.reduce((sum, value) => sum + value, 0) / valuesX.length;
  const meanY = valuesY.reduce((sum, value) => sum + value, 0) / valuesY.length;

  let numerator = 0;
  let denominatorX = 0;
  let denominatorY = 0;

  for (let index = 0; index < valuesX.length; index += 1) {
    const diffX = valuesX[index] - meanX;
    const diffY = valuesY[index] - meanY;
    numerator += diffX * diffY;
    denominatorX += diffX ** 2;
    denominatorY += diffY ** 2;
  }

  if (!denominatorX || !denominatorY) return 0;
  return roundNumber(numerator / Math.sqrt(denominatorX * denominatorY));
}

function buildCorrelationMatrix(parsedDataset, columnProfiles) {
  const numericColumns = Object.values(columnProfiles)
    .filter((profile) => profile.type === 'numeric')
    .map((profile) => profile.name);

  const matrix = {};
  numericColumns.forEach((columnX) => {
    matrix[columnX] = {};
    numericColumns.forEach((columnY) => {
      if (columnX === columnY) {
        matrix[columnX][columnY] = 1;
        return;
      }

      const xValues = [];
      const yValues = [];
      parsedDataset.rows.forEach((row) => {
        if (isMissingValue(row[columnX]) || isMissingValue(row[columnY])) return;
        const numericX = Number(normalizeWhitespace(row[columnX]).replace(/,/g, ''));
        const numericY = Number(normalizeWhitespace(row[columnY]).replace(/,/g, ''));
        if (Number.isNaN(numericX) || Number.isNaN(numericY)) return;
        xValues.push(numericX);
        yValues.push(numericY);
      });

      matrix[columnX][columnY] = pearsonCorrelation(xValues, yValues);
    });
  });

  return matrix;
}

function gradeFromScore(score) {
  if (score >= 90) return 'Excellent';
  if (score >= 75) return 'Good';
  if (score >= 60) return 'Average';
  if (score >= 40) return 'Poor';
  return 'Critical';
}

function qualityBadgeFromGrade(grade) {
  switch (grade) {
    case 'Excellent':
      return 'Production Ready';
    case 'Good':
      return 'Analysis Ready';
    case 'Average':
      return 'Needs Review';
    case 'Poor':
      return 'Needs Cleaning';
    default:
      return 'Not Ready';
  }
}

function determineRecommendedImputation(profile) {
  if (profile.type === 'numeric') {
    const iqr = profile.numericStats?.iqr ?? 0;
    const stdDev = profile.numericStats?.stdDev ?? 0;
    if (stdDev > 0 && iqr > 0 && stdDev > iqr) return 'median';
    return 'mean';
  }

  if (profile.type === 'date') return 'forward_fill';
  if (profile.type === 'boolean') return 'mode';
  return 'mode';
}

function standardizeDate(value) {
  const input = normalizeWhitespace(value);
  if (!input) return value;
  const parsedDate = new Date(input);
  if (Number.isNaN(parsedDate.getTime())) return value;
  return parsedDate.toISOString().split('T')[0];
}

function normalizeBoolean(value) {
  const normalized = normalizeWhitespace(value).toLowerCase();
  if (['true', 'yes', '1', 'y'].includes(normalized)) return 'true';
  if (['false', 'no', '0', 'n'].includes(normalized)) return 'false';
  return value;
}

function convertValueByType(value, type) {
  if (value === null || value === undefined) return '';
  if (type === 'numeric') {
    const normalized = normalizeWhitespace(value).replace(/,/g, '');
    if (normalized !== '' && !Number.isNaN(Number(normalized))) {
      return String(Number(normalized));
    }
  }
  if (type === 'boolean') {
    return normalizeBoolean(value);
  }
  if (type === 'date') {
    return standardizeDate(value);
  }
  return value;
}

function ensureDirectoryExists(targetPath) {
  const directoryPath = path.dirname(targetPath);
  if (!fs.existsSync(directoryPath)) {
    fs.mkdirSync(directoryPath, { recursive: true });
  }
}

async function writeRowsToCsv(filePath, headers, rows) {
  ensureDirectoryExists(filePath);
  await new Promise((resolve, reject) => {
    const stream = fs.createWriteStream(filePath);

    const escape = (value) => {
      const text = safeString(value);
      if (/[,"\n]/.test(text)) {
        return `"${text.replace(/"/g, '""')}"`;
      }
      return text;
    };

    stream.write(`${headers.map(escape).join(',')}\n`);
    rows.forEach((row) => {
      stream.write(`${headers.map((header) => escape(row[header])).join(',')}\n`);
    });
    stream.end();
    stream.on('finish', resolve);
    stream.on('error', reject);
  });
}

function copyDatasetVersion(sourcePath, suffix) {
  const resolvedSource = path.resolve(sourcePath);
  const extension = path.extname(resolvedSource);
  const baseName = path.basename(resolvedSource, extension);
  const directory = path.dirname(resolvedSource);
  const targetPath = path.join(directory, `${baseName}-${suffix}-${Date.now()}${extension}`);
  ensureDirectoryExists(targetPath);
  fs.copyFileSync(resolvedSource, targetPath);
  return targetPath;
}

module.exports = {
  COMMON_MISSING_TOKENS,
  EMPLOYEE_ID_HEADER_REGEX,
  DEPARTMENT_HEADER_REGEX,
  JOB_ROLE_HEADER_REGEX,
  ATTRITION_HEADER_REGEX,
  EMAIL_HEADER_REGEX,
  PHONE_HEADER_REGEX,
  CUSTOMER_ID_HEADER_REGEX,
  TRANSACTION_HEADER_REGEX,
  buildColumnProfiles,
  buildCorrelationMatrix,
  convertValueByType,
  copyDatasetVersion,
  detectDuplicates,
  determineRecommendedImputation,
  gradeFromScore,
  inferColumnType,
  isMissingValue,
  loadDataset,
  normalizeBoolean,
  normalizeMissingValue,
  normalizeWhitespace,
  qualityBadgeFromGrade,
  roundNumber,
  safeString,
  standardizeDate,
  stripControlCharacters,
  writeRowsToCsv
};
