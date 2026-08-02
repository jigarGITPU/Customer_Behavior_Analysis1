import React, { useEffect, useMemo, useState } from 'react'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import EmptyState from '../../components/common/EmptyState'
import StatsCard from '../../components/common/StatsCard'
import Tabs from '../../components/common/Tabs'
import BarChartComponent from '../../components/charts/BarChartComponent'
import { statisticsService } from '../../services/statisticsService'
import { datasetService } from '../../services/datasetService'
import { useToast } from '../../context/ToastContext'
import { FiBarChart2, FiDatabase, FiPlay } from 'react-icons/fi'
import { formatFileSize, formatNumber } from '../../utils/helpers'
import { CHART_COLORS } from '../../utils/constants'

const formatMetric = (value) => {
  if (value === null || value === undefined || Number.isNaN(value)) return '—'
  if (typeof value === 'number') return Number.isInteger(value) ? value : value.toFixed(2)
  return value
}

const StatisticsPage = () => {
  const [datasets, setDatasets] = useState([])
  const [selectedDatasetId, setSelectedDatasetId] = useState('')
  const [report, setReport] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('overview')
  const { addToast } = useToast()

  useEffect(() => {
    const fetchDatasets = async () => {
      try {
        const response = await datasetService.getDatasets()
        setDatasets(response.data || [])
        if (response.data?.length) {
          const datasetId = response.data[0].id
          setSelectedDatasetId(datasetId)
          await fetchReport(datasetId)
        }
      } catch {
        addToast('Failed to load datasets', 'error')
      }
    }
    fetchDatasets()
  }, [addToast])

  const fetchReport = async (datasetId) => {
    if (!datasetId) return
    setIsLoading(true)
    setReport(null)
    try {
      const response = await statisticsService.getReport(datasetId)
      setReport(response.data)
    } catch {
      setReport(null)
    } finally {
      setIsLoading(false)
    }
  }

  const handleGenerate = async () => {
    if (!selectedDatasetId) return
    setIsLoading(true)
    try {
      const response = await statisticsService.runStatistics(selectedDatasetId)
      setReport(response.data)
      addToast('Statistics generated', 'success')
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to generate statistics', 'error')
    } finally {
      setIsLoading(false)
    }
  }

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <FiDatabase /> },
    { id: 'numeric', label: 'Numeric Stats', icon: <FiBarChart2 /> },
    { id: 'categorical', label: 'Categorical Stats', icon: <FiBarChart2 /> },
    { id: 'correlations', label: 'Correlations', icon: <FiBarChart2 /> }
  ]

  const numericEntries = Object.entries(report?.numericStats || {})
  const categoricalEntries = Object.entries(report?.categoricalStats || {})
  const correlationColumns = Object.keys(report?.correlationMatrix || {})

  const topMissingColumns = useMemo(() => {
    return Object.entries(report?.columnProfiles || {})
      .map(([name, profile]) => ({ name, missing: profile.missingPercentage || 0 }))
      .filter((entry) => entry.missing > 0)
      .sort((a, b) => b.missing - a.missing)
      .slice(0, 10)
  }, [report])

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dataset Statistics</h1>
          <p className="text-slate-500 mt-1">Detailed statistical analysis of your dataset.</p>
        </div>
      </div>

      <Card className="flex items-center space-x-4 p-4">
        <select
          className="form-select block w-full max-w-md rounded-md border-slate-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
          value={selectedDatasetId}
          onChange={(event) => {
            const datasetId = event.target.value
            setSelectedDatasetId(datasetId)
            fetchReport(datasetId)
          }}
        >
          <option value="">Select a dataset</option>
          {datasets.map((dataset) => (
            <option key={dataset.id} value={dataset.id}>{dataset.name}</option>
          ))}
        </select>
        <Button onClick={handleGenerate} disabled={!selectedDatasetId || isLoading} icon={FiPlay}>
          Generate Statistics
        </Button>
      </Card>

      {isLoading ? (
        <Card className="p-12 flex justify-center"><LoadingSpinner size="lg" text="Generating statistics..." /></Card>
      ) : report ? (
        <div className="space-y-6">
          <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />

          {activeTab === 'overview' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                <StatsCard title="Rows" value={formatNumber(report.overview?.rows || 0)} icon={FiDatabase} accentColor="primary" />
                <StatsCard title="Columns" value={report.overview?.columns || 0} icon={FiDatabase} accentColor="primary" />
                <StatsCard title="File Size" value={formatFileSize(report.overview?.fileSize || 0)} icon={FiDatabase} accentColor="neutral" />
                <StatsCard title="Missing Values" value={formatNumber(report.overview?.totalMissingValues || 0)} icon={FiDatabase} accentColor="warning" />
                <StatsCard title="Duplicate Rows" value={formatNumber(report.overview?.duplicateRows || 0)} icon={FiDatabase} accentColor="danger" />
                <StatsCard title="Unique Values" value={formatNumber(report.overview?.totalUniqueValues || 0)} icon={FiBarChart2} accentColor="success" />
                <StatsCard title="Numeric Columns" value={report.overview?.numericColumns || 0} icon={FiBarChart2} accentColor="info" />
                <StatsCard title="Categorical Columns" value={report.overview?.categoricalColumns || 0} icon={FiBarChart2} accentColor="info" />
                <StatsCard title="Date Columns" value={report.overview?.dateColumns || 0} icon={FiBarChart2} accentColor="info" />
                <StatsCard title="Boolean Columns" value={report.overview?.booleanColumns || 0} icon={FiBarChart2} accentColor="info" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <Card title="Column Type Profiles" padding="p-0">
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200">
                      <thead className="bg-slate-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Column</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Type</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Missing %</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Unique Values</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-slate-200">
                        {Object.entries(report.columnProfiles || {}).map(([column, profile]) => (
                          <tr key={column} className="hover:bg-slate-50">
                            <td className="px-6 py-4 text-sm font-medium text-slate-900">{column}</td>
                            <td className="px-6 py-4 text-sm text-slate-500">{profile.type}</td>
                            <td className="px-6 py-4 text-sm text-slate-500">{formatMetric(profile.missingPercentage)}%</td>
                            <td className="px-6 py-4 text-sm text-slate-500">{formatNumber(profile.uniqueCount)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>

                <Card title="Top Missing Columns">
                  {topMissingColumns.length ? (
                    <div className="pt-4">
                      <BarChartComponent
                        data={topMissingColumns}
                        xAxisKey="name"
                        bars={[{ key: 'missing', name: 'Missing %', color: CHART_COLORS.warning }]}
                      />
                    </div>
                  ) : (
                    <p className="text-sm text-slate-500">No missing values were detected in the dataset.</p>
                  )}
                </Card>
              </div>
            </div>
          )}

          {activeTab === 'numeric' && (
            <Card title="Numeric Statistics" padding="p-0">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Column</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Mean</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Median</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Mode</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Variance</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Std Dev</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Min</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Q1</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Q3</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Max</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {numericEntries.map(([column, stats]) => (
                      <tr key={column} className="hover:bg-slate-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{column}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{formatMetric(stats.mean)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{formatMetric(stats.median)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{formatMetric(stats.mode)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{formatMetric(stats.variance)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{formatMetric(stats.stdDev)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{formatMetric(stats.min)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{formatMetric(stats.q1)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{formatMetric(stats.q3)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{formatMetric(stats.max)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {activeTab === 'categorical' && (
            <Card title="Categorical Statistics" padding="p-0">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Column</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Unique Count</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Most Frequent</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Least Frequent</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Distribution Sample</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {categoricalEntries.map(([column, stats]) => (
                      <tr key={column} className="hover:bg-slate-50 align-top">
                        <td className="px-6 py-4 text-sm font-medium text-slate-900">{column}</td>
                        <td className="px-6 py-4 text-sm text-slate-500">{formatNumber(stats.uniqueCount)}</td>
                        <td className="px-6 py-4 text-sm text-slate-500">{formatMetric(stats.mostFrequent)}</td>
                        <td className="px-6 py-4 text-sm text-slate-500">{formatMetric(stats.leastFrequent)}</td>
                        <td className="px-6 py-4 text-xs text-slate-500 whitespace-pre-wrap">
                          {(stats.distribution || []).slice(0, 5).map((entry) => `${entry.value}: ${entry.count}`).join('\n') || '—'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {activeTab === 'correlations' && (
            <Card title="Correlation Matrix">
              {correlationColumns.length ? (
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200 text-sm text-center border">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="p-2 border font-medium text-slate-500"></th>
                        {correlationColumns.map((column) => (
                          <th key={column} className="p-2 border font-medium text-slate-500">{column}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {correlationColumns.map((rowColumn) => (
                        <tr key={rowColumn}>
                          <th className="p-2 border font-medium text-slate-900 bg-slate-50 text-left">{rowColumn}</th>
                          {correlationColumns.map((column) => {
                            const value = report.correlationMatrix?.[rowColumn]?.[column] ?? 0
                            const cellClass = value > 0.7 ? 'bg-success-100' : value < -0.7 ? 'bg-danger-100' : value !== 0 ? 'bg-primary-50' : 'bg-white'
                            return <td key={`${rowColumn}-${column}`} className={`p-2 border ${cellClass}`}>{formatMetric(value)}</td>
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : (
                <p className="text-sm text-slate-500">At least two numeric columns are required to compute a correlation matrix.</p>
              )}
            </Card>
          )}
        </div>
      ) : (
        <EmptyState title="No Statistics Available" description="Run analysis to view statistics." icon={FiBarChart2} />
      )}
    </div>
  )
}

export default StatisticsPage
