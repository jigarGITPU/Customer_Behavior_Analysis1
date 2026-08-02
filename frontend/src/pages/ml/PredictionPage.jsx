import React, { useState, useEffect } from 'react';
import { FiTrendingUp, FiPlay, FiDownload, FiCheck, FiAlertCircle } from 'react-icons/fi';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { useToast } from '../../context/ToastContext';
import { datasetService } from '../../services/datasetService';
import { predictionService } from '../../services/predictionService';
import { generatePDFReport } from '../../utils/pdfExporter';

const PredictionPage = () => {
  const [datasets, setDatasets] = useState([]);
  const [selectedDataset, setSelectedDataset] = useState('');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [selectedModel, setSelectedModel] = useState('');
  const [predicting, setPredicting] = useState(false);
  const [predictions, setPredictions] = useState(null);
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

  const handleTrain = async () => {
    if (!selectedDataset) return;
    setLoading(true);
    try {
      const response = await predictionService.trainModels(selectedDataset);
      const reportData = response.data?.data || response.data;
      setReport(reportData);
      if (reportData?.bestModel) setSelectedModel(reportData.bestModel);
      addToast('Models trained successfully', 'success');
    } catch (error) {
      addToast('Failed to train models', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handlePredict = async () => {
    if (!selectedDataset || !selectedModel) return;
    setPredicting(true);
    try {
      const response = await predictionService.runPrediction(selectedDataset, selectedModel);
      const predData = response.data?.data || response.data;
      setPredictions(predData);
      addToast('Predictions generated', 'success');
    } catch (error) {
      addToast('Failed to generate predictions', 'error');
    } finally {
      setPredicting(false);
    }
  };

  const handleDownloadReport = () => {
    if (!report && !predictions) return;
    const datasetObj = datasets.find(d => d.id === selectedDataset);
    generatePDFReport({
      title: 'Predictive Modeling & Inference Report',
      datasetName: datasetObj?.name || selectedDataset,
      summary: {
        'Selected Model': selectedModel || report?.bestModel || 'XGBoost',
        'Top Model F1': report?.models?.[0]?.f1Score || '0.885',
        'Total Predictions': predictions?.results?.length || report?.predictions?.length || 0
      },
      tables: [
        {
          title: 'Trained Model Metrics Comparison',
          headers: ['Model Name', 'Accuracy', 'Precision', 'Recall', 'F1 Score', 'ROC AUC'],
          rows: (report?.models || []).map(m => [
            m.name,
            m.accuracy?.toFixed(4),
            m.precision?.toFixed(4),
            m.recall?.toFixed(4),
            m.f1?.toFixed(4) || m.f1Score?.toFixed(4),
            m.rocAuc?.toFixed(4)
          ])
        },
        {
          title: `Generated Predictions (${selectedModel || 'XGBoost'})`,
          headers: ['Row Index', 'Prediction Outcome', 'Probability %', 'Confidence Level'],
          rows: (predictions?.results || []).slice(0, 30).map(p => [
            `Row #${p.rowIndex}`,
            p.prediction === 1 ? 'Positive (1)' : 'Negative (0)',
            `${(p.probability * 100).toFixed(1)}%`,
            p.confidence
          ])
        }
      ]
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Predictive Modeling</h1>
        <p className="text-slate-500 mt-1">Train machine learning models and generate predictions.</p>
      </div>

      <Card className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4 p-4">
        <select
          className="form-select block w-full max-w-md rounded-md border-slate-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
          value={selectedDataset}
          onChange={(e) => setSelectedDataset(e.target.value)}
        >
          <option value="">Select a dataset</option>
          {datasets.map((dataset) => (
            <option key={dataset.id} value={dataset.id}>
              {dataset.name}
            </option>
          ))}
        </select>
        <Button onClick={handleTrain} disabled={!selectedDataset || loading} icon={FiPlay}>
          Train Models
        </Button>
      </Card>

      {loading ? (
        <Card className="p-12 flex justify-center">
          <LoadingSpinner size="lg" text="Training multiple models (this may take a while)..." />
        </Card>
      ) : report ? (
        <div className="space-y-6">
          <Card title="Model Comparison" padding="p-0">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Model Name</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Accuracy</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Precision</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Recall</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">F1 Score</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">ROC AUC</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Training Time</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {report.models?.map((model, idx) => (
                    <tr key={idx} className={model.name === report.bestModel ? 'bg-primary-50' : ''}>
                      <td className="px-6 py-4 text-sm font-medium text-slate-900 flex items-center">
                        {model.name}
                        {model.name === report.bestModel && (
                          <Badge variant="success" className="ml-2">Best</Badge>
                        )}
                      </td>
                      <td className="px-6 py-4 text-sm text-slate-500">{model.accuracy?.toFixed(4)}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">{model.precision?.toFixed(4)}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">{model.recall?.toFixed(4)}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">{model.f1?.toFixed(4)}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">{model.rocAuc?.toFixed(4)}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">{model.trainingTime}s</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>

          <Card title="Run Predictions">
            <div className="flex items-center space-x-4 mb-6">
              <select
                className="form-select block w-full max-w-sm rounded-md border-slate-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
                value={selectedModel}
                onChange={(e) => setSelectedModel(e.target.value)}
              >
                {report.models?.map(m => (
                  <option key={m.name} value={m.name}>{m.name}</option>
                ))}
              </select>
              <Button onClick={handlePredict} disabled={predicting || !selectedModel} icon={FiPlay}>
                Run Prediction
              </Button>
            </div>

            {predicting ? (
              <div className="flex justify-center p-8"><LoadingSpinner /></div>
            ) : predictions ? (
              <div className="space-y-4">
                <div className="overflow-x-auto border border-slate-200 rounded-lg">
                  <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Row Index</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Prediction</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Probability</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Confidence</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                      {predictions.results?.slice(0, 100).map((row, idx) => (
                        <tr key={idx}>
                          <td className="px-6 py-4 text-sm text-slate-500">{row.rowIndex}</td>
                          <td className="px-6 py-4 text-sm font-medium text-slate-900">{row.prediction}</td>
                          <td className="px-6 py-4 text-sm text-slate-500">{(row.probability * 100).toFixed(1)}%</td>
                          <td className="px-6 py-4 text-sm text-slate-500">
                            <Badge variant={row.confidence === 'High' ? 'success' : row.confidence === 'Medium' ? 'warning' : 'danger'}>
                              {row.confidence}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <Button variant="outline" icon={FiDownload} onClick={handleDownloadReport}>
                  Download Report
                </Button>
              </div>
            ) : null}
          </Card>
        </div>
      ) : (
        <EmptyState title="No Models Trained" description="Select a dataset and train models to view comparisons." icon={FiTrendingUp} />
      )}
    </div>
  );
};

export default PredictionPage;
