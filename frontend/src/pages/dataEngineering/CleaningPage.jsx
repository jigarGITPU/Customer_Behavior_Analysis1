import React, { useEffect, useState } from 'react'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import EmptyState from '../../components/common/EmptyState'
import StatsCard from '../../components/common/StatsCard'
import { cleaningService } from '../../services/cleaningService'
import { datasetService } from '../../services/datasetService'
import { useToast } from '../../context/ToastContext'
import { FiCheckCircle, FiDownload, FiInfo, FiPlay, FiTool, FiTrash2 } from 'react-icons/fi'

const CleaningPage = () => {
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
      const response = await cleaningService.getReport(datasetId)
      setReport(response.data)
    } catch {
      setReport(null)
    } finally {
      setIsLoading(false)
    }
  }

  const handleRunCleaning = async () => {
    if (!selectedDatasetId) return
    setIsLoading(true)
    try {
      const response = await cleaningService.runCleaning(selectedDatasetId)
      setReport(response.data)
      addToast('Cleaning completed', 'success')
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to run cleaning', 'error')
    } finally {
      setIsLoading(false)
    }
  }

  const downloadJsonReport = () => {
    if (!report) return
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
    const url = window.URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `cleaning_report_${report.datasetId}.json`
    anchor.click()
    window.URL.revokeObjectURL(url)
  }

  const downloadCleanedDataset = async () => {
    if (!selectedDatasetId) return
    try {
      const response = await cleaningService.downloadCleanedDataset(selectedDatasetId)
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const anchor = document.createElement('a')
      const disposition = response.headers['content-disposition'] || ''
      const match = disposition.match(/filename="?([^\"]+)"?/) 
      anchor.href = url
      anchor.setAttribute('download', match?.[1] || 'cleaned-dataset.csv')
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      window.URL.revokeObjectURL(url)
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to download cleaned dataset', 'error')
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dataset Cleaning</h1>
          <p className="text-slate-500 mt-1">Clean and prepare your dataset for analysis.</p>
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
        <Button onClick={handleRunCleaning} disabled={!selectedDatasetId || isLoading} icon={FiPlay}>
          Run Cleaning
        </Button>
      </Card>

      {isLoading ? (
        <Card className="p-12 flex justify-center"><LoadingSpinner size="lg" text="Processing cleaning..." /></Card>
      ) : report ? (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Cleaning Report</h2>
            <div className="flex items-center gap-4">
              <Button variant="primary" onClick={downloadCleanedDataset} icon={FiDownload}>Download Dataset</Button>
              <Button variant="outline" onClick={downloadJsonReport} icon={FiDownload}>Download JSON</Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard title="Original Rows" value={report.originalRowCount || 0} icon={FiInfo} accentColor="neutral" />
            <StatsCard title="Cleaned Rows" value={report.cleanedRowCount || 0} icon={FiCheckCircle} accentColor="success" />
            <StatsCard title="Rows Removed" value={report.summary?.rowsRemoved || 0} icon={FiTrash2} accentColor="danger" />
            <StatsCard title="Operations" value={report.summary?.totalOperations || 0} icon={FiTool} accentColor="primary" />
          </div>

          <Card title="Cleaning Operations" padding="p-0">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Operation</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Rows Affected</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Columns Affected</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Details</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {report.operations?.map((operation, index) => (
                    <tr key={index} className="hover:bg-slate-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{operation.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{operation.rowsAffected}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{operation.columnsAffected}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">{operation.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-4 border-t border-slate-200 bg-slate-50 text-sm text-slate-500">
              Total Execution Time: {report.summary?.executionTimeMs || 0} ms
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
        <EmptyState title="No Cleaning Report" description="Run cleaning to process this dataset." icon={FiTool} />
      )}
    </div>
  )
}

export default CleaningPage
