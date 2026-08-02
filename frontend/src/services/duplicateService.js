import api from './api'

const unwrap = (response) => ({ ...response, data: response.data?.data || response.data })

export const duplicateService = {
  runAnalysis: async (datasetId) => unwrap(await api.post(`/duplicates/run/${datasetId}`)),
  getReport: async (datasetId) => unwrap(await api.get(`/duplicates/${datasetId}`))
}
