const mongoose = require('mongoose');

const MissingValueReportSchema = new mongoose.Schema({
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
  sourceFilePath: { type: String },
  sourceVersion: { type: String },
  summary: {
    missingCells: { type: Number, default: 0 },
    missingRows: { type: Number, default: 0 },
    missingColumns: { type: Number, default: 0 },
    totalRows: { type: Number, default: 0 },
    totalColumns: { type: Number, default: 0 },
    missingPercentage: { type: Number, default: 0 },
    executionTimeMs: { type: Number, default: 0 }
  },
  columnWise: [{
    column: String,
    missingCount: Number,
    totalRows: Number,
    percentage: Number,
    suggestedImputation: String
  }],
  rowWise: [{
    rowIndex: Number,
    missingCount: Number,
    percentage: Number
  }],
  recommendations: [String],
  suggestedImputationMethod: { type: Object }
}, {
  timestamps: true
});

module.exports = mongoose.model('MissingValueReport', MissingValueReportSchema);
