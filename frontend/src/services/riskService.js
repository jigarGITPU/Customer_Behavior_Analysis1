import api from './api';

export const riskService = {
  runRiskScoring: (datasetId) => api.post(`/risk/run/${datasetId}`),
  getReport: (datasetId) => api.get(`/risk/${datasetId}`)
};
