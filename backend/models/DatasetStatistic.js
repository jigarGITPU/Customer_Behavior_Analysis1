const mongoose = require('mongoose');

const DatasetStatisticSchema = new mongoose.Schema({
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
  overview: {
    rows: Number,
    columns: Number,
    fileSize: Number,
    totalMissingValues: Number,
    duplicateRows: Number,
    totalUniqueValues: Number,
    numericColumns: Number,
    categoricalColumns: Number,
    dateColumns: Number,
    booleanColumns: Number,
    executionTimeMs: Number
  },
  numericStats: { type: Object },
  categoricalStats: { type: Object },
  columnProfiles: { type: Object },
  correlationMatrix: { type: Object },
  distributions: { type: Object }
}, {
  timestamps: true
});

module.exports = mongoose.model('DatasetStatistic', DatasetStatisticSchema);
