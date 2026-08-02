import api from './api';

export const evaluationService = {
  runEvaluation: (datasetId) => api.post(`/evaluation/run/${datasetId}`),
  getReport: (datasetId) => api.get(`/evaluation/${datasetId}`)
};
