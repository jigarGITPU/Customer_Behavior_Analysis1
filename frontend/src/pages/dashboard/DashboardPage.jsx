import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import StatsCard from '../../components/common/StatsCard'
import Card from '../../components/common/Card'
import Badge from '../../components/common/Badge'
import Button from '../../components/common/Button'
import AreaChartComponent from '../../components/charts/AreaChartComponent'
import BarChartComponent from '../../components/charts/BarChartComponent'
import LineChartComponent from '../../components/charts/LineChartComponent'
import { CHART_COLORS } from '../../utils/constants'
import { dashboardService } from '../../services/dashboardService'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import { formatDate, formatFileSize, getStatusColor, truncateText } from '../../utils/helpers'
import {
  FiDatabase,
  FiCpu,
  FiTrendingDown,
  FiAlertTriangle,
  FiUserCheck,
  FiArrowRight,
  FiUploadCloud,
  FiPieChart,
  FiTarget,
  FiFileText,
  FiCheckSquare,
  FiCopy,
  FiActivity,
  FiUsers,
  FiZap,
  FiLayers,
  FiFilter
} from 'react-icons/fi'

const DOMAIN_OPTIONS = [
  { value: '', label: 'All Domains' },
  { value: 'customer', label: 'Customer Retention' },
  { value: 'employee', label: 'Employee Retention' }
]

const DashboardPage = () => {
  const [dashboardData, setDashboardData] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [selectedDomain, setSelectedDomain] = useState('')

  const fetchDashboard = async (domain) => {
    try {
      setIsLoading(true)
      const response = await dashboardService.getDashboardStats(domain || undefined)
      setDashboardData(response.data)
    } catch (error) {
      console.error('Failed to load dashboard:', error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchDashboard(selectedDomain)
  }, [selectedDomain])

  const uploadTrendData = dashboardData?.uploadTrend || []
  const validationDistributionData = dashboardData?.validationDistribution || []
  const readinessTrendData = dashboardData?.readinessTrend?.map((item, index) => ({
    label: item.datasetName?.length > 12 ? `${item.datasetName.slice(0, 12)}…` : item.datasetName,
    score: item.score,
    order: index + 1
  })) || []

  const activityStatusData = useMemo(() => {
    const counts = (dashboardData?.recentActivities || []).reduce((accumulator, activity) => {
      const key = activity.status || 'unknown'
      accumulator[key] = (accumulator[key] || 0) + 1
      return accumulator
    }, {})

    return Object.entries(counts).map(([status, count]) => ({ status, count }))
  }, [dashboardData])

  const domainKPIs = dashboardData?.domainKPIs || {}
  const domainDistribution = dashboardData?.domainDistribution || []

  if (isLoading) {
    return <div className="flex justify-center items-center h-64"><LoadingSpinner size="lg" text="Loading dashboard..." /></div>
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dashboard</h1>
          <p className="text-slate-500 mt-1">Overview of your retention metrics and activity.</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-3 py-2">
            <FiFilter className="h-4 w-4 text-slate-400" />
            <select
              value={selectedDomain}
              onChange={(e) => setSelectedDomain(e.target.value)}
              className="text-sm border-0 bg-transparent focus:ring-0 text-slate-700 font-medium cursor-pointer"
            >
              {DOMAIN_OPTIONS.map(opt => (
                <option key={opt.value} value={opt.value}>{opt.label}</option>
              ))}
            </select>
          </div>
          <Link to="/analysis/create">
            <Button icon={FiUploadCloud}>New Analysis</Button>
          </Link>
        </div>
      </div>

      {/* Domain-Specific KPIs */}
      {selectedDomain === 'customer' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <StatsCard title="Total Customers" value={(domainKPIs.totalCustomers || 0).toLocaleString()} icon={FiUsers} accentColor="blue" />
          <StatsCard title="Churn Rate" value={`${domainKPIs.churnRate || 0}%`} icon={FiTrendingDown} accentColor="red" />
          <StatsCard title="Total Datasets" value={dashboardData?.totalDatasets || 0} icon={FiDatabase} accentColor="purple" />
          <StatsCard title="Avg Readiness" value={`${Math.round(dashboardData?.avgReadinessScore || 0)}%`} icon={FiCpu} accentColor="emerald" />
          <StatsCard title="High Risk" value={domainKPIs.highRiskCustomers || 0} icon={FiAlertTriangle} accentColor="amber" />
          <StatsCard title="Retention Score" value={`${domainKPIs.retentionScore || 0}%`} icon={FiTarget} accentColor="teal" />
        </div>
      )}

      {selectedDomain === 'employee' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <StatsCard title="Total Employees" value={(domainKPIs.totalEmployees || 0).toLocaleString()} icon={FiUsers} accentColor="purple" />
          <StatsCard title="Attrition Rate" value={`${domainKPIs.attritionRate || 0}%`} icon={FiTrendingDown} accentColor="red" />
          <StatsCard title="Total Datasets" value={dashboardData?.totalDatasets || 0} icon={FiDatabase} accentColor="blue" />
          <StatsCard title="Avg Readiness" value={`${Math.round(dashboardData?.avgReadinessScore || 0)}%`} icon={FiCpu} accentColor="emerald" />
          <StatsCard title="High Risk" value={domainKPIs.highRiskEmployees || 0} icon={FiAlertTriangle} accentColor="amber" />
          <StatsCard title="Avg Experience" value={`${domainKPIs.avgExperience || 0} yrs`} icon={FiActivity} accentColor="teal" />
        </div>
      )}

      {!selectedDomain && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
          <StatsCard title="Total Records" value={(dashboardData?.totalRecords || 0).toLocaleString()} icon={FiDatabase} accentColor="blue" />
          <StatsCard title="Total Datasets" value={dashboardData?.totalDatasets || 0} icon={FiDatabase} accentColor="purple" />
          <StatsCard title="Avg Readiness" value={`${Math.round(dashboardData?.avgReadinessScore || 0)}%`} icon={FiCpu} accentColor="emerald" />
          <StatsCard title="Validation Reports" value={dashboardData?.totalValidationReports || 0} icon={FiCheckSquare} accentColor="amber" />
          <StatsCard title="Missing Values" value={(dashboardData?.totalMissingValues || 0).toLocaleString()} icon={FiAlertTriangle} accentColor="red" />
          <StatsCard title="Cleaning Jobs" value={dashboardData?.cleaningJobsCompleted || 0} icon={FiUserCheck} accentColor="teal" />
        </div>
      )}

      {/* Domain Distribution Card (only when viewing all) */}
      {!selectedDomain && domainDistribution.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {domainDistribution.map(item => (
            <Card key={item.domain} padding="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className={`h-10 w-10 rounded-full flex items-center justify-center ${item.domain === 'employee' ? 'bg-purple-100 text-purple-600' : 'bg-blue-100 text-blue-600'}`}>
                    {item.domain === 'employee' ? <FiUsers className="h-5 w-5" /> : <FiDatabase className="h-5 w-5" />}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-slate-900 capitalize">{item.domain} Retention</p>
                    <p className="text-xs text-slate-500">{item.count} dataset{item.count !== 1 ? 's' : ''}</p>
                  </div>
                </div>
                <Badge variant={item.domain === 'employee' ? 'purple' : 'info'}>{item.count}</Badge>
              </div>
            </Card>
          ))}
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card title="Dataset Upload Trend" subtitle="Weekly dataset uploads">
          <div className="pt-4">
            <AreaChartComponent
              data={uploadTrendData}
              dataKey="uploads"
              xAxisKey="week"
              color={CHART_COLORS.primary}
            />
          </div>
        </Card>

        <Card title="Validation Status Distribution" subtitle="Counts by validation outcome">
          <div className="pt-4">
            <BarChartComponent
              data={validationDistributionData}
              xAxisKey="status"
              bars={[{ key: 'count', name: 'Reports', color: CHART_COLORS.warning }]}
            />
          </div>
        </Card>

        <Card title="Readiness Trend" subtitle="Recent dataset readiness scores">
          <div className="pt-4">
            <LineChartComponent
              data={readinessTrendData}
              xAxisKey="label"
              lines={[{ key: 'score', name: 'Readiness Score', color: CHART_COLORS.success }]}
            />
          </div>
        </Card>

        <Card title="Processing Activity" subtitle="Recent processing outcomes">
          <div className="pt-4">
            <BarChartComponent
              data={activityStatusData}
              xAxisKey="status"
              bars={[{ key: 'count', name: 'Activities', color: CHART_COLORS.secondary }]}
            />
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 space-y-6">
          <Card
            title="Recent Uploads"
            actions={<Link to="/datasets" className="text-sm font-medium text-primary-600 hover:text-primary-500">View all</Link>}
            padding="p-0"
          >
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Dataset</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Domain</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Date</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Size</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {(dashboardData?.recentUploads || []).map((upload) => (
                    <tr key={upload.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <FiDatabase className="h-5 w-5 text-slate-400 mr-3" />
                          <span className="text-sm font-medium text-slate-900">{truncateText(upload.name, 30)}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant={upload.retentionType === 'employee' ? 'purple' : 'info'} size="sm">
                          {upload.retentionType === 'employee' ? 'Employee' : 'Customer'}
                        </Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{formatDate(upload.date)}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{formatFileSize(upload.size)}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant={getStatusColor(upload.status)}>{upload.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card title="Recent Activity" padding="p-0">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Action</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Dataset</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Time</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {(dashboardData?.recentActivities || []).map((activity) => (
                    <tr key={activity.id} className="hover:bg-slate-50 transition-colors">
                      <td className="px-6 py-4 text-sm text-slate-900">{activity.action}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">{activity.datasetName}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant={getStatusColor(activity.status)}>{activity.status}</Badge>
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500">{activity.executionTimeMs ? `${activity.executionTimeMs} ms` : '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        <div className="xl:col-span-1">
          <Card title="Quick Actions">
            <div className="space-y-3">
              <Link to="/analysis/create" className="block group">
                <div className="flex items-center p-4 rounded-lg border border-slate-200 hover:border-primary-300 hover:bg-primary-50 transition-colors">
                  <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 mr-4">
                    <FiUploadCloud className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-slate-900 group-hover:text-primary-700">New Analysis</h4>
                    <p className="text-xs text-slate-500">Create a retention analysis</p>
                  </div>
                  <FiArrowRight className="h-4 w-4 text-slate-400 group-hover:text-primary-500" />
                </div>
              </Link>

              <Link to="/data-engineering/validation" className="block group">
                <div className="flex items-center p-4 rounded-lg border border-slate-200 hover:border-primary-300 hover:bg-primary-50 transition-colors">
                  <div className="h-10 w-10 rounded-full bg-primary-100 flex items-center justify-center text-primary-600 mr-4">
                    <FiCheckSquare className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-slate-900 group-hover:text-primary-700">Run Validation</h4>
                    <p className="text-xs text-slate-500">Validate uploaded datasets</p>
                  </div>
                  <FiArrowRight className="h-4 w-4 text-slate-400 group-hover:text-primary-500" />
                </div>
              </Link>

              <Link to="/ai/schema-mapper" className="block group">
                <div className="flex items-center p-4 rounded-lg border border-slate-200 hover:border-primary-300 hover:bg-primary-50 transition-colors">
                  <div className="h-10 w-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 mr-4">
                    <FiZap className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-slate-900 group-hover:text-primary-700">Schema Mapper</h4>
                    <p className="text-xs text-slate-500">Auto-map dataset columns</p>
                  </div>
                  <FiArrowRight className="h-4 w-4 text-slate-400 group-hover:text-primary-500" />
                </div>
              </Link>

              <Link to="/ml/prediction" className="block group">
                <div className="flex items-center p-4 rounded-lg border border-slate-200 hover:border-primary-300 hover:bg-primary-50 transition-colors">
                  <div className="h-10 w-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-600 mr-4">
                    <FiTarget className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-slate-900 group-hover:text-primary-700">Run Prediction</h4>
                    <p className="text-xs text-slate-500">Predict churn or attrition</p>
                  </div>
                  <FiArrowRight className="h-4 w-4 text-slate-400 group-hover:text-primary-500" />
                </div>
              </Link>

              <Link to="/ml/segmentation" className="block group">
                <div className="flex items-center p-4 rounded-lg border border-slate-200 hover:border-primary-300 hover:bg-primary-50 transition-colors">
                  <div className="h-10 w-10 rounded-full bg-violet-100 flex items-center justify-center text-violet-600 mr-4">
                    <FiLayers className="h-5 w-5" />
                  </div>
                  <div className="flex-1">
                    <h4 className="text-sm font-medium text-slate-900 group-hover:text-primary-700">Segmentation</h4>
                    <p className="text-xs text-slate-500">Segment customers or employees</p>
                  </div>
                  <FiArrowRight className="h-4 w-4 text-slate-400 group-hover:text-primary-500" />
                </div>
              </Link>
            </div>
          </Card>
        </div>
      </div>
    </div>
  )
}

export default DashboardPage
