import api from './api'

const unwrap = (response) => ({ ...response, data: response.data?.data || response.data })

export const cleaningService = {
  runCleaning: async (datasetId) => unwrap(await api.post(`/cleaning/run/${datasetId}`)),
  getReport: async (datasetId) => unwrap(await api.get(`/cleaning/${datasetId}`)),
  downloadCleanedDataset: (datasetId) => api.get(`/cleaning/${datasetId}/download`, { responseType: 'blob' })
}
