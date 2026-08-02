import api from './api';

export const schemaService = {
  runMapping: (datasetId) => api.post(`/schema/run/${datasetId}`),
  getReport: (datasetId) => api.get(`/schema/${datasetId}`),
  applyMapping: (datasetId, mappings) => api.post(`/schema/apply/${datasetId}`, { mappings })
};
