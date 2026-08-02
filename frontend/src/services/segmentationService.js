import api from './api';

export const segmentationService = {
  runSegmentation: (datasetId, nClusters) => api.post(`/segmentation/run/${datasetId}`, { nClusters }),
  getReport: (datasetId) => api.get(`/segmentation/${datasetId}`)
};
