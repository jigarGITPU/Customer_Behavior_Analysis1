const Dataset = require('../models/Dataset');
const DatasetStatistic = require('../models/DatasetStatistic');
const ValidationReport = require('../models/ValidationReport');
const CleaningReport = require('../models/CleaningReport');
const ActivityLog = require('../models/ActivityLog');
const asyncHandler = require('../utils/asyncHandler');
const { generateStatistics } = require('../services/statistics/statisticsService');
const { runValidation } = require('../services/validation/validationService');
const { runCleaning } = require('../services/cleaning/cleaningService');

exports.runDatasetStatistics = asyncHandler(async (req, res) => {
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
        return res.status(400).json({ success: false, message: 'Validation failed. Resolve validation errors before generating statistics.' });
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

    dataset.status = 'processing';
    dataset.processingHistory.push({
      action: 'statistics_started',
      details: 'Dataset statistics generation started',
      performedBy: req.user.id
    });
    await dataset.save();

    const result = await generateStatistics(dataset);

    const report = await DatasetStatistic.findOneAndUpdate(
      { datasetId: dataset._id },
      {
        datasetId: dataset._id,
        userId: req.user._id,
        sourceFilePath: result.sourceFilePath,
        sourceVersion: result.sourceVersion,
        overview: result.overview,
        numericStats: result.numericStats,
        categoricalStats: result.categoricalStats,
        columnProfiles: result.columnProfiles,
        correlationMatrix: result.correlationMatrix,
        distributions: result.distributions
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    dataset.status = 'analyzed';
    dataset.processingHistory.push({
      action: 'statistics_completed',
      details: 'Statistics generated successfully',
      performedBy: req.user.id
    });
    await dataset.save();

    await ActivityLog.create({
      userId: req.user._id,
      datasetId: dataset._id,
      action: 'statistics_run',
      details: 'Statistics generated successfully',
      executionTimeMs: Date.now() - startedAt,
      status: 'success'
    });

    res.status(200).json({ success: true, data: report });
  } catch (error) {
    dataset.status = 'error';
    dataset.processingHistory.push({
      action: 'statistics_failed',
      details: `Statistics error: ${error.message}`,
      performedBy: req.user.id
    });
    await dataset.save();

    await ActivityLog.create({
      userId: req.user._id,
      datasetId: dataset._id,
      action: 'statistics_run',
      details: 'Statistics generation failed with error',
      executionTimeMs: Date.now() - startedAt,
      status: 'error',
      error: error.message
    });

    res.status(500).json({ success: false, message: `Statistics generation failed: ${error.message}` });
  }
});

exports.getStatisticsReport = asyncHandler(async (req, res) => {
  const dataset = await Dataset.findById(req.params.datasetId);

  if (!dataset || !dataset.isActive) {
    return res.status(404).json({ success: false, message: 'Dataset not found' });
  }

  if (dataset.uploadedBy.toString() !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  const report = await DatasetStatistic.findOne({ datasetId: req.params.datasetId }).sort('-updatedAt');
  if (!report) {
    return res.status(404).json({ success: false, message: 'No statistics report found. Run statistics first.' });
  }

  res.status(200).json({ success: true, data: report });
});
