const {
  buildColumnProfiles,
  buildCorrelationMatrix,
  detectDuplicates,
  loadDataset,
  roundNumber
} = require('../dataProcessing/datasetProcessingService');

async function generateStatistics(dataset) {
  const startedAt = Date.now();
  const parsedDataset = await loadDataset(dataset, { preferCleaned: true, preferValidated: true });
  const { profiles } = buildColumnProfiles(parsedDataset);
  const duplicateResult = detectDuplicates(parsedDataset);

  const profileValues = Object.values(profiles);
  const numericColumns = profileValues.filter((profile) => profile.type === 'numeric');
  const categoricalColumns = profileValues.filter((profile) => profile.type === 'categorical' || profile.type === 'empty');
  const dateColumns = profileValues.filter((profile) => profile.type === 'date');
  const booleanColumns = profileValues.filter((profile) => profile.type === 'boolean');

  const totalMissingValues = profileValues.reduce((sum, profile) => sum + profile.missingCount, 0);
  const totalUniqueValues = profileValues.reduce((sum, profile) => sum + profile.uniqueCount, 0);

  const numericStats = numericColumns.reduce((accumulator, profile) => {
    accumulator[profile.name] = profile.numericStats;
    return accumulator;
  }, {});

  const categoricalStats = profileValues
    .filter((profile) => profile.type !== 'numeric')
    .reduce((accumulator, profile) => {
      accumulator[profile.name] = profile.categoricalStats || {
        uniqueCount: profile.uniqueCount,
        mostFrequent: null,
        leastFrequent: null,
        distribution: []
      };
      return accumulator;
    }, {});

  const columnProfiles = profileValues.reduce((accumulator, profile) => {
    accumulator[profile.name] = {
      type: profile.type,
      missingCount: profile.missingCount,
      missingPercentage: profile.missingPercentage,
      uniqueCount: profile.uniqueCount,
      numericStats: profile.numericStats,
      categoricalStats: profile.categoricalStats
    };
    return accumulator;
  }, {});

  return {
    sourceFilePath: parsedDataset.sourcePath,
    sourceVersion: dataset.cleanedFilePath ? 'cleaned' : dataset.validatedFilePath ? 'validated' : 'original',
    overview: {
      rows: parsedDataset.rowCount,
      columns: parsedDataset.columnCount,
      fileSize: parsedDataset.fileSize,
      totalMissingValues,
      duplicateRows: duplicateResult.duplicateRows.length,
      totalUniqueValues,
      numericColumns: numericColumns.length,
      categoricalColumns: categoricalColumns.length,
      dateColumns: dateColumns.length,
      booleanColumns: booleanColumns.length,
      executionTimeMs: roundNumber(Date.now() - startedAt, 0)
    },
    numericStats,
    categoricalStats,
    columnProfiles,
    correlationMatrix: buildCorrelationMatrix(parsedDataset, profiles),
    distributions: Object.entries(categoricalStats).reduce((accumulator, [column, stats]) => {
      accumulator[column] = stats.distribution || [];
      return accumulator;
    }, {})
  };
}

module.exports = { generateStatistics };
