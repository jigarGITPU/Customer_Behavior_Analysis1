import api from './api'

const unwrap = (response) => ({ ...response, data: response.data?.data || response.data })

export const validationService = {
  runValidation: async (datasetId) => unwrap(await api.post(`/validation/run/${datasetId}`)),
  getReport: async (datasetId) => unwrap(await api.get(`/validation/${datasetId}`))
}
