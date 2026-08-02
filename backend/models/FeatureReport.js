const mongoose = require('mongoose');

const FeatureReportSchema = new mongoose.Schema({
  datasetId: { type: mongoose.Schema.Types.ObjectId, ref: 'Dataset', required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  sourceFilePath: { type: String },
  engineeredFilePath: { type: String },
  imputations: [{
    column: { type: String },
    strategy: { type: String },
    affectedRows: { type: Number }
  }],
  encodings: [{
    column: { type: String },
    method: { type: String },
    newColumns: [{ type: String }]
  }],
  scalings: [{
    column: { type: String },
    method: { type: String },
    min: { type: Number },
    max: { type: Number },
    mean: { type: Number },
    std: { type: Number }
  }],
  featureSelection: {
    removedFeatures: [{ type: String }],
    reason: { type: String },
    remainingFeatures: { type: Number }
  },
  summary: {
    totalOperations: { type: Number },
    featuresAdded: { type: Number },
    featuresRemoved: { type: Number },
    executionTimeMs: { type: Number }
  },
  recommendations: [{ type: String }]
}, { timestamps: true });

module.exports = mongoose.model('FeatureReport', FeatureReportSchema);
