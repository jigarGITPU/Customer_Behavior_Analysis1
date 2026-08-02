import React, { useState, useEffect } from 'react';
import { FiCpu, FiAward, FiBarChart2, FiTarget, FiPlay, FiDownload } from 'react-icons/fi';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import StatsCard from '../../components/common/StatsCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import { useToast } from '../../context/ToastContext';
import { datasetService } from '../../services/datasetService';
import { modelSelectorService } from '../../services/modelSelectorService';
import { generatePDFReport } from '../../utils/pdfExporter';

const ModelSelectorPage = () => {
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
      const response = await modelSelectorService.getReport(datasetId);
      setReport(response.data?.data || response.data);
    } catch {
      setReport(null);
    } finally {
      setLoading(false);
    }
  };

  const handleRunAnalysis = async () => {
    if (!selectedDatasetId) return;
    setLoading(true);
    try {
      const response = await modelSelectorService.runAnalysis(selectedDatasetId);
      setReport(response.data?.data || response.data);
      addToast('Model analysis completed', 'success');
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to analyze models', 'error');
    } finally {
      setLoading(false);
    }
  };

  const downloadReport = () => {
    if (!report) return;
    const selectedDataset = datasets.find(d => d.id === selectedDatasetId);
    generatePDFReport({
      title: 'Smart Model Recommendation Report',
      datasetName: selectedDataset?.name || selectedDatasetId,
      summary: {
        'Task Type': report.problemType || 'Classification',
        'Total Rows': report.characteristics?.rows || 0,
        'Total Features': report.characteristics?.features || 0,
        'Missing Values': `${report.characteristics?.missingPercentage || 0}%`
      },
      tables: [{
        title: 'Recommended Models',
        headers: ['Rank', 'Model Name', 'Suitability Score', 'Strengths', 'Reasoning'],
        rows: (report.models || []).map((m, idx) => [
          `Rank #${idx + 1}`,
          m.name,
          `${m.score || 90}/100`,
          Array.isArray(m.strengths) ? m.strengths.join(', ') : (m.strengths || 'High Accuracy'),
          m.reasoning || 'Handles tabular data best'
        ])
      }]
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Smart Model Recommendation</h1>
          <p className="text-slate-500 mt-1">Analyze dataset characteristics to recommend the best machine learning models.</p>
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
        <Button onClick={handleRunAnalysis} disabled={!selectedDatasetId || loading} icon={FiPlay}>
          Analyze Dataset
        </Button>
      </Card>

      {loading ? (
        <Card className="p-12 flex justify-center">
          <LoadingSpinner size="lg" text="Analyzing dataset characteristics..." />
        </Card>
      ) : report ? (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              Analysis Results
              {report.problemType && (
                <Badge variant="primary" className="ml-2">
                  {report.problemType.toUpperCase()}
                </Badge>
              )}
            </h2>
            <Button variant="outline" onClick={downloadReport} icon={FiDownload}>Download Report</Button>
          </div>

          <Card title="Dataset Characteristics">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div>
                <p className="text-sm text-slate-500">Total Rows</p>
                <p className="text-lg font-semibold">{report.characteristics?.rows || 0}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Total Features</p>
                <p className="text-lg font-semibold">{report.characteristics?.features || 0}</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Missing Values %</p>
                <p className="text-lg font-semibold">{report.characteristics?.missingPercentage || 0}%</p>
              </div>
              <div>
                <p className="text-sm text-slate-500">Class Imbalance</p>
                <p className="text-lg font-semibold">{report.characteristics?.classImbalance ? 'Yes' : 'No'}</p>
              </div>
            </div>
          </Card>

          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-slate-800">Recommended Models</h3>
            {report.models?.map((model, index) => {
              const isBest = index === 0;
              return (
                <Card key={index} className={isBest ? 'ring-2 ring-primary-500 border-primary-500' : ''}>
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-3">
                      <h4 className="text-lg font-bold text-slate-900">{model.name}</h4>
                      {isBest && <Badge variant="success" icon={FiAward}>Top Pick</Badge>}
                      <Badge variant="neutral">Rank #{index + 1}</Badge>
                    </div>
                    <div className="text-right">
                      <div className="text-2xl font-bold text-primary-600">{model.score}/100</div>
                      <div className="w-32 h-2 bg-slate-200 rounded-full mt-1 overflow-hidden">
                        <div className="h-full bg-primary-500" style={{ width: `${model.score}%` }} />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-4">
                    <div>
                      <h5 className="text-sm font-semibold text-slate-700 mb-2">Strengths</h5>
                      <div className="flex flex-wrap gap-2">
                        {model.strengths?.map((strength, i) => (
                          <span key={i} className="px-2 py-1 bg-success-50 text-success-700 rounded-md text-xs border border-success-200">
                            {strength}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div>
                      <h5 className="text-sm font-semibold text-slate-700 mb-2">Limitations</h5>
                      <div className="flex flex-wrap gap-2">
                        {model.limitations?.map((limitation, i) => (
                          <span key={i} className="px-2 py-1 bg-danger-50 text-danger-700 rounded-md text-xs border border-danger-200">
                            {limitation}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-4 border-t border-slate-100">
                    <h5 className="text-sm font-semibold text-slate-700 mb-2">Reasoning</h5>
                    <ul className="space-y-1">
                      {model.reasoning?.map((reason, i) => (
                        <li key={i} className="text-sm text-slate-600 flex items-start gap-2">
                          <FiTarget className="mt-0.5 text-primary-500 flex-shrink-0" />
                          <span>{reason}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Card>
              );
            })}
          </div>

          <p className="text-sm text-slate-500 italic text-center mt-6 bg-slate-50 p-4 rounded-lg">
            Note: Models are recommended only. Training must be done separately via the Prediction module.
          </p>
        </div>
      ) : (
        <EmptyState title="No Recommendation Report" description="Analyze dataset to get model recommendations." icon={FiCpu} />
      )}
    </div>
  );
};

export default ModelSelectorPage;
