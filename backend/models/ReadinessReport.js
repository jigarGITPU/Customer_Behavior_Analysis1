const mongoose = require('mongoose');

const ReadinessReportSchema = new mongoose.Schema({
  datasetId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Dataset',
    required: true,
    index: true
  },
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  scores: {
    completeness: { type: Number, default: 0 },
    consistency: { type: Number, default: 0 },
    validity: { type: Number, default: 0 },
    accuracy: { type: Number, default: 0 },
    uniqueness: { type: Number, default: 0 }
  },
  overallScore: { type: Number, default: 0 },
  grade: {
    type: String,
    enum: ['Excellent', 'Good', 'Average', 'Poor', 'Critical'],
    required: true
  },
  recommendations: [{
    priority: { type: String, enum: ['high', 'medium', 'low'] },
    area: String,
    description: String
  }],
  improvementSuggestions: [String],
  qualityBadge: { type: String }
}, {
  timestamps: true
});

module.exports = mongoose.model('ReadinessReport', ReadinessReportSchema);
