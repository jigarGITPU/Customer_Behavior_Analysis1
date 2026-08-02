const Dataset = require('../models/Dataset');
const ValidationReport = require('../models/ValidationReport');
const CleaningReport = require('../models/CleaningReport');
const DatasetStatistic = require('../models/DatasetStatistic');
const ReadinessReport = require('../models/ReadinessReport');
const MissingValueReport = require('../models/MissingValueReport');
const DuplicateReport = require('../models/DuplicateReport');
const ActivityLog = require('../models/ActivityLog');
const asyncHandler = require('../utils/asyncHandler');

exports.getDashboardStats = asyncHandler(async (req, res) => {
  const userId = req.user._id;
  const { retentionType } = req.query;

  // Base filter for all queries
  const datasetFilter = { uploadedBy: userId, isActive: true };
  if (retentionType && ['customer', 'employee'].includes(retentionType)) {
    datasetFilter.retentionType = retentionType;
  }

  const totalDatasets = await Dataset.countDocuments(datasetFilter);

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const datasetsToday = await Dataset.countDocuments({
    ...datasetFilter,
    createdAt: { $gte: todayStart }
  });

  const recordsAgg = await Dataset.aggregate([
    { $match: datasetFilter },
    { $group: { _id: null, totalRecords: { $sum: '$metadata.rows' } } }
  ]);
  const totalRecords = recordsAgg[0]?.totalRecords || 0;

  // Get dataset IDs for this filter to scope report queries
  const datasetIds = await Dataset.find(datasetFilter).select('_id').lean();
  const datasetIdList = datasetIds.map(d => d._id);
  const reportFilter = { userId, ...(datasetIdList.length > 0 ? { datasetId: { $in: datasetIdList } } : {}) };

  const readinessAgg = await ReadinessReport.aggregate([
    { $match: reportFilter },
    { $group: { _id: null, avgScore: { $avg: '$overallScore' } } }
  ]);
  const avgReadinessScore = Math.round((readinessAgg[0]?.avgScore || 0) * 100) / 100;

  const totalValidationReports = await ValidationReport.countDocuments(reportFilter);
  const cleaningJobsCompleted = await CleaningReport.countDocuments(reportFilter);

  const missingAgg = await MissingValueReport.aggregate([
    { $match: reportFilter },
    { $group: { _id: null, totalMissing: { $sum: '$summary.missingCells' } } }
  ]);
  const totalMissingValues = missingAgg[0]?.totalMissing || 0;

  const duplicateAgg = await DuplicateReport.aggregate([
    { $match: reportFilter },
    { $group: { _id: null, totalDuplicates: { $sum: '$summary.duplicateRows' } } }
  ]);
  const totalDuplicateRecords = duplicateAgg[0]?.totalDuplicates || 0;

  // Domain-specific KPIs
  let domainKPIs = {};
  if (retentionType === 'customer') {
    const customerDatasets = await Dataset.find({ ...datasetFilter, retentionType: 'customer' }).select('metadata').lean();
    let totalCustomers = 0;
    let churnCount = 0;
    let totalRevenue = 0;
    customerDatasets.forEach(ds => {
      totalCustomers += ds.metadata?.rows || 0;
    });
    domainKPIs = {
      type: 'customer',
      totalCustomers,
      churnRate: totalCustomers > 0 ? Math.round((churnCount / totalCustomers) * 100 * 100) / 100 : 0,
      revenue: totalRevenue,
      highRiskCustomers: 0,
      retentionScore: avgReadinessScore
    };
  } else if (retentionType === 'employee') {
    const employeeDatasets = await Dataset.find({ ...datasetFilter, retentionType: 'employee' }).select('metadata').lean();
    let totalEmployees = 0;
    employeeDatasets.forEach(ds => {
      totalEmployees += ds.metadata?.rows || 0;
    });
    domainKPIs = {
      type: 'employee',
      totalEmployees,
      attritionRate: 0,
      departments: 0,
      highRiskEmployees: 0,
      avgExperience: 0,
      retentionScore: avgReadinessScore
    };
  }

  // Domain distribution
  const domainDistribution = await Dataset.aggregate([
    { $match: { uploadedBy: userId, isActive: true } },
    { $group: { _id: '$retentionType', count: { $sum: 1 } } }
  ]);

  // Analysis status distribution
  const analysisStatusDist = await Dataset.aggregate([
    { $match: datasetFilter },
    { $group: { _id: '$analysisStatus', count: { $sum: 1 } } }
  ]);

  const recentActivities = await ActivityLog.find({ userId })
    .sort('-createdAt')
    .limit(10)
    .populate('datasetId', 'name');

  const validationDistribution = await ValidationReport.aggregate([
    { $match: reportFilter },
    { $group: { _id: '$status', count: { $sum: 1 } } }
  ]);

  const readinessTrend = await ReadinessReport.find(reportFilter)
    .sort('-createdAt')
    .limit(10)
    .select('overallScore grade createdAt')
    .populate('datasetId', 'name');

  const fourWeeksAgo = new Date();
  fourWeeksAgo.setDate(fourWeeksAgo.getDate() - 28);
  const uploadTrend = await Dataset.aggregate([
    { $match: { ...datasetFilter, createdAt: { $gte: fourWeeksAgo } } },
    {
      $group: {
        _id: { $week: '$createdAt' },
        uploads: { $sum: 1 },
        totalSize: { $sum: '$fileSize' }
      }
    },
    { $sort: { _id: 1 } }
  ]);

  const recentUploads = await Dataset.find(datasetFilter)
    .sort('-createdAt')
    .limit(5)
    .select('name status fileType createdAt fileSize metadata.rows metadata.columns retentionType analysisName analysisStatus');

  res.status(200).json({
    success: true,
    data: {
      totalDatasets,
      datasetsToday,
      totalRecords,
      avgReadinessScore,
      totalValidationReports,
      totalMissingValues,
      totalDuplicateRecords,
      cleaningJobsCompleted,
      domainKPIs,
      domainDistribution: domainDistribution.map(entry => ({ domain: entry._id || 'customer', count: entry.count })),
      analysisStatusDistribution: analysisStatusDist.map(entry => ({ status: entry._id || 'created', count: entry.count })),
      recentActivities: recentActivities.map((activity) => ({
        id: activity._id,
        action: activity.action,
        datasetName: activity.datasetId?.name || 'Unknown',
        details: activity.details,
        status: activity.status,
        executionTimeMs: activity.executionTimeMs,
        createdAt: activity.createdAt
      })),
      validationDistribution: validationDistribution.map((entry) => ({ status: entry._id, count: entry.count })),
      readinessTrend: readinessTrend.map((entry) => ({
        datasetName: entry.datasetId?.name || 'Unknown',
        score: entry.overallScore,
        grade: entry.grade,
        date: entry.createdAt
      })),
      uploadTrend: uploadTrend.map((entry, index) => ({
        week: `W${index + 1}`,
        uploads: entry.uploads,
        totalSize: entry.totalSize
      })),
      recentUploads: recentUploads.map((dataset) => ({
        id: dataset._id,
        name: dataset.name,
        status: dataset.status,
        fileType: dataset.fileType,
        date: dataset.createdAt,
        size: dataset.fileSize,
        rows: dataset.metadata?.rows || 0,
        columns: dataset.metadata?.columns || 0,
        retentionType: dataset.retentionType || 'customer',
        analysisName: dataset.analysisName,
        analysisStatus: dataset.analysisStatus
      }))
    }
  });
});
