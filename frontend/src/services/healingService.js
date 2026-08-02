import api from './api';

export const healingService = {
  runHealing: (datasetId) => api.post(`/healing/run/${datasetId}`),
  getReport: (datasetId) => api.get(`/healing/${datasetId}`),
  downloadHealed: (datasetId) => api.get(`/healing/${datasetId}/download`, { responseType: 'blob' })
};
