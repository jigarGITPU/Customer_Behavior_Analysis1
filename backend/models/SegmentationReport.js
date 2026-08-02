const mongoose = require('mongoose');

const SegmentationReportSchema = new mongoose.Schema({
  datasetId: { type: mongoose.Schema.Types.ObjectId, ref: 'Dataset', required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  retentionType: { type: String },
  algorithm: { type: String, default: 'kmeans' },
  nClusters: { type: Number },
  clusters: [{
    clusterId: { type: Number },
    size: { type: Number },
    percentage: { type: Number },
    label: { type: String },
    centroid: { type: mongoose.Schema.Types.Mixed },
    statistics: { type: mongoose.Schema.Types.Mixed }
  }],
  elbowData: [{
    k: { type: Number },
    inertia: { type: Number },
    silhouette: { type: Number }
  }],
  silhouetteScore: { type: Number },
  summary: {
    optimalClusters: { type: Number },
    totalRecords: { type: Number },
    executionTimeMs: { type: Number }
  },
  recommendations: [{ type: String }]
}, { timestamps: true });

module.exports = mongoose.model('SegmentationReport', SegmentationReportSchema);
