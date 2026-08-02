const mongoose = require('mongoose');

const CleaningOperationSchema = new mongoose.Schema({
  name: { type: String, required: true },
  rowsAffected: { type: Number, default: 0 },
  columnsAffected: { type: Number, default: 0 },
  details: { type: String }
}, { _id: false });

const CleaningReportSchema = new mongoose.Schema({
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
  validatedFilePath: { type: String },
  cleanedFilePath: { type: String },
  originalRowCount: { type: Number },
  cleanedRowCount: { type: Number },
  operations: [CleaningOperationSchema],
  summary: {
    rowsRemoved: { type: Number, default: 0 },
    columnsModified: { type: Number, default: 0 },
    totalOperations: { type: Number, default: 0 },
    executionTimeMs: { type: Number, default: 0 }
  },
  recommendations: [String]
}, {
  timestamps: true
});

module.exports = mongoose.model('CleaningReport', CleaningReportSchema);
