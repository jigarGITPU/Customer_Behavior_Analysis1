export function classNames(...classes) {
  return classes.filter(Boolean).join(' ');
}

export const formatDate = (dateString) => {
  if (!dateString) return '';
  const options = { year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' };
  return new Date(dateString).toLocaleDateString(undefined, options);
};

export const formatFileSize = (bytes) => {
  if (bytes === 0) return '0 Bytes';
  if (!bytes) return '';
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
};

export const formatNumber = (num) => {
  if (num === undefined || num === null || Number.isNaN(num)) return '';
  return new Intl.NumberFormat('en-US').format(num);
};

export const formatPercentage = (num) => {
  if (num === undefined || num === null) return '';
  return `${num.toFixed(1)}%`;
};

export const getStatusColor = (status) => {
  switch (status?.toLowerCase()) {
    case 'completed':
    case 'success':
    case 'active':
    case 'ready':
    case 'validated':
    case 'uploaded':
    case 'analyzed':
    case 'cleaned':
      return 'success';
    case 'needs_improvement':
      return 'warning';
    case 'processing':
    case 'pending':
    case 'created':
    case 'in_progress':
      return 'warning';
    case 'error':
    case 'failed':
      return 'danger';
    default:
      return 'neutral';
  }
};

export const truncateText = (text, maxLength = 50) => {
  if (!text) return '';
  return text.length > maxLength ? text.substring(0, maxLength) + '...' : text;
};

export const generateId = () => {
  return Math.random().toString(36).substring(2, 9);
};

export const getDomainLabel = (type) => {
  const labels = { customer: 'Customer', employee: 'Employee' };
  return labels[type] || type;
};

export const getDomainColor = (type) => {
  return type === 'employee' ? 'purple' : 'blue';
};
