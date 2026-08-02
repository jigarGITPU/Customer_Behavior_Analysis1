import api from './api'

const unwrap = (response) => ({ ...response, data: response.data?.data || response.data })

export const statisticsService = {
  runStatistics: async (datasetId) => unwrap(await api.post(`/statistics/run/${datasetId}`)),
  getReport: async (datasetId) => unwrap(await api.get(`/statistics/${datasetId}`))
}
