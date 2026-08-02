const { gradeFromScore, qualityBadgeFromGrade, roundNumber } = require('../dataProcessing/datasetProcessingService');

function clampScore(value) {
  if (Number.isNaN(value)) return 0;
  return Math.max(0, Math.min(100, value));
}

function buildRecommendations(scores, validationReport, missingValueReport, duplicateReport) {
  const recommendations = [];
  const improvementSuggestions = [];

  if (scores.completeness < 85) {
    recommendations.push({
      priority: 'high',
      area: 'Completeness',
      description: 'Missing data volume is too high for reliable retention analysis. Address incomplete rows and columns first.'
    });
    improvementSuggestions.push('Impute or remove high-missing columns before using the dataset for churn modeling.');
  }

  if (scores.consistency < 85) {
    recommendations.push({
      priority: 'medium',
      area: 'Consistency',
      description: 'Data formatting is inconsistent across one or more columns. Standardize datatypes and formatting.'
    });
    improvementSuggestions.push('Standardize mixed-format columns and rerun validation plus cleaning.');
  }

  if (scores.validity < 85) {
    recommendations.push({
      priority: 'high',
      area: 'Validity',
      description: 'Validation warnings or failures remain unresolved. Fix structural issues before advanced analysis.'
    });
    improvementSuggestions.push('Review the validation report and resolve remaining structural errors or warnings.');
  }

  if (scores.uniqueness < 90) {
    recommendations.push({
      priority: 'medium',
      area: 'Uniqueness',
      description: 'Duplicate records can distort retention metrics and cohort calculations.'
    });
    improvementSuggestions.push('Resolve duplicate customers and transactions before generating retention KPIs.');
  }

  if (scores.accuracy < 85) {
    recommendations.push({
      priority: 'medium',
      area: 'Accuracy',
      description: 'The dataset may contain unreliable outliers or incomplete business keys that reduce analytical trustworthiness.'
    });
    improvementSuggestions.push('Review suspicious outliers, incomplete identifiers, and low-signal columns.');
  }

  if (!recommendations.length) {
    recommendations.push({
      priority: 'low',
      area: 'Overall Quality',
      description: 'The dataset is in good condition for downstream analysis.'
    });
    improvementSuggestions.push('Continue monitoring data quality as new dataset versions are uploaded.');
  }

  if (validationReport?.errors?.length) {
    improvementSuggestions.push('Clear validation failures before promoting the dataset to production analytics workflows.');
  }
  if (missingValueReport?.summary?.missingColumns > 0) {
    improvementSuggestions.push('Assess whether columns with missing data should be imputed, excluded, or recollected.');
  }
  if (duplicateReport?.summary?.duplicateRows > 0) {
    improvementSuggestions.push('Use duplicate inspection results to consolidate customer records and remove repeated transactions.');
  }

  return { recommendations, improvementSuggestions: [...new Set(improvementSuggestions)] };
}

function analyzeReadiness(dataset, validationReport, statisticsReport, missingValueReport, duplicateReport) {
  const validationSummary = validationReport?.summary || { totalRules: 0, passed: 0, warnings: 0, failed: 0 };
  const completeness = clampScore(100 - (missingValueReport?.summary?.missingPercentage || 0));
  const consistencyPenalty = validationReport?.warnings?.length ? Math.min(25, validationReport.warnings.length * 5) : 0;
  const consistency = clampScore(100 - consistencyPenalty);
  const validity = validationSummary.totalRules
    ? clampScore(((validationSummary.passed + (validationSummary.warnings * 0.5)) / validationSummary.totalRules) * 100)
    : 0;
  const uniqueness = clampScore(100 - (duplicateReport?.summary?.duplicatePercentage || 0));

  const totalRows = statisticsReport?.overview?.rows || 0;
  const identifierSignal = duplicateReport?.semanticColumns
    ? [
        ...(duplicateReport.semanticColumns.customerIdColumns || []),
        ...(duplicateReport.semanticColumns.emailColumns || []),
        ...(duplicateReport.semanticColumns.phoneColumns || [])
      ].length
    : 0;
  const rowHealth = totalRows && missingValueReport
    ? 100 - ((missingValueReport.summary.missingRows / totalRows) * 100)
    : 70;
  const identifierBoost = identifierSignal ? 10 : 0;
  const accuracy = clampScore((rowHealth * 0.7) + 20 + identifierBoost);

  const scores = {
    completeness: roundNumber(completeness, 2),
    consistency: roundNumber(consistency, 2),
    validity: roundNumber(validity, 2),
    accuracy: roundNumber(accuracy, 2),
    uniqueness: roundNumber(uniqueness, 2)
  };

  const overallScore = roundNumber(
    (scores.completeness * 0.25) +
    (scores.consistency * 0.20) +
    (scores.validity * 0.20) +
    (scores.accuracy * 0.15) +
    (scores.uniqueness * 0.20),
    2
  );

  const grade = gradeFromScore(overallScore);
  const qualityBadge = qualityBadgeFromGrade(grade);
  const { recommendations, improvementSuggestions } = buildRecommendations(scores, validationReport, missingValueReport, duplicateReport);

  return {
    datasetId: dataset._id,
    userId: dataset.uploadedBy,
    scores,
    overallScore,
    grade,
    recommendations,
    improvementSuggestions,
    qualityBadge
  };
}

module.exports = { analyzeReadiness };
