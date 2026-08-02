const Dataset = require('../models/Dataset');
const ValidationReport = require('../models/ValidationReport');
const ActivityLog = require('../models/ActivityLog');
const asyncHandler = require('../utils/asyncHandler');
const { runValidation } = require('../services/validation/validationService');

exports.runDatasetValidation = asyncHandler(async (req, res) => {
  const dataset = await Dataset.findById(req.params.datasetId);

  if (!dataset || !dataset.isActive) {
    return res.status(404).json({ success: false, message: 'Dataset not found' });
  }

  if (dataset.uploadedBy.toString() !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  const startedAt = Date.now();

  try {
    dataset.status = 'processing';
    dataset.processingHistory.push({
      action: 'validation_started',
      details: 'Dataset validation started',
      performedBy: req.user.id
    });
    await dataset.save();

    const result = await runValidation(dataset);

    const report = await ValidationReport.findOneAndUpdate(
      { datasetId: dataset._id },
      {
        datasetId: dataset._id,
        userId: req.user._id,
        sourceFilePath: result.sourceFilePath,
        validatedFilePath: result.validatedFilePath,
        status: result.status,
        rules: result.rules,
        passedRules: result.passedRules,
        warnings: result.warnings,
        errors: result.errors,
        recommendations: result.recommendations,
        summary: result.summary
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    dataset.validatedFilePath = result.validatedFilePath || dataset.validatedFilePath;
    dataset.status = result.status === 'failed' ? 'error' : 'validated';
    dataset.processingHistory.push({
      action: 'validation_completed',
      details: `Validation ${result.status}: ${result.summary.passed} passed, ${result.summary.warnings} warnings, ${result.summary.failed} failed`,
      performedBy: req.user.id
    });
    await dataset.save();

    await ActivityLog.create({
      userId: req.user._id,
      datasetId: dataset._id,
      action: 'validation_run',
      details: `Validation completed with status: ${result.status}`,
      executionTimeMs: Date.now() - startedAt,
      status: 'success'
    });

    res.status(200).json({ success: true, data: report });
  } catch (error) {
    dataset.status = 'error';
    dataset.processingHistory.push({
      action: 'validation_failed',
      details: `Validation error: ${error.message}`,
      performedBy: req.user.id
    });
    await dataset.save();

    await ActivityLog.create({
      userId: req.user._id,
      datasetId: dataset._id,
      action: 'validation_run',
      details: 'Validation failed with error',
      executionTimeMs: Date.now() - startedAt,
      status: 'error',
      error: error.message
    });

    res.status(500).json({ success: false, message: `Validation failed: ${error.message}` });
  }
});

exports.getValidationReport = asyncHandler(async (req, res) => {
  const dataset = await Dataset.findById(req.params.datasetId);

  if (!dataset || !dataset.isActive) {
    return res.status(404).json({ success: false, message: 'Dataset not found' });
  }

  if (dataset.uploadedBy.toString() !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  const report = await ValidationReport.findOne({ datasetId: req.params.datasetId }).sort('-updatedAt');
  if (!report) {
    return res.status(404).json({ success: false, message: 'No validation report found. Run validation first.' });
  }

  res.status(200).json({ success: true, data: report });
});
