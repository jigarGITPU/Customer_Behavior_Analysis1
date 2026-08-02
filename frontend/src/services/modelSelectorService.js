import api from './api';

export const modelSelectorService = {
  runAnalysis: (datasetId) => api.post(`/model-selector/run/${datasetId}`),
  getReport: (datasetId) => api.get(`/model-selector/${datasetId}`)
};
