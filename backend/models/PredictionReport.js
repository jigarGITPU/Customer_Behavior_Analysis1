const mongoose = require('mongoose');

const PredictionReportSchema = new mongoose.Schema({
  datasetId: { type: mongoose.Schema.Types.ObjectId, ref: 'Dataset', required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  retentionType: { type: String },
  targetColumn: { type: String },
  models: [{
    name: { type: String },
    accuracy: { type: Number },
    precision: { type: Number },
    recall: { type: Number },
    f1Score: { type: Number },
    rocAuc: { type: Number },
    confusionMatrix: { type: mongoose.Schema.Types.Mixed },
    trainingTimeMs: { type: Number },
    predictionTimeMs: { type: Number },
    modelPath: { type: String }
  }],
  bestModel: { type: String },
  predictions: [{
    rowIndex: { type: Number },
    prediction: { type: mongoose.Schema.Types.Mixed },
    probability: { type: Number },
    confidence: { type: Number }
  }],
  summary: {
    totalModels: { type: Number },
    bestModelName: { type: String },
    bestAccuracy: { type: Number },
    totalPredictions: { type: Number },
    executionTimeMs: { type: Number }
  }
}, { timestamps: true });

module.exports = mongoose.model('PredictionReport', PredictionReportSchema);
