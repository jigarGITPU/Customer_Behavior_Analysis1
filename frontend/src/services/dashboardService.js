import api from './api'

export const dashboardService = {
  getDashboardStats: async (retentionType) => {
    const response = await api.get('/dashboard/stats', { params: { retentionType } })
    return { ...response, data: response.data?.data || response.data }
  },
  getRecentActivity: () => api.get('/dashboard/activity')
}
