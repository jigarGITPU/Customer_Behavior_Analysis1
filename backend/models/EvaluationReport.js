const mongoose = require('mongoose');

const EvaluationReportSchema = new mongoose.Schema({
  datasetId: { type: mongoose.Schema.Types.ObjectId, ref: 'Dataset', required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  retentionType: { type: String },
  models: [{
    name: { type: String },
    accuracy: { type: Number },
    precision: { type: Number },
    recall: { type: Number },
    f1Score: { type: Number },
    rocAuc: { type: Number },
    confusionMatrix: { type: mongoose.Schema.Types.Mixed },
    crossValidation: {
      mean: { type: Number },
      std: { type: Number },
      scores: [{ type: Number }]
    },
    featureImportance: { type: mongoose.Schema.Types.Mixed },
    trainingTimeMs: { type: Number },
    predictionTimeMs: { type: Number }
  }],
  bestModel: {
    name: { type: String },
    reason: { type: String }
  },
  summary: {
    totalModels: { type: Number },
    bestModelName: { type: String },
    bestF1Score: { type: Number },
    executionTimeMs: { type: Number }
  }
}, { timestamps: true });

module.exports = mongoose.model('EvaluationReport', EvaluationReportSchema);
