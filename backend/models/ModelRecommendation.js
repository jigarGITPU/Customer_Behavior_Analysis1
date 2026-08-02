const mongoose = require('mongoose');

const ModelRecommendationSchema = new mongoose.Schema({
  datasetId: { type: mongoose.Schema.Types.ObjectId, ref: 'Dataset', required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  retentionType: { type: String },
  problemType: { type: String, enum: ['classification', 'regression', 'clustering'] },
  targetColumn: { type: String },
  datasetCharacteristics: {
    rows: { type: Number },
    features: { type: Number },
    missingPct: { type: Number },
    classImbalanceRatio: { type: Number },
    numericFeatures: { type: Number },
    categoricalFeatures: { type: Number }
  },
  recommendations: [{
    model: { type: String },
    rank: { type: Number },
    score: { type: Number },
    reasoning: [{ type: String }],
    strengths: [{ type: String }],
    limitations: [{ type: String }],
    estimatedTrainingTime: { type: String }
  }],
  summary: {
    recommendedModel: { type: String },
    problemType: { type: String },
    confidence: { type: Number },
    executionTimeMs: { type: Number }
  }
}, { timestamps: true });

module.exports = mongoose.model('ModelRecommendation', ModelRecommendationSchema);
