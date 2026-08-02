import React, { useState, useEffect } from 'react';
import { FiZap, FiDownload, FiPlay, FiCheck, FiAlertTriangle } from 'react-icons/fi';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import StatsCard from '../../components/common/StatsCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import { useToast } from '../../context/ToastContext';
import { datasetService } from '../../services/datasetService';
import { schemaService } from '../../services/schemaService';
import { generatePDFReport } from '../../utils/pdfExporter';

const SchemaMapperPage = () => {
  const [datasets, setDatasets] = useState([]);
  const [selectedDatasetId, setSelectedDatasetId] = useState('');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [mappings, setMappings] = useState({});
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
      const response = await schemaService.getReport(datasetId);
      const reportData = response.data?.data || response.data;
      setReport(reportData);
      initializeMappings(reportData?.mappings);
    } catch {
      setReport(null);
    } finally {
      setLoading(false);
    }
  };

  const handleRunMapping = async () => {
    if (!selectedDatasetId) return;
    setLoading(true);
    try {
      const response = await schemaService.runMapping(selectedDatasetId);
      const reportData = response.data?.data || response.data;
      setReport(reportData);
      initializeMappings(reportData?.mappings);
      addToast('Schema mapping completed', 'success');
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to run mapping', 'error');
    } finally {
      setLoading(false);
    }
  };

  const initializeMappings = (dataMappings) => {
    if (!dataMappings) return;
    const initialMappings = {};
    dataMappings.forEach(m => {
      initialMappings[m.sourceColumn] = m.targetColumn || '';
    });
    setMappings(initialMappings);
  };

  const handleMappingChange = (sourceColumn, targetColumn) => {
    setMappings(prev => ({ ...prev, [sourceColumn]: targetColumn }));
  };

  const handleApplyMapping = async () => {
    if (!selectedDatasetId) return;
    setLoading(true);
    try {
      await schemaService.applyMapping(selectedDatasetId, mappings);
      addToast('Mappings applied successfully', 'success');
      fetchReport(selectedDatasetId);
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to apply mappings', 'error');
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = () => {
    if (!report) return;
    generatePDFReport({
      title: 'Intelligent Schema Mapping Report',
      datasetName: selectedDataset?.name || selectedDatasetId,
      summary: {
        'Total Columns': report.summary?.totalColumns || 0,
        'Auto-Mapped': report.summary?.autoMapped || 0,
        'Suggested': report.summary?.suggested || 0,
        'Unmapped': report.summary?.unmapped || 0
      },
      tables: [{
        title: 'Column Mappings',
        headers: ['Source Column', 'Target Column', 'Confidence', 'Method', 'Status'],
        rows: (report.mappings || []).map(m => [
          m.sourceColumn,
          m.targetColumn || 'Unmapped',
          typeof m.confidence === 'number' ? `${(m.confidence * (m.confidence <= 1 ? 100 : 1)).toFixed(1)}%` : m.confidence,
          m.method,
          m.status
        ])
      }]
    });
  };

  const getStatusColor = (status) => {
    switch (status?.toLowerCase()) {
      case 'auto': return 'success';
      case 'suggested': return 'warning';
      case 'unmapped': return 'danger';
      default: return 'neutral';
    }
  };

  const selectedDataset = datasets.find(d => d.id === selectedDatasetId);

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Intelligent Schema Mapping</h1>
          <p className="text-slate-500 mt-1">Automatically map dataset columns to standard schemas.</p>
        </div>
      </div>

      <Card className="flex items-center space-x-4 p-4">
        <div className="flex-1 max-w-md">
          <select
            className="form-select block w-full rounded-md border-slate-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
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
        </div>
        {selectedDataset && selectedDataset.retentionType && (
          <Badge variant="primary">{selectedDataset.retentionType}</Badge>
        )}
        <Button onClick={handleRunMapping} disabled={!selectedDatasetId || loading} icon={FiPlay}>
          Run Schema Mapping
        </Button>
      </Card>

      {loading ? (
        <Card className="p-12 flex justify-center">
          <LoadingSpinner size="lg" text="Processing schema mapping..." />
        </Card>
      ) : report ? (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Mapping Results</h2>
            <Button variant="outline" onClick={downloadReport} icon={FiDownload}>Download Report</Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard title="Total Columns" value={report.summary?.totalColumns || 0} icon={FiZap} accentColor="neutral" />
            <StatsCard title="Auto-Mapped" value={report.summary?.autoMapped || 0} icon={FiCheck} accentColor="success" />
            <StatsCard title="Suggested" value={report.summary?.suggested || 0} icon={FiAlertTriangle} accentColor="warning" />
            <StatsCard title="Unmapped" value={report.summary?.unmapped || 0} icon={FiAlertTriangle} accentColor="danger" />
          </div>

          <Card title="Mapping Table" padding="p-0">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Source Column</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Target Column</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Confidence %</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Method</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {report.mappings?.map((mapping, index) => (
                    <tr key={index} className="hover:bg-slate-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{mapping.sourceColumn}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        {mapping.status === 'auto' ? (
                          <span className="text-slate-900">{mapping.targetColumn}</span>
                        ) : (
                          <select
                            className="form-select block w-full rounded-md border-slate-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
                            value={mappings[mapping.sourceColumn] || ''}
                            onChange={(e) => handleMappingChange(mapping.sourceColumn, e.target.value)}
                          >
                            <option value="">Select Target...</option>
                            {report.availableTargets?.map((target) => (
                              <option key={target} value={target}>{target}</option>
                            ))}
                          </select>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">
                        {mapping.confidence ? `${mapping.confidence <= 1 ? (mapping.confidence * 100).toFixed(1) : mapping.confidence}%` : '-'}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{mapping.method}</td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant={getStatusColor(mapping.status)}>{mapping.status}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-4 border-t border-slate-200 flex justify-end">
              <Button onClick={handleApplyMapping} icon={FiCheck}>Apply Mapping</Button>
            </div>
          </Card>
        </div>
      ) : (
        <EmptyState title="No Schema Mapping Report" description="Run mapping to analyze this dataset." icon={FiZap} />
      )}
    </div>
  );
};

export default SchemaMapperPage;
