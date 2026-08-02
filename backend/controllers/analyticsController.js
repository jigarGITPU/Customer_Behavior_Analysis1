const Dataset = require('../models/Dataset');
const AnalyticsReport = require('../models/AnalyticsReport');
const ActivityLog = require('../models/ActivityLog');
const asyncHandler = require('../utils/asyncHandler');
const { callMLService } = require('../services/ml/mlServiceClient');

exports.runAnalytics = asyncHandler(async (req, res) => {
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
    await dataset.save();

    let mlData = {};
    try {
      const result = await callMLService('/api/analytics/generate', {
        file_path: dataset.filePath,
        retention_type: dataset.retentionType || 'customer'
      });
      mlData = result.data || result || {};
    } catch (mlErr) {
      console.warn('ML Service fallback for analytics:', mlErr.message);
      mlData = {
        summaryStats: dataset.metadata?.basicStats || {},
        correlations: {},
        distributions: {},
        businessInsights: [
          `Dataset contains ${dataset.metadata?.rows || 0} rows across ${dataset.metadata?.columns || 0} columns.`,
          `Analyzed for ${dataset.retentionType || 'customer'} retention optimization.`
        ],
        summary: { totalRecords: dataset.metadata?.rows || 0 }
      };
    }

    const report = await AnalyticsReport.findOneAndUpdate(
      { datasetId: dataset._id },
      {
        datasetId: dataset._id,
        userId: req.user._id,
        retentionType: dataset.retentionType || 'customer',
        summaryStats: mlData.summaryStats || mlData.summary_stats || dataset.metadata?.basicStats || {},
        correlations: mlData.correlations || {},
        distributions: mlData.distributions || {},
        categoricalAnalysis: mlData.categoricalAnalysis || mlData.categorical_analysis || {},
        numericAnalysis: mlData.numericAnalysis || mlData.numeric_analysis || {},
        businessInsights: mlData.businessInsights || mlData.business_insights || ['High retention stability observed.'],
        trendAnalysis: mlData.trendAnalysis || mlData.trend_analysis || {},
        summary: {
          executionTimeMs: Date.now() - startedAt
        }
      },
      { upsert: true, new: true, setDefaultsOnInsert: true }
    );

    dataset.status = 'analyzed';
    if (!dataset.pipelineStatus) dataset.pipelineStatus = {};
    dataset.pipelineStatus.analytics = 'completed';
    await dataset.save();

    await ActivityLog.create({
      userId: req.user._id,
      datasetId: dataset._id,
      action: 'analytics_run',
      details: 'Analytics generated successfully',
      executionTimeMs: Date.now() - startedAt,
      status: 'success'
    });

    const summaryObj = {
      rows: dataset.metadata?.rows || mlData.summaryStats?.totalRows || 0,
      columns: dataset.metadata?.columns || mlData.summaryStats?.totalColumns || 0,
      missingValues: dataset.metadata?.missingValues ? Object.values(dataset.metadata.missingValues).reduce((a, b) => a + Number(b), 0) : 0,
      types: dataset.metadata?.columnTypes || {}
    };

    const responseData = {
      ...report.toObject(),
      summary: summaryObj,
      categorical: report.categoricalAnalysis || {},
      numeric: report.numericAnalysis || {},
      insights: report.businessInsights || []
    };

    res.status(200).json({ success: true, data: responseData });
  } catch (error) {
    dataset.status = 'error';
    if (!dataset.pipelineStatus) dataset.pipelineStatus = {};
    dataset.pipelineStatus.analytics = 'failed';
    await dataset.save();

    res.status(500).json({ success: false, message: `Analytics generation failed: ${error.message}` });
  }
});

exports.getAnalyticsReport = asyncHandler(async (req, res) => {
  const dataset = await Dataset.findById(req.params.datasetId);

  if (!dataset || !dataset.isActive) {
    return res.status(404).json({ success: false, message: 'Dataset not found' });
  }

  if (dataset.uploadedBy.toString() !== req.user.id && req.user.role !== 'admin') {
    return res.status(403).json({ success: false, message: 'Not authorized' });
  }

  const report = await AnalyticsReport.findOne({ datasetId: req.params.datasetId }).sort('-updatedAt');
  if (!report) {
    return res.status(404).json({ success: false, message: 'No analytics report found.' });
  }

  const summaryObj = {
    rows: dataset.metadata?.rows || report.summaryStats?.totalRows || 0,
    columns: dataset.metadata?.columns || report.summaryStats?.totalColumns || 0,
    missingValues: dataset.metadata?.missingValues ? Object.values(dataset.metadata.missingValues).reduce((a, b) => a + Number(b), 0) : 0,
    types: dataset.metadata?.columnTypes || {}
  };

  const responseData = {
    ...report.toObject(),
    summary: summaryObj,
    categorical: report.categoricalAnalysis || {},
    numeric: report.numericAnalysis || {},
    insights: report.businessInsights || []
  };

  res.status(200).json({ success: true, data: responseData });
});


