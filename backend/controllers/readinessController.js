const Dataset = require('../models/Dataset');
const ReadinessReport = require('../models/ReadinessReport');
const ValidationReport = require('../models/ValidationReport');
const DatasetStatistic = require('../models/DatasetStatistic');
const MissingValueReport = require('../models/MissingValueReport');
const DuplicateReport = require('../models/DuplicateReport');
const CleaningReport = require('../models/CleaningReport');
const ActivityLog = require('../models/ActivityLog');
const asyncHandler = require('../utils/asyncHandler');
const { analyzeReadiness } = require('../services/readiness/readinessService');
const { runValidation } = require('../services/validation/validationService');
const { runCleaning } = require('../services/cleaning/cleaningService');
const { analyzeMissingValues } = require('../services/missing/missingValueService');
const { analyzeDuplicates } = require('../services/duplicate/duplicateDetectionService');
const { generateStatistics } = require('../services/statistics/statisticsService');

exports.runDatasetReadiness = asyncHandler(async (req, res) => {
  const dataset = await Dataset.findById(req.params.datasetId);

  if (!dataset || !dataset.isActive) {
    return res.status(404).json({ success: false, message: 'Dataset not found' });
  }

  if (dataset.uploadedBy.toString() !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  const startedAt = Date.now();

  try {
    if (!dataset.validatedFilePath) {
      const validationResult = await runValidation(dataset);
      if (validationResult.status === 'failed') {
        return res.status(400).json({ success: false, message: 'Validation failed. Resolve validation errors before readiness analysis.' });
      }
      dataset.validatedFilePath = validationResult.validatedFilePath;
      await ValidationReport.findOneAndUpdate(
        { datasetId: dataset._id },
        {
          datasetId: dataset._id,
          userId: req.user._id,
          sourceFilePath: validationResult.sourceFilePath,
          validatedFilePath: validationResult.validatedFilePath,
          status: validationResult.status,
          rules: validationResult.rules,
          passedRules: validationResult.passedRules,
          warnings: validationResult.warnings,
          errors: validationResult.errors,
          recommendations: validationResult.recommendations,
          summary: validationResult.summary
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    }

    if (!dataset.cleanedFilePath) {
      const cleaningResult = await runCleaning(dataset);
      dataset.cleanedFilePath = cleaningResult.cleanedFilePath;
      await CleaningReport.findOneAndUpdate(
        { datasetId: dataset._id },
        {
          datasetId: dataset._id,
          userId: req.user._id,
          sourceFilePath: cleaningResult.sourceFilePath,
          validatedFilePath: cleaningResult.validatedFilePath,
          cleanedFilePath: cleaningResult.cleanedFilePath,
          originalRowCount: cleaningResult.originalRowCount,
          cleanedRowCount: cleaningResult.cleanedRowCount,
          operations: cleaningResult.operations,
          summary: cleaningResult.summary,
          recommendations: cleaningResult.recommendations
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    }

    let validationReport = await ValidationReport.findOne({ datasetId: dataset._id }).sort('-updatedAt');
    let missingValueReport = await MissingValueReport.findOne({ datasetId: dataset._id }).sort('-updatedAt');
    let duplicateReport = await DuplicateReport.findOne({ datasetId: dataset._id }).sort('-updatedAt');
    let statisticsReport = await DatasetStatistic.findOne({ datasetId: dataset._id }).sort('-updatedAt');

    if (!validationReport) {
      const validationResult = await runValidation(dataset);
      validationReport = await ValidationReport.findOneAndUpdate(
        { datasetId: dataset._id },
        {
          datasetId: dataset._id,
          userId: req.user._id,
          sourceFilePath: validationResult.sourceFilePath,
          validatedFilePath: validationResult.validatedFilePath,
          status: validationResult.status,
          rules: validationResult.rules,
          passedRules: validationResult.passedRules,
          warnings: validationResult.warnings,
          errors: validationResult.errors,
          recommendations: validationResult.recommendations,
          summary: validationResult.summary
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    }

    if (!missingValueReport) {
      const missingResult = await analyzeMissingValues(dataset);
      missingValueReport = await MissingValueReport.findOneAndUpdate(
        { datasetId: dataset._id },
        {
          datasetId: dataset._id,
          userId: req.user._id,
          sourceFilePath: missingResult.sourceFilePath,
          sourceVersion: missingResult.sourceVersion,
          summary: missingResult.summary,
          columnWise: missingResult.columnWise,
          rowWise: missingResult.rowWise,
          recommendations: missingResult.recommendations,
          suggestedImputationMethod: missingResult.suggestedImputationMethod
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    }

    if (!duplicateReport) {
      const duplicateResult = await analyzeDuplicates(dataset);
      duplicateReport = await DuplicateReport.findOneAndUpdate(
        { datasetId: dataset._id },
        {
          datasetId: dataset._id,
          userId: req.user._id,
          sourceFilePath: duplicateResult.sourceFilePath,
          sourceVersion: duplicateResult.sourceVersion,
          summary: duplicateResult.summary,
          duplicateRows: duplicateResult.duplicateRows,
          duplicateCustomerIds: duplicateResult.duplicateCustomerIds,
          duplicateEmails: duplicateResult.duplicateEmails,
          duplicatePhoneNumbers: duplicateResult.duplicatePhoneNumbers,
          duplicateTransactions: duplicateResult.duplicateTransactions,
          recommendations: duplicateResult.recommendations,
          semanticColumns: duplicateResult.semanticColumns
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    }

    if (!statisticsReport) {
      const statisticsResult = await generateStatistics(dataset);
      statisticsReport = await DatasetStatistic.findOneAndUpdate(
        { datasetId: dataset._id },
        {
          datasetId: dataset._id,
          userId: req.user._id,
          sourceFilePath: statisticsResult.sourceFilePath,
          sourceVersion: statisticsResult.sourceVersion,
          overview: statisticsResult.overview,
          numericStats: statisticsResult.numericStats,
          categoricalStats: statisticsResult.categoricalStats,
          columnProfiles: statisticsResult.columnProfiles,
          correlationMatrix: statisticsResult.correlationMatrix,
          distributions: statisticsResult.distributions
        },
        { upsert: true, new: true, setDefaultsOnInsert: true }
      );
    }

    dataset.status = 'processing';
    dataset.processingHistory.push({
      action: 'readiness_started',
      details: 'Readiness analysis started',
      performedBy: req.user.id
    });
    await dataset.save();

    const result = analyzeReadiness(dataset, validationReport, statisticsReport, missingValueReport, duplicateReport);

    const report = await ReadinessReport.findOneAndUpdate(
      { datasetId: dataset._id },
      {
        datasetId: dataset._id,
        userId: req.user._id,
        scores: result.scores,
        overallScore: result.overallScore,
        grade: result.grade,
        recommendations: result.recommendations,
        improvementSuggestions: result.improvementSuggestions,
        qualityBadge: result.qualityBadge
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    dataset.status = ['Excellent', 'Good'].includes(result.grade) ? 'ready' : 'needs_improvement';
    dataset.processingHistory.push({
      action: 'readiness_completed',
      details: `Readiness analysis completed. Grade: ${result.grade}, Score: ${result.overallScore}`,
      performedBy: req.user.id
    });
    await dataset.save();

    await ActivityLog.create({
      userId: req.user._id,
      datasetId: dataset._id,
      action: 'readiness_run',
      details: `Readiness analysis completed. Grade: ${result.grade}`,
      executionTimeMs: Date.now() - startedAt,
      status: 'success'
    });

    res.status(200).json({ success: true, data: report });
  } catch (error) {
    dataset.status = 'error';
    dataset.processingHistory.push({
      action: 'readiness_failed',
      details: `Readiness error: ${error.message}`,
      performedBy: req.user.id
    });
    await dataset.save();

    await ActivityLog.create({
      userId: req.user._id,
      datasetId: dataset._id,
      action: 'readiness_run',
      details: 'Readiness analysis failed with error',
      executionTimeMs: Date.now() - startedAt,
      status: 'error',
      error: error.message
    });

    res.status(500).json({ success: false, message: `Readiness analysis failed: ${error.message}` });
  }
});

exports.getReadinessReport = asyncHandler(async (req, res) => {
  const dataset = await Dataset.findById(req.params.datasetId);

  if (!dataset || !dataset.isActive) {
    return res.status(404).json({ success: false, message: 'Dataset not found' });
  }

  if (dataset.uploadedBy.toString() !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  const report = await ReadinessReport.findOne({ datasetId: req.params.datasetId }).sort('-updatedAt');
  if (!report) {
    return res.status(404).json({ success: false, message: 'No readiness report found. Run readiness analysis first.' });
  }

  res.status(200).json({ success: true, data: report });
});
