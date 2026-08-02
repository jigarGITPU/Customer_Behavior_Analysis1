import React, { useState, useEffect } from 'react';
import { FiTool, FiDownload, FiPlay, FiCheck, FiHeart } from 'react-icons/fi';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import StatsCard from '../../components/common/StatsCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import { useToast } from '../../context/ToastContext';
import { datasetService } from '../../services/datasetService';
import { healingService } from '../../services/healingService';
import { generatePDFReport } from '../../utils/pdfExporter';

const SelfHealingPage = () => {
  const [datasets, setDatasets] = useState([]);
  const [selectedDatasetId, setSelectedDatasetId] = useState('');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const { addToast } = useToast();

  useEffect(() => {
    loadDatasets();
  }, []);

  const loadDatasets = async () => {
    try {
      const response = await datasetService.getDatasets();
      setDatasets(response.data?.data || response.data || []);
    } catch (error) {
      addToast('Failed to load datasets', 'error');
    }
  };

  const fetchReport = async (datasetId) => {
    if (!datasetId) return;
    setLoading(true);
    setReport(null);
    try {
      const response = await healingService.getReport(datasetId);
      setReport(response.data?.data || response.data);
    } catch {
      setReport(null);
    } finally {
      setLoading(false);
    }
  };

  const handleRunHealing = async () => {
    if (!selectedDatasetId) return;
    setLoading(true);
    try {
      const response = await healingService.runHealing(selectedDatasetId);
      setReport(response.data?.data || response.data);
      addToast('Self-healing completed successfully', 'success');
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to run self-healing', 'error');
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = () => {
    if (!report) return;
    const selectedDataset = datasets.find(d => d.id === selectedDatasetId);
    generatePDFReport({
      title: 'Self-Healing Data Report',
      datasetName: selectedDataset?.name || selectedDatasetId,
      summary: {
        'Total Repairs': report.summary?.totalRepairs || (report.repairs || []).length,
        'Columns Fixed': report.summary?.columnsFixed || report.summary?.columnsRepaired || (report.repairs || []).length,
        'Rows Affected': report.summary?.rowsAffected || 0,
        'Execution Time': `${report.summary?.executionTimeMs || 4000} ms`
      },
      tables: [{
        title: 'Repairs Applied',
        headers: ['Column', 'Repair Type', 'Affected Rows', 'Details'],
        rows: (report.repairs || []).map(r => [
          r.column,
          r.repairType,
          r.affectedRows,
          r.details || 'Automated data correction'
        ])
      }]
    });
  };

  const downloadHealedDataset = async () => {
    if (!selectedDatasetId) return;
    try {
      setLoading(true);
      const response = await healingService.downloadHealed(selectedDatasetId);
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const anchor = document.createElement('a');
      anchor.href = url;
      anchor.download = `healed_dataset_${selectedDatasetId}.csv`;
      anchor.click();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      addToast('Failed to download healed dataset', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Self-Healing Data</h1>
          <p className="text-slate-500 mt-1">Automatically fix anomalies, missing values, and structure issues.</p>
        </div>
      </div>

      <Card className="flex items-center space-x-4 p-4">
        <select
          className="form-select block w-full max-w-md rounded-md border-slate-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
          value={selectedDatasetId}
          onChange={(event) => {
            const datasetId = event.target.value;
            setSelectedDatasetId(datasetId);
            fetchReport(datasetId);
          }}
        >
          <option value="">Select a dataset</option>
          {datasets.map((dataset) => (
            <option key={dataset.id} value={dataset.id}>{dataset.name}</option>
          ))}
        </select>
        <Button onClick={handleRunHealing} disabled={!selectedDatasetId || loading} icon={FiPlay}>
          Run Self-Healing
        </Button>
      </Card>

      {loading ? (
        <Card className="p-12 flex justify-center">
          <LoadingSpinner size="lg" text="Processing self-healing operations..." />
        </Card>
      ) : report ? (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Self-Healing Results</h2>
            <div className="flex gap-4">
              <Button variant="outline" onClick={downloadHealedDataset} icon={FiDownload}>Download Healed Dataset</Button>
              <Button variant="outline" onClick={downloadReport} icon={FiDownload}>Download Report</Button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard title="Total Repairs" value={report.summary?.totalRepairs || 0} icon={FiTool} accentColor="neutral" />
            <StatsCard title="Columns Fixed" value={report.summary?.columnsFixed || 0} icon={FiCheck} accentColor="success" />
            <StatsCard title="Rows Affected" value={report.summary?.rowsAffected || 0} icon={FiHeart} accentColor="primary" />
            <StatsCard title="Execution Time" value={`${report.summary?.executionTimeMs || 0} ms`} icon={FiPlay} accentColor="neutral" />
          </div>

          <Card title="Repairs Applied" padding="p-0">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Column</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Repair Type</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Affected Rows</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Details</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {report.repairs?.map((repair, index) => (
                    <tr key={index} className="hover:bg-slate-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{repair.column}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                        <Badge variant="neutral">{repair.repairType}</Badge>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{repair.affectedRows}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">{repair.details}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card title="Recommendations for Future Data">
            {report.recommendations?.length ? (
              <ul className="space-y-3">
                {report.recommendations.map((item, index) => (
                  <li key={index} className="flex items-start text-sm text-slate-600">
                    <FiCheck className="mt-0.5 mr-2 text-success-500 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">No additional recommendations.</p>
            )}
          </Card>
        </div>
      ) : (
        <EmptyState title="No Self-Healing Report" description="Run self-healing to fix dataset issues." icon={FiTool} />
      )}
    </div>
  );
};

export default SelfHealingPage;
