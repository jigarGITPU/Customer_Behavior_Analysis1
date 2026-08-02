import api from './api'

const unwrap = (response) => ({ ...response, data: response.data?.data || response.data })

export const readinessService = {
  runReadiness: async (datasetId) => unwrap(await api.post(`/readiness/run/${datasetId}`)),
  getReport: async (datasetId) => unwrap(await api.get(`/readiness/${datasetId}`))
}
