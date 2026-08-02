const mongoose = require('mongoose');

const DuplicateEntrySchema = new mongoose.Schema({
  value: String,
  count: Number,
  rows: [{
    rowIndex: Number,
    record: mongoose.Schema.Types.Mixed
  }]
}, { _id: false });

const DuplicateReportSchema = new mongoose.Schema({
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
    duplicateRows: { type: Number, default: 0 },
    duplicateCustomerIds: { type: Number, default: 0 },
    duplicateEmails: { type: Number, default: 0 },
    duplicatePhoneNumbers: { type: Number, default: 0 },
    duplicateTransactions: { type: Number, default: 0 },
    duplicateEmployeeIds: { type: Number, default: 0 },
    duplicateEmployeeEmails: { type: Number, default: 0 },
    duplicatePercentage: { type: Number, default: 0 },
    executionTimeMs: { type: Number, default: 0 }
  },
  duplicateRows: [{
    rowIndex: Number,
    duplicateOf: Number,
    record: mongoose.Schema.Types.Mixed
  }],
  duplicateCustomerIds: { type: Map, of: [DuplicateEntrySchema] },
  duplicateEmails: { type: Map, of: [DuplicateEntrySchema] },
  duplicatePhoneNumbers: { type: Map, of: [DuplicateEntrySchema] },
  duplicateTransactions: { type: Map, of: [DuplicateEntrySchema] },
  duplicateEmployeeIds: { type: Map, of: [DuplicateEntrySchema] },
  duplicateEmployeeEmails: { type: Map, of: [DuplicateEntrySchema] },
  recommendations: [String],
  semanticColumns: {
    customerIdColumns: [String],
    emailColumns: [String],
    phoneColumns: [String],
    transactionColumns: [String],
    employeeIdColumns: [String]
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('DuplicateReport', DuplicateReportSchema);
