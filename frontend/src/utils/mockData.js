export const dashboardStats = {
  totalCustomers: 24583,
  totalDatasets: 47,
  totalPredictions: 1205,
  churnRate: 12.4,
  highRiskCustomers: 342,
  activeUsers: 18249
};

export const customerGrowthData = [
  { month: 'Jan', customers: 20000, newCustomers: 1200, churned: 300 },
  { month: 'Feb', customers: 20900, newCustomers: 1400, churned: 500 },
  { month: 'Mar', customers: 21800, newCustomers: 1500, churned: 600 },
  { month: 'Apr', customers: 22700, newCustomers: 1300, churned: 400 },
  { month: 'May', customers: 23600, newCustomers: 1600, churned: 700 },
  { month: 'Jun', customers: 24500, newCustomers: 1800, churned: 900 },
  { month: 'Jul', customers: 25400, newCustomers: 1900, churned: 1000 },
  { month: 'Aug', customers: 26300, newCustomers: 2000, churned: 1100 },
  { month: 'Sep', customers: 27200, newCustomers: 2100, churned: 1200 },
  { month: 'Oct', customers: 28100, newCustomers: 2200, churned: 1300 },
  { month: 'Nov', customers: 29000, newCustomers: 2300, churned: 1400 },
  { month: 'Dec', customers: 24583, newCustomers: 2400, churned: 1500 },
];

export const churnOverviewData = [
  { month: 'Jan', churnRate: 1.5, retained: 98.5, churned: 1.5 },
  { month: 'Feb', churnRate: 2.4, retained: 97.6, churned: 2.4 },
  { month: 'Mar', churnRate: 2.8, retained: 97.2, churned: 2.8 },
  { month: 'Apr', churnRate: 1.8, retained: 98.2, churned: 1.8 },
  { month: 'May', churnRate: 3.0, retained: 97.0, churned: 3.0 },
  { month: 'Jun', churnRate: 3.7, retained: 96.3, churned: 3.7 },
  { month: 'Jul', churnRate: 3.9, retained: 96.1, churned: 3.9 },
  { month: 'Aug', churnRate: 4.2, retained: 95.8, churned: 4.2 },
  { month: 'Sep', churnRate: 4.4, retained: 95.6, churned: 4.4 },
  { month: 'Oct', churnRate: 4.6, retained: 95.4, churned: 4.6 },
  { month: 'Nov', churnRate: 4.8, retained: 95.2, churned: 4.8 },
  { month: 'Dec', churnRate: 12.4, retained: 87.6, churned: 12.4 },
];

export const predictionSummaryData = [
  { month: 'Jan', accuracy: 85, precision: 80, recall: 82 },
  { month: 'Feb', accuracy: 86, precision: 82, recall: 84 },
  { month: 'Mar', accuracy: 88, precision: 85, recall: 86 },
  { month: 'Apr', accuracy: 87, precision: 84, recall: 85 },
  { month: 'May', accuracy: 89, precision: 87, recall: 88 },
  { month: 'Jun', accuracy: 91, precision: 89, recall: 90 },
];

export const datasetUploadTrend = [
  { week: 'W1', uploads: 5, totalSize: 120 },
  { week: 'W2', uploads: 8, totalSize: 210 },
  { week: 'W3', uploads: 12, totalSize: 340 },
  { week: 'W4', uploads: 7, totalSize: 180 },
];

export const recentUploads = [
  { id: 1, name: 'Q4 Customer Transactions', date: '2024-10-15', size: '45 MB', status: 'completed', rows: 125000, columns: 24 },
  { id: 2, name: 'Subscription Renewals 2024', date: '2024-10-12', size: '12 MB', status: 'completed', rows: 45000, columns: 12 },
  { id: 3, name: 'User Engagement Logs - Sept', date: '2024-10-05', size: '210 MB', status: 'completed', rows: 850000, columns: 32 },
  { id: 4, name: 'Support Tickets Q3', date: '2024-10-01', size: '8 MB', status: 'processing', rows: 15000, columns: 8 },
  { id: 5, name: 'Marketing Campaign Conversions', date: '2024-09-28', size: '3.5 MB', status: 'error', rows: 8500, columns: 15 },
];

export const recentPredictions = [
  { id: 1, dataset: 'Q4 Customer Transactions', date: '2024-10-16', accuracy: '92%', churnRate: '14.2%', status: 'completed' },
  { id: 2, dataset: 'Subscription Renewals 2024', date: '2024-10-13', accuracy: '89%', churnRate: '11.8%', status: 'completed' },
  { id: 3, dataset: 'User Engagement Logs - Sept', date: '2024-10-06', accuracy: '94%', churnRate: '15.1%', status: 'completed' },
  { id: 4, dataset: 'Support Tickets Q3', date: '2024-10-02', accuracy: '-', churnRate: '-', status: 'processing' },
];

export const sampleDatasets = [
  { id: 1, name: 'Q4 Customer Transactions', description: 'All customer transactions from Oct to Dec', fileName: 'q4_transactions.csv', fileSize: 45000000, fileType: 'csv', status: 'completed', rows: 125000, columns: 24, uploadedBy: 'Admin User', createdAt: '2024-10-15T10:30:00Z', version: '1.0', tags: ['transactions', 'q4'] },
  { id: 2, name: 'Subscription Renewals 2024', description: 'Data on subscription renewals and cancellations', fileName: 'renewals_24.xlsx', fileSize: 12000000, fileType: 'excel', status: 'completed', rows: 45000, columns: 12, uploadedBy: 'Admin User', createdAt: '2024-10-12T14:15:00Z', version: '1.2', tags: ['subscriptions'] },
  { id: 3, name: 'User Engagement Logs - Sept', description: 'Daily active user logs for September', fileName: 'engagement_sep.csv', fileSize: 210000000, fileType: 'csv', status: 'completed', rows: 850000, columns: 32, uploadedBy: 'Data Team', createdAt: '2024-10-05T09:45:00Z', version: '1.0', tags: ['engagement', 'logs'] },
  { id: 4, name: 'Support Tickets Q3', description: 'Helpdesk tickets from Q3', fileName: 'tickets_q3.csv', fileSize: 8000000, fileType: 'csv', status: 'processing', rows: 15000, columns: 8, uploadedBy: 'Admin User', createdAt: '2024-10-01T11:20:00Z', version: '1.0', tags: ['support'] },
  { id: 5, name: 'Marketing Campaign Conversions', description: 'Conversion tracking for fall campaigns', fileName: 'conversions.csv', fileSize: 3500000, fileType: 'csv', status: 'error', rows: 8500, columns: 15, uploadedBy: 'Marketing', createdAt: '2024-09-28T16:05:00Z', version: '1.1', tags: ['marketing'] },
];

export const datasetHistoryItems = [
  { id: 1, action: 'upload', datasetName: 'Q4 Customer Transactions', date: '2024-10-15T10:30:00Z', user: 'Admin User', details: 'File uploaded successfully', version: '1.0' },
  { id: 2, action: 'process', datasetName: 'Q4 Customer Transactions', date: '2024-10-15T10:35:00Z', user: 'System', details: 'Data validation and cleaning complete', version: '1.0' },
  { id: 3, action: 'upload', datasetName: 'Subscription Renewals 2024', date: '2024-10-12T14:15:00Z', user: 'Admin User', details: 'File uploaded successfully', version: '1.2' },
  { id: 4, action: 'delete', datasetName: 'Old Data 2023', date: '2024-10-10T09:00:00Z', user: 'Admin User', details: 'Dataset deleted', version: '1.0' },
];
