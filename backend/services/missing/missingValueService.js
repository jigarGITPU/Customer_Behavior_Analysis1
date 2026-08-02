const {
  buildColumnProfiles,
  determineRecommendedImputation,
  loadDataset,
  roundNumber
} = require('../dataProcessing/datasetProcessingService');

async function analyzeMissingValues(dataset) {
  const startedAt = Date.now();
  const parsedDataset = await loadDataset(dataset, { preferCleaned: true, preferValidated: true });
  const { profiles, rowMissingCounts, rowWisePercentages } = buildColumnProfiles(parsedDataset);

  const missingCells = Object.values(profiles).reduce((sum, profile) => sum + profile.missingCount, 0);
  const missingRows = rowMissingCounts.filter((count) => count > 0).length;
  const missingColumns = Object.values(profiles).filter((profile) => profile.missingCount > 0).length;
  const totalCells = parsedDataset.rowCount * parsedDataset.columnCount;

  const columnWise = Object.values(profiles).map((profile) => ({
    column: profile.name,
    missingCount: profile.missingCount,
    totalRows: parsedDataset.rowCount,
    percentage: profile.missingPercentage,
    suggestedImputation: determineRecommendedImputation(profile)
  }));

  const rowWise = rowMissingCounts.map((missingCount, index) => ({
    rowIndex: index + 2,
    missingCount,
    percentage: rowWisePercentages[index]
  }));

  const suggestedImputationMethod = columnWise.reduce((accumulator, column) => {
    accumulator[column.column] = column.suggestedImputation;
    return accumulator;
  }, {});

  const recommendations = [];
  if (missingCells === 0) {
    recommendations.push('No missing values were detected in the active dataset version.');
  } else {
    const highRiskColumns = columnWise.filter((column) => column.percentage >= 30).map((column) => column.column);
    if (highRiskColumns.length) {
      recommendations.push(`Prioritize remediation for heavily incomplete columns: ${highRiskColumns.join(', ')}.`);
    }
    recommendations.push('Apply suggested imputation methods only after validating business impact and downstream model assumptions.');
    recommendations.push('Rows with very high missing percentages may be better removed than imputed.');
  }

  return {
    sourceFilePath: parsedDataset.sourcePath,
    sourceVersion: dataset.cleanedFilePath ? 'cleaned' : dataset.validatedFilePath ? 'validated' : 'original',
    summary: {
      missingCells,
      missingRows,
      missingColumns,
      totalRows: parsedDataset.rowCount,
      totalColumns: parsedDataset.columnCount,
      missingPercentage: totalCells ? roundNumber((missingCells / totalCells) * 100, 2) : 0,
      executionTimeMs: roundNumber(Date.now() - startedAt, 0)
    },
    columnWise,
    rowWise,
    recommendations,
    suggestedImputationMethod
  };
}

module.exports = { analyzeMissingValues };
