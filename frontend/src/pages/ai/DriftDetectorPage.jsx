import React, { useState, useEffect } from 'react';
import { FiRefreshCw, FiAlertTriangle, FiTrendingUp, FiPlay, FiDownload } from 'react-icons/fi';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import StatsCard from '../../components/common/StatsCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import { useToast } from '../../context/ToastContext';
import { datasetService } from '../../services/datasetService';
import { driftService } from '../../services/driftService';
import { generatePDFReport } from '../../utils/pdfExporter';

const DriftDetectorPage = () => {
  const [datasets, setDatasets] = useState([]);
  const [selectedDatasetId, setSelectedDatasetId] = useState('');
  const [referenceDatasetId, setReferenceDatasetId] = useState('');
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
      const response = await driftService.getReport(datasetId);
      const reportData = response.data?.data || response.data;
      setReport(reportData);
      if (reportData?.referenceDatasetId) {
        setReferenceDatasetId(reportData.referenceDatasetId);
      }
    } catch {
      setReport(null);
    } finally {
      setLoading(false);
    }
  };

  const handleRunDetection = async () => {
    if (!selectedDatasetId || !referenceDatasetId) return;
    setLoading(true);
    try {
      const response = await driftService.runDetection(selectedDatasetId, referenceDatasetId);
      const reportData = response.data?.data || response.data;
      setReport(reportData);
      addToast('Drift detection completed', 'success');
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to run drift detection', 'error');
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = () => {
    if (!report) return;
    const selectedDataset = datasets.find(d => d.id === selectedDatasetId);
    generatePDFReport({
      title: 'Data Drift Detection Report',
      datasetName: selectedDataset?.name || selectedDatasetId,
      summary: {
        'Total Features': report.summary?.totalFeatures || (report.features || []).length,
        'Drifted Features': report.summary?.driftedFeatures || 0,
        'Overall Severity': report.overallSeverity || 'None'
      },
      tables: [{
        title: 'Feature Drift Analysis',
        headers: ['Feature Name', 'PSI', 'KS Stat', 'KS P-Value', 'JS Distance', 'Drift Detected', 'Severity'],
        rows: (report.features || []).map(f => [
          f.name || f.feature,
          typeof f.psi === 'number' ? f.psi.toFixed(4) : (f.psi || '0.0000'),
          typeof f.ksStat === 'number' ? f.ksStat.toFixed(4) : (f.ksStat || '0.0000'),
          typeof f.ksPvalue === 'number' ? f.ksPvalue.toFixed(4) : (f.ksPvalue || '1.0000'),
          typeof f.jsDistance === 'number' ? f.jsDistance.toFixed(4) : (f.jsDistance || '0.0000'),
          f.driftDetected ? 'Yes' : 'No',
          f.severity || 'None'
        ])
      }],
      recommendations: report.recommendations || ['No critical distribution drift detected across features.']
    });
  };

  const getSeverityColor = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'none': return 'success';
      case 'low': return 'warning';
      case 'medium': return 'warning'; // Using warning as there's no orange typically in the strict palette, but we can stick to neutral/warning/danger
      case 'high': return 'danger';
      default: return 'neutral';
    }
  };

  const getSeverityRowColor = (severity) => {
    switch (severity?.toLowerCase()) {
      case 'none': return 'bg-success-50';
      case 'low': return 'bg-warning-50';
      case 'medium': return 'bg-orange-50'; // Tailwind default orange
      case 'high': return 'bg-danger-50';
      default: return '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Data Drift Detection</h1>
          <p className="text-slate-500 mt-1">Detect statistical changes in your data over time.</p>
        </div>
      </div>

      <Card className="flex flex-col md:flex-row items-end space-y-4 md:space-y-0 md:space-x-4 p-4">
        <div className="flex-1 w-full">
          <label className="block text-sm font-medium text-slate-700 mb-1">Current Dataset</label>
          <select
            className="form-select block w-full rounded-md border-slate-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
            value={selectedDatasetId}
            onChange={(event) => {
              const datasetId = event.target.value;
              setSelectedDatasetId(datasetId);
              fetchReport(datasetId);
            }}
          >
            <option value="">Select current dataset</option>
            {datasets.map((dataset) => (
              <option key={dataset.id} value={dataset.id}>{dataset.name}</option>
            ))}
          </select>
        </div>
        <div className="flex-1 w-full">
          <label className="block text-sm font-medium text-slate-700 mb-1">Reference Dataset</label>
          <select
            className="form-select block w-full rounded-md border-slate-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
            value={referenceDatasetId}
            onChange={(event) => setReferenceDatasetId(event.target.value)}
          >
            <option value="">Select reference dataset</option>
            {datasets.map((dataset) => (
              <option key={dataset.id} value={dataset.id}>{dataset.name}</option>
            ))}
          </select>
        </div>
        <Button onClick={handleRunDetection} disabled={!selectedDatasetId || !referenceDatasetId || loading} icon={FiPlay} className="h-[38px]">
          Detect Drift
        </Button>
      </Card>

      {loading ? (
        <Card className="p-12 flex justify-center">
          <LoadingSpinner size="lg" text="Analyzing data distribution..." />
        </Card>
      ) : report ? (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              Drift Analysis Report
              {report.overallSeverity && (
                <Badge variant={getSeverityColor(report.overallSeverity)} className="ml-2 uppercase">
                  Severity: {report.overallSeverity}
                </Badge>
              )}
            </h2>
            <Button variant="outline" onClick={downloadReport} icon={FiDownload}>Download Report</Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatsCard title="Total Features" value={report.summary?.totalFeatures || 0} icon={FiRefreshCw} accentColor="neutral" />
            <StatsCard title="Drifted Features" value={report.summary?.driftedFeatures || 0} icon={FiAlertTriangle} accentColor="danger" />
            <StatsCard title="Overall Severity" value={report.summary?.overallSeverity || 'None'} icon={FiTrendingUp} accentColor={getSeverityColor(report.summary?.overallSeverity)} />
          </div>

          <Card title="Feature Drift Analysis" padding="p-0">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Feature Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">PSI</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">KS Stat</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">KS p-value</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">JS Distance</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Drift Detected</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Severity</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {report.features?.map((feature, index) => (
                    <tr key={index} className={`hover:bg-slate-50 ${feature.driftDetected ? getSeverityRowColor(feature.severity) : ''}`}>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{feature.name}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{feature.psi?.toFixed(4) || '-'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{feature.ksStat?.toFixed(4) || '-'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{feature.ksPvalue?.toFixed(4) || '-'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{feature.jsDistance?.toFixed(4) || '-'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-semibold">
                        <span className={feature.driftDetected ? 'text-danger-600' : 'text-success-600'}>
                          {feature.driftDetected ? 'Yes' : 'No'}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <Badge variant={getSeverityColor(feature.severity)}>{feature.severity}</Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card title="Target Drift">
              {report.targetDrift ? (
                <div className="space-y-4">
                  <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                    <span className="text-slate-600">Target Column</span>
                    <span className="font-semibold">{report.targetDrift.column}</span>
                  </div>
                  <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                    <span className="text-slate-600">Drift Detected</span>
                    <Badge variant={report.targetDrift.detected ? 'danger' : 'success'}>
                      {report.targetDrift.detected ? 'Yes' : 'No'}
                    </Badge>
                  </div>
                  <div className="flex justify-between items-center pb-2 border-b border-slate-100">
                    <span className="text-slate-600">Metric</span>
                    <span className="text-sm font-mono bg-slate-100 px-2 py-1 rounded">{report.targetDrift.metric}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-600">Value</span>
                    <span className="font-semibold">{report.targetDrift.value?.toFixed(4)}</span>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-slate-500">No target drift analysis available.</p>
              )}
            </Card>

            <Card title="Missing Value Changes">
              {report.missingValueChanges?.length ? (
                <div className="space-y-3">
                  {report.missingValueChanges.map((change, index) => (
                    <div key={index} className="flex justify-between items-center text-sm p-2 bg-slate-50 rounded">
                      <span className="font-medium text-slate-700">{change.column}</span>
                      <div className="flex items-center gap-4 text-slate-500">
                        <span>Ref: {change.referencePercentage}%</span>
                        <span>→</span>
                        <span className={Math.abs(change.currentPercentage - change.referencePercentage) > 5 ? 'text-danger-600 font-medium' : ''}>
                          Cur: {change.currentPercentage}%
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-slate-500">No significant missing value changes detected.</p>
              )}
            </Card>
          </div>

          <Card title="Recommendations">
            {report.recommendations?.length ? (
              <ul className="space-y-3">
                {report.recommendations.map((item, index) => (
                  <li key={index} className="flex items-start text-sm text-slate-600">
                    <FiTrendingUp className="mt-0.5 mr-2 text-primary-500 flex-shrink-0" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-slate-500">No recommendations available.</p>
            )}
          </Card>
        </div>
      ) : (
        <EmptyState title="No Drift Report" description="Select datasets and run detection to view drift analysis." icon={FiRefreshCw} />
      )}
    </div>
  );
};

export default DriftDetectorPage;
