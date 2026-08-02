import api from './api';

export const predictionService = {
  trainModels: (datasetId) => api.post(`/prediction/train/${datasetId}`),
  predict: (datasetId, modelName) => api.post(`/prediction/predict/${datasetId}`, { model_name: modelName, modelName }),
  runPrediction: (datasetId, modelName) => api.post(`/prediction/predict/${datasetId}`, { model_name: modelName, modelName }),
  getReport: (datasetId) => api.get(`/prediction/${datasetId}`)
};

