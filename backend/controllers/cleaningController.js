const fs = require('fs');
const path = require('path');
const Dataset = require('../models/Dataset');
const CleaningReport = require('../models/CleaningReport');
const ValidationReport = require('../models/ValidationReport');
const ActivityLog = require('../models/ActivityLog');
const asyncHandler = require('../utils/asyncHandler');
const { runCleaning } = require('../services/cleaning/cleaningService');
const { runValidation } = require('../services/validation/validationService');

exports.runDatasetCleaning = asyncHandler(async (req, res) => {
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
        return res.status(400).json({ success: false, message: 'Validation failed. Resolve validation errors before cleaning.' });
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

    dataset.status = 'processing';
    dataset.processingHistory.push({
      action: 'cleaning_started',
      details: 'Dataset cleaning started',
      performedBy: req.user.id
    });
    await dataset.save();

    const result = await runCleaning(dataset);

    const report = await CleaningReport.findOneAndUpdate(
      { datasetId: dataset._id },
      {
        datasetId: dataset._id,
        userId: req.user._id,
        sourceFilePath: result.sourceFilePath,
        validatedFilePath: result.validatedFilePath,
        cleanedFilePath: result.cleanedFilePath,
        originalRowCount: result.originalRowCount,
        cleanedRowCount: result.cleanedRowCount,
        operations: result.operations,
        summary: result.summary,
        recommendations: result.recommendations
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    dataset.cleanedFilePath = result.cleanedFilePath;
    dataset.status = 'cleaned';
    dataset.processingHistory.push({
      action: 'cleaning_completed',
      details: `Cleaning completed: ${result.summary.rowsRemoved} rows removed`,
      performedBy: req.user.id
    });
    await dataset.save();

    await ActivityLog.create({
      userId: req.user._id,
      datasetId: dataset._id,
      action: 'cleaning_run',
      details: 'Cleaning completed successfully',
      executionTimeMs: Date.now() - startedAt,
      status: 'success'
    });

    res.status(200).json({ success: true, data: report });
  } catch (error) {
    dataset.status = 'error';
    dataset.processingHistory.push({
      action: 'cleaning_failed',
      details: `Cleaning error: ${error.message}`,
      performedBy: req.user.id
    });
    await dataset.save();

    await ActivityLog.create({
      userId: req.user._id,
      datasetId: dataset._id,
      action: 'cleaning_run',
      details: 'Cleaning failed with error',
      executionTimeMs: Date.now() - startedAt,
      status: 'error',
      error: error.message
    });

    res.status(500).json({ success: false, message: `Cleaning failed: ${error.message}` });
  }
});

exports.getCleaningReport = asyncHandler(async (req, res) => {
  const dataset = await Dataset.findById(req.params.datasetId);

  if (!dataset || !dataset.isActive) {
    return res.status(404).json({ success: false, message: 'Dataset not found' });
  }

  if (dataset.uploadedBy.toString() !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  const report = await CleaningReport.findOne({ datasetId: req.params.datasetId }).sort('-updatedAt');
  if (!report) {
    return res.status(404).json({ success: false, message: 'No cleaning report found. Run cleaning first.' });
  }

  res.status(200).json({ success: true, data: report });
});

exports.downloadCleanedDataset = asyncHandler(async (req, res) => {
  const dataset = await Dataset.findById(req.params.datasetId);

  if (!dataset || !dataset.isActive) {
    return res.status(404).json({ success: false, message: 'Dataset not found' });
  }

  if (dataset.uploadedBy.toString() !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  if (!dataset.cleanedFilePath) {
    return res.status(404).json({ success: false, message: 'No cleaned dataset file found. Run cleaning first.' });
  }

  const resolvedPath = path.resolve(dataset.cleanedFilePath);
  if (!fs.existsSync(resolvedPath)) {
    return res.status(404).json({ success: false, message: 'Cleaned dataset file is missing on the server' });
  }

  res.download(resolvedPath, `${path.parse(dataset.originalFileName || dataset.name).name}-cleaned.csv`);
});
