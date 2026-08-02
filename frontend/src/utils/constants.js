export const APP_NAME = 'RetentionIQ';
export const API_BASE_URL = '/api';

export const DATASET_STATUSES = {
  COMPLETED: 'completed',
  PROCESSING: 'processing',
  ERROR: 'error',
};

export const FILE_TYPES = {
  CSV: 'csv',
  EXCEL: 'excel',
};

export const CHART_COLORS = {
  primary: '#4F46E5', // indigo-600
  secondary: '#818CF8', // indigo-400
  success: '#16A34A', // green-600
  warning: '#D97706', // amber-600
  danger: '#DC2626', // red-600
  neutral: '#94A3B8', // slate-400
};

export const RETENTION_DOMAINS = {
  CUSTOMER: 'customer',
  EMPLOYEE: 'employee'
};

export const RETENTION_DOMAIN_LABELS = {
  customer: 'Customer Retention',
  employee: 'Employee Retention'
};

export const EXPECTED_SCHEMAS = {
  customer: [
    { name: 'CustomerID', type: 'String/Number', required: true, description: 'Unique customer identifier' },
    { name: 'Gender', type: 'String', required: false, description: 'Customer gender' },
    { name: 'Age', type: 'Number', required: false, description: 'Customer age' },
    { name: 'Tenure', type: 'Number', required: false, description: 'Months with company' },
    { name: 'MonthlyCharges', type: 'Number', required: false, description: 'Monthly billing amount' },
    { name: 'Contract', type: 'String', required: false, description: 'Contract type' },
    { name: 'Email', type: 'String', required: false, description: 'Customer email' },
    { name: 'Phone', type: 'String', required: false, description: 'Customer phone' },
    { name: 'Churn', type: 'Boolean/Binary', required: true, description: 'Target: churned or not' }
  ],
  employee: [
    { name: 'EmployeeID', type: 'String/Number', required: true, description: 'Unique employee identifier' },
    { name: 'Department', type: 'String', required: false, description: 'Department name' },
    { name: 'JobRole', type: 'String', required: false, description: 'Job title/role' },
    { name: 'Education', type: 'String/Number', required: false, description: 'Education level' },
    { name: 'MonthlyIncome', type: 'Number', required: false, description: 'Monthly salary' },
    { name: 'YearsAtCompany', type: 'Number', required: false, description: 'Years employed' },
    { name: 'OverTime', type: 'String/Boolean', required: false, description: 'Works overtime' },
    { name: 'PerformanceRating', type: 'Number', required: false, description: 'Performance score' },
    { name: 'Attrition', type: 'Boolean/Binary', required: true, description: 'Target: left or not' }
  ]
};

export const ANALYSIS_STATUSES = {
  CREATED: 'created',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  FAILED: 'failed'
};
