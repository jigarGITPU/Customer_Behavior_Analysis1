import React, { useEffect, useState } from 'react'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import EmptyState from '../../components/common/EmptyState'
import StatsCard from '../../components/common/StatsCard'
import BarChartComponent from '../../components/charts/BarChartComponent'
import { datasetService } from '../../services/datasetService'
import { missingValueService } from '../../services/missingValueService'
import { useToast } from '../../context/ToastContext'
import { CHART_COLORS } from '../../utils/constants'
import { formatPercentage } from '../../utils/helpers'
import { FiAlertCircle, FiPlay } from 'react-icons/fi'

const MissingValuesPage = () => {
  const [datasets, setDatasets] = useState([])
  const [selectedDatasetId, setSelectedDatasetId] = useState('')
  const [report, setReport] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const { addToast } = useToast()

  useEffect(() => {
    const initialize = async () => {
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
    initialize()
  }, [addToast])

  const fetchReport = async (datasetId) => {
    if (!datasetId) return
    setIsLoading(true)
    setReport(null)
    try {
      const response = await missingValueService.getReport(datasetId)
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
      const response = await missingValueService.runAnalysis(selectedDatasetId)
      setReport(response.data)
      addToast('Missing value analysis completed', 'success')
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to generate analysis', 'error')
    } finally {
      setIsLoading(false)
    }
  }

  const chartData = (report?.columnWise || [])
    .filter((column) => column.missingCount > 0)
    .slice(0, 10)
    .map((column) => ({ name: column.column, missing: column.percentage }))

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Missing Value Analysis</h1>
          <p className="text-slate-500 mt-1">Analyze and resolve missing values in your dataset.</p>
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
          Generate Analysis
        </Button>
      </Card>

      {isLoading ? (
        <Card className="p-12 flex justify-center"><LoadingSpinner size="lg" text="Analyzing missing values..." /></Card>
      ) : report ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard title="Missing Cells" value={report.summary?.missingCells || 0} icon={FiAlertCircle} accentColor="danger" />
            <StatsCard title="Missing Rows" value={report.summary?.missingRows || 0} icon={FiAlertCircle} accentColor="warning" />
            <StatsCard title="Missing Columns" value={report.summary?.missingColumns || 0} icon={FiAlertCircle} accentColor="neutral" />
            <StatsCard title="Overall Missing %" value={formatPercentage(report.summary?.missingPercentage || 0)} icon={FiAlertCircle} accentColor="warning" />
          </div>

          <Card title="Column-wise Missing Percentage">
            {chartData.length ? (
              <div className="pt-4">
                <BarChartComponent
                  data={chartData}
                  xAxisKey="name"
                  bars={[{ key: 'missing', name: 'Missing %', color: CHART_COLORS.warning }]}
                />
              </div>
            ) : (
              <p className="text-sm text-slate-500">No columns with missing values were found.</p>
            )}
          </Card>

          <Card title="Column-wise Missing Values" padding="p-0">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Column</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Missing Count</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Missing %</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Suggested Imputation</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {report.columnWise?.map((column) => (
                    <tr key={column.column} className="hover:bg-slate-50">
                      <td className="px-6 py-4 text-sm font-medium text-slate-900">{column.column}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">{column.missingCount}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">{formatPercentage(column.percentage || 0)}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">{column.suggestedImputation}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card title="Rows With Missing Values" padding="p-0">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Row Index</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Missing Count</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Missing %</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {report.rowWise?.filter((row) => row.missingCount > 0).slice(0, 25).map((row) => (
                    <tr key={row.rowIndex} className="hover:bg-slate-50">
                      <td className="px-6 py-4 text-sm font-medium text-slate-900">{row.rowIndex}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">{row.missingCount}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">{formatPercentage(row.percentage || 0)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card title="Recommendations">
            {report.recommendations?.length ? (
              <ul className="space-y-2 text-sm text-slate-600">
                {report.recommendations.map((item, index) => <li key={index}>• {item}</li>)}
              </ul>
            ) : <p className="text-sm text-slate-500">No recommendations provided.</p>}
          </Card>
        </div>
      ) : (
        <EmptyState title="No Analysis Available" description="Run analysis to find missing values." icon={FiAlertCircle} />
      )}
    </div>
  )
}

export default MissingValuesPage
