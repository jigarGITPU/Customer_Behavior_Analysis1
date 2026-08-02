import api from './api'

const unwrap = (response) => ({ ...response, data: response.data?.data || response.data })

export const missingValueService = {
  runAnalysis: async (datasetId) => unwrap(await api.post(`/missing-values/run/${datasetId}`)),
  getReport: async (datasetId) => unwrap(await api.get(`/missing-values/${datasetId}`))
}
