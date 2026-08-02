const Dataset = require('../models/Dataset');
const DuplicateReport = require('../models/DuplicateReport');
const CleaningReport = require('../models/CleaningReport');
const ValidationReport = require('../models/ValidationReport');
const ActivityLog = require('../models/ActivityLog');
const asyncHandler = require('../utils/asyncHandler');
const { analyzeDuplicates } = require('../services/duplicate/duplicateDetectionService');
const { runValidation } = require('../services/validation/validationService');
const { runCleaning } = require('../services/cleaning/cleaningService');

exports.runDuplicateDetection = asyncHandler(async (req, res) => {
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
        return res.status(400).json({ success: false, message: 'Validation failed. Resolve validation errors before duplicate detection.' });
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
    await dataset.save();

    const result = await analyzeDuplicates(dataset);
    const report = await DuplicateReport.findOneAndUpdate(
      { datasetId: dataset._id },
      {
        datasetId: dataset._id,
        userId: req.user._id,
        sourceFilePath: result.sourceFilePath,
        sourceVersion: result.sourceVersion,
        summary: result.summary,
        duplicateRows: result.duplicateRows,
        duplicateCustomerIds: result.duplicateCustomerIds,
        duplicateEmails: result.duplicateEmails,
        duplicatePhoneNumbers: result.duplicatePhoneNumbers,
        duplicateTransactions: result.duplicateTransactions,
        recommendations: result.recommendations,
        semanticColumns: result.semanticColumns
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    dataset.status = 'analyzed';
    dataset.processingHistory.push({
      action: 'duplicate_detection_completed',
      details: `Duplicate detection completed. Duplicate rows: ${result.summary.duplicateRows}`,
      performedBy: req.user.id
    });
    await dataset.save();

    await ActivityLog.create({
      userId: req.user._id,
      datasetId: dataset._id,
      action: 'duplicate_detection_run',
      details: 'Duplicate detection completed successfully',
      executionTimeMs: Date.now() - startedAt,
      status: 'success'
    });

    res.status(200).json({ success: true, data: report });
  } catch (error) {
    dataset.status = 'error';
    await dataset.save();
    await ActivityLog.create({
      userId: req.user._id,
      datasetId: dataset._id,
      action: 'duplicate_detection_run',
      details: 'Duplicate detection failed with error',
      executionTimeMs: Date.now() - startedAt,
      status: 'error',
      error: error.message
    });
    res.status(500).json({ success: false, message: `Duplicate detection failed: ${error.message}` });
  }
});

exports.getDuplicateReport = asyncHandler(async (req, res) => {
  const dataset = await Dataset.findById(req.params.datasetId);
  if (!dataset || !dataset.isActive) {
    return res.status(404).json({ success: false, message: 'Dataset not found' });
  }
  if (dataset.uploadedBy.toString() !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  const report = await DuplicateReport.findOne({ datasetId: req.params.datasetId }).sort('-updatedAt');
  if (!report) {
    return res.status(404).json({ success: false, message: 'No duplicate report found. Run analysis first.' });
  }

  res.status(200).json({ success: true, data: report });
});
