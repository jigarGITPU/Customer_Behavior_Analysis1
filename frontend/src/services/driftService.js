import api from './api';

export const driftService = {
  runDetection: (datasetId, referenceDatasetId) => api.post(`/drift/run/${datasetId}`, { referenceDatasetId }),
  getReport: (datasetId) => api.get(`/drift/${datasetId}`)
};
