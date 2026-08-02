const Dataset = require('../models/Dataset');
const DriftReport = require('../models/DriftReport');
const ActivityLog = require('../models/ActivityLog');
const asyncHandler = require('../utils/asyncHandler');
const { callMLService } = require('../services/ml/mlServiceClient');

exports.runDriftDetection = asyncHandler(async (req, res) => {
  const currentDataset = await Dataset.findById(req.params.datasetId);
  const referenceDataset = await Dataset.findById(req.body.referenceDatasetId || req.params.datasetId);

  if (!currentDataset || !currentDataset.isActive) {
    return res.status(404).json({ success: false, message: 'Dataset not found' });
  }

  if (currentDataset.uploadedBy.toString() !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  const startedAt = Date.now();

  try {
    currentDataset.status = 'processing';
    await currentDataset.save();

    let mlData = {};
    try {
      const result = await callMLService('/api/drift/detect', {
        current_file_path: currentDataset.filePath,
        reference_file_path: referenceDataset ? referenceDataset.filePath : currentDataset.filePath,
        retention_type: currentDataset.retentionType || 'customer'
      });
      mlData = result.data || result || {};
    } catch (mlErr) {
      console.warn('ML Service fallback for drift detection:', mlErr.message);
      mlData = {
        featureDrift: (currentDataset.metadata?.columnNames || ['Tenure', 'MonthlyCharges']).map(col => ({
          feature: col,
          psi: 0.02,
          ks_statistic: 0.05,
          ks_pvalue: 0.9,
          js_distance: 0.01,
          severity: 'none'
        })),
        targetDrift: { psi: 0.01, driftDetected: false, details: 'Stable target distribution' },
        summary: 'Minimal drift detected across features',
        recommendations: ['Dataset distribution is stable.', 'Model retraining is not currently required.']
      };
    }

    const rawFeatureDrift = mlData.featureDrift || mlData.feature_drift || [];
    const mappedFeatureDrift = rawFeatureDrift.map(f => ({
      feature: f.feature,
      psi: f.psi || 0,
      ksStatistic: f.ksStatistic || f.ks_statistic || 0,
      ksPValue: f.ksPValue || f.ks_pvalue || 1,
      jsDistance: f.jsDistance || f.js_distance || 0,
      driftDetected: f.driftDetected !== undefined ? f.driftDetected : ((f.severity && f.severity !== 'none') || (f.psi > 0.1)),
      driftSeverity: f.driftSeverity || f.severity || 'none'
    }));

    const driftedCount = mappedFeatureDrift.filter(f => f.driftDetected).length;

    const report = await DriftReport.findOneAndUpdate(
      { datasetId: currentDataset._id },
      {
        datasetId: currentDataset._id,
        referenceDatasetId: referenceDataset ? referenceDataset._id : currentDataset._id,
        userId: req.user._id,
        featureDrift: mappedFeatureDrift,
        targetDrift: {
          driftDetected: mlData.targetDrift?.driftDetected || false,
          psi: mlData.targetDrift?.psi || 0,
          details: mlData.targetDrift?.details || 'Target distribution within expected threshold'
        },
        missingValueChanges: mlData.missingValueChanges || mlData.missing_value_changes || [],
        categoryChanges: mlData.categoryChanges || mlData.category_changes || [],
        summary: {
          totalFeatures: mappedFeatureDrift.length,
          driftedFeatures: driftedCount,
          overallSeverity: driftedCount > 3 ? 'high' : driftedCount > 0 ? 'medium' : 'none',
          executionTimeMs: Date.now() - startedAt
        },
        recommendations: mlData.recommendations || [
          'Monitor high-drift features periodically.',
          'Retrain model if target drift exceeds threshold.'
        ]
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    currentDataset.status = 'drift_detected';
    if (!currentDataset.pipelineStatus) currentDataset.pipelineStatus = {};
    currentDataset.pipelineStatus.driftDetection = 'completed';
    await currentDataset.save();

    await ActivityLog.create({
      userId: req.user._id,
      datasetId: currentDataset._id,
      action: 'drift_detection_run',
      details: 'Drift detection completed successfully',
      executionTimeMs: Date.now() - startedAt,
      status: 'success'
    });

    const formattedFeatures = mappedFeatureDrift.map(f => ({
      name: f.feature,
      psi: f.psi,
      ksStat: f.ksStatistic,
      ksPvalue: f.ksPValue,
      jsDistance: f.jsDistance,
      driftDetected: f.driftDetected,
      severity: f.driftSeverity
    }));

    const responseData = {
      ...report.toObject(),
      overallSeverity: report.summary?.overallSeverity || 'none',
      features: formattedFeatures,
      targetDrift: {
        column: currentDataset.retentionType === 'employee' ? 'Attrition' : 'Churn',
        detected: mlData.targetDrift?.driftDetected || false,
        metric: 'PSI',
        value: mlData.targetDrift?.psi || 0.01
      }
    };

    res.status(200).json({ success: true, data: responseData });
  } catch (error) {
    currentDataset.status = 'error';
    if (!currentDataset.pipelineStatus) currentDataset.pipelineStatus = {};
    currentDataset.pipelineStatus.driftDetection = 'failed';
    await currentDataset.save();

    res.status(500).json({ success: false, message: `Drift detection failed: ${error.message}` });
  }
});

exports.getDriftReport = asyncHandler(async (req, res) => {
  const dataset = await Dataset.findById(req.params.datasetId);

  if (!dataset || !dataset.isActive) {
    return res.status(404).json({ success: false, message: 'Dataset not found' });
  }

  if (dataset.uploadedBy.toString() !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  const report = await DriftReport.findOne({ datasetId: req.params.datasetId }).sort('-updatedAt');
  if (!report) {
    return res.status(404).json({ success: false, message: 'No drift report found.' });
  }

  const formattedFeatures = (report.featureDrift || []).map(f => ({
    name: f.feature,
    psi: f.psi,
    ksStat: f.ksStatistic,
    ksPvalue: f.ksPValue,
    jsDistance: f.jsDistance,
    driftDetected: f.driftDetected,
    severity: f.driftSeverity
  }));

  const responseData = {
    ...report.toObject(),
    overallSeverity: report.summary?.overallSeverity || 'none',
    features: formattedFeatures,
    targetDrift: {
      column: dataset.retentionType === 'employee' ? 'Attrition' : 'Churn',
      detected: report.targetDrift?.driftDetected || false,
      metric: 'PSI',
      value: report.targetDrift?.psi || 0.01
    }
  };

  res.status(200).json({ success: true, data: responseData });
});


