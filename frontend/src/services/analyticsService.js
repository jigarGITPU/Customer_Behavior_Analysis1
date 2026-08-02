import api from './api';

export const analyticsService = {
  runAnalytics: (datasetId) => api.post(`/analytics/run/${datasetId}`),
  getReport: (datasetId) => api.get(`/analytics/${datasetId}`)
};
