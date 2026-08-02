const mongoose = require('mongoose');

const RiskReportSchema = new mongoose.Schema({
  datasetId: { type: mongoose.Schema.Types.ObjectId, ref: 'Dataset', required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  retentionType: { type: String },
  records: [{
    rowIndex: { type: Number },
    riskScore: { type: Number },
    riskLevel: { type: String, enum: ['low', 'medium', 'high', 'critical'] },
    factors: [{ type: String }]
  }],
  distribution: {
    low: { type: Number },
    medium: { type: Number },
    high: { type: Number },
    critical: { type: Number }
  },
  avgRiskScore: { type: Number },
  summary: {
    totalRecords: { type: Number },
    highRiskCount: { type: Number },
    criticalCount: { type: Number },
    executionTimeMs: { type: Number }
  },
  recommendations: [{ type: String }]
}, { timestamps: true });

module.exports = mongoose.model('RiskReport', RiskReportSchema);
