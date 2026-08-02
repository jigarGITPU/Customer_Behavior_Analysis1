import React, { useEffect, useMemo, useState } from 'react'
import Card from '../../components/common/Card'
import Button from '../../components/common/Button'
import LoadingSpinner from '../../components/common/LoadingSpinner'
import EmptyState from '../../components/common/EmptyState'
import StatsCard from '../../components/common/StatsCard'
import Tabs from '../../components/common/Tabs'
import { datasetService } from '../../services/datasetService'
import { duplicateService } from '../../services/duplicateService'
import { useToast } from '../../context/ToastContext'
import { formatPercentage } from '../../utils/helpers'
import { FiCopy, FiDownload, FiPlay } from 'react-icons/fi'

const flattenDuplicateGroups = (groupMap = {}) => {
  return Object.entries(groupMap).flatMap(([column, entries]) =>
    (entries || []).map((entry, index) => ({
      id: `${column}-${entry.value}-${index}`,
      column,
      value: entry.value,
      count: entry.count,
      rows: entry.rows || []
    }))
  )
}

const DuplicatesPage = () => {
  const [datasets, setDatasets] = useState([])
  const [selectedDatasetId, setSelectedDatasetId] = useState('')
  const [report, setReport] = useState(null)
  const [isLoading, setIsLoading] = useState(false)
  const [activeTab, setActiveTab] = useState('rows')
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
      const response = await duplicateService.getReport(datasetId)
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
      const response = await duplicateService.runAnalysis(selectedDatasetId)
      setReport(response.data)
      addToast('Duplicate detection completed', 'success')
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to generate analysis', 'error')
    } finally {
      setIsLoading(false)
    }
  }

  const duplicateIdentityEntries = useMemo(() => ({
    customerIds: flattenDuplicateGroups(report?.duplicateCustomerIds),
    emails: flattenDuplicateGroups(report?.duplicateEmails),
    phones: flattenDuplicateGroups(report?.duplicatePhoneNumbers),
    transactions: flattenDuplicateGroups(report?.duplicateTransactions)
  }), [report])

  const tabs = [
    { id: 'rows', label: 'Duplicate Rows' },
    { id: 'customerIds', label: 'Customer IDs' },
    { id: 'emails', label: 'Emails' },
    { id: 'phones', label: 'Phones' },
    { id: 'transactions', label: 'Transactions' }
  ]

  const downloadJson = () => {
    if (!report) return
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' })
    const url = window.URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `duplicate_report_${report.datasetId}.json`
    anchor.click()
    window.URL.revokeObjectURL(url)
  }

  const currentEntries = activeTab === 'rows'
    ? (report?.duplicateRows || []).map((row, index) => ({ id: `${row.rowIndex}-${index}`, ...row }))
    : duplicateIdentityEntries[activeTab] || []

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Duplicate Detection</h1>
          <p className="text-slate-500 mt-1">Identify duplicate records in your dataset.</p>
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
          Detect Duplicates
        </Button>
      </Card>

      {isLoading ? (
        <Card className="p-12 flex justify-center"><LoadingSpinner size="lg" text="Analyzing duplicates..." /></Card>
      ) : report ? (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Duplicate Report</h2>
            <Button variant="outline" onClick={downloadJson} icon={FiDownload}>Download JSON</Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-4">
            <StatsCard title="Duplicate Rows" value={report.summary?.duplicateRows || 0} icon={FiCopy} accentColor="danger" />
            <StatsCard title="Duplicate %" value={formatPercentage(report.summary?.duplicatePercentage || 0)} icon={FiCopy} accentColor="warning" />
            <StatsCard title="Customer ID Matches" value={report.summary?.duplicateCustomerIds || 0} icon={FiCopy} accentColor="neutral" />
            <StatsCard title="Email Matches" value={report.summary?.duplicateEmails || 0} icon={FiCopy} accentColor="neutral" />
            <StatsCard title="Phone Matches" value={report.summary?.duplicatePhoneNumbers || 0} icon={FiCopy} accentColor="neutral" />
            <StatsCard title="Transaction Matches" value={report.summary?.duplicateTransactions || 0} icon={FiCopy} accentColor="neutral" />
          </div>

          <Card padding="p-0">
            <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} className="px-6" />
            <div className="p-6 overflow-x-auto">
              {activeTab === 'rows' ? (
                currentEntries.length ? (
                  <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Row Index</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Duplicate Of</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Record Preview</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                      {currentEntries.slice(0, 50).map((row) => (
                        <tr key={row.id} className="hover:bg-slate-50 align-top">
                          <td className="px-6 py-4 text-sm font-medium text-slate-900">{row.rowIndex}</td>
                          <td className="px-6 py-4 text-sm text-slate-500">{row.duplicateOf}</td>
                          <td className="px-6 py-4 text-xs text-slate-500 whitespace-pre-wrap">{JSON.stringify(row.record)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                ) : <p className="text-sm text-slate-500">No duplicate rows were detected.</p>
              ) : currentEntries.length ? (
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Column</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Value</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Occurrences</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Row Indexes</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {currentEntries.slice(0, 50).map((entry) => (
                      <tr key={entry.id} className="hover:bg-slate-50 align-top">
                        <td className="px-6 py-4 text-sm font-medium text-slate-900">{entry.column}</td>
                        <td className="px-6 py-4 text-sm text-slate-500">{entry.value}</td>
                        <td className="px-6 py-4 text-sm text-slate-500">{entry.count}</td>
                        <td className="px-6 py-4 text-sm text-slate-500">{entry.rows.map((row) => row.rowIndex).join(', ')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              ) : <p className="text-sm text-slate-500">No duplicate values were detected for this category.</p>}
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
        <EmptyState title="No Analysis Available" description="Run analysis to detect duplicates." icon={FiCopy} />
      )}
    </div>
  )
}

export default DuplicatesPage
