const mongoose = require('mongoose');

const DriftReportSchema = new mongoose.Schema({
  datasetId: { type: mongoose.Schema.Types.ObjectId, ref: 'Dataset', required: true, index: true },
  referenceDatasetId: { type: mongoose.Schema.Types.ObjectId, ref: 'Dataset' },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  featureDrift: [{
    feature: { type: String },
    psi: { type: Number },
    ksStatistic: { type: Number },
    ksPValue: { type: Number },
    jsDistance: { type: Number },
    driftDetected: { type: Boolean },
    driftSeverity: { type: String, enum: ['none', 'low', 'medium', 'high'] }
  }],
  targetDrift: {
    driftDetected: { type: Boolean },
    psi: { type: Number },
    details: { type: String }
  },
  missingValueChanges: { type: mongoose.Schema.Types.Mixed },
  categoryChanges: { type: mongoose.Schema.Types.Mixed },
  summary: {
    totalFeatures: { type: Number },
    driftedFeatures: { type: Number },
    overallSeverity: { type: String },
    executionTimeMs: { type: Number }
  },
  recommendations: [{ type: String }]
}, { timestamps: true });

module.exports = mongoose.model('DriftReport', DriftReportSchema);
