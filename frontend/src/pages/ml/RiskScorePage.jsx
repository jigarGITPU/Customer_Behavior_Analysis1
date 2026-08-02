import React, { useState, useEffect } from 'react';
import { FiAlertTriangle, FiPlay, FiDownload, FiCheckCircle } from 'react-icons/fi';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import StatsCard from '../../components/common/StatsCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import { useToast } from '../../context/ToastContext';
import { datasetService } from '../../services/datasetService';
import { riskService } from '../../services/riskService';
import { generatePDFReport } from '../../utils/pdfExporter';
import PieChartComponent from '../../components/charts/PieChartComponent';

const RiskScorePage = () => {
  const [datasets, setDatasets] = useState([]);
  const [selectedDataset, setSelectedDataset] = useState('');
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

  const handleRun = async () => {
    if (!selectedDataset) return;
    setLoading(true);
    try {
      const response = await riskService.generateRiskScores(selectedDataset);
      setReport(response.data?.data || response.data);
      addToast('Risk scores generated', 'success');
    } catch (error) {
      addToast('Failed to generate risk scores', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadReport = () => {
    if (!report) return;
    const datasetObj = datasets.find(d => d.id === selectedDataset);
    generatePDFReport({
      title: 'Risk Score & Vulnerability Assessment Report',
      datasetName: datasetObj?.name || selectedDataset,
      summary: {
        'Average Risk': report.averageRisk?.toFixed(1) || '35.0',
        'High Risk Count': report.highRiskCount || 0,
        'Critical Count': report.criticalCount || 0
      },
      tables: [{
        title: 'Detailed Risk Scores (Top Records)',
        headers: ['Row Index', 'Risk Score', 'Risk Level Status'],
        rows: (report.records || []).slice(0, 30).map(r => [
          `Row #${r.rowIndex}`,
          `${r.score} / 100`,
          r.level
        ])
      }],
      recommendations: report.recommendations || ['Implement immediate proactive retention touchpoints for critical risk tier subjects.']
    });
  };

  const getRiskBadge = (level) => {
    switch (level?.toLowerCase()) {
      case 'low': return <Badge variant="success">Low</Badge>;
      case 'medium': return <Badge variant="warning">Medium</Badge>;
      case 'high': return <Badge variant="danger">High</Badge>;
      case 'critical': return <Badge className="bg-red-900 text-white">Critical</Badge>;
      default: return <Badge>{level}</Badge>;
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Risk Score Analysis</h1>
        <p className="text-slate-500 mt-1">Identify and score potential risks in your dataset.</p>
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
        <Button onClick={handleRun} disabled={!selectedDataset || loading} icon={FiPlay}>
          Generate Risk Scores
        </Button>
      </Card>

      {loading ? (
        <Card className="p-12 flex justify-center">
          <LoadingSpinner size="lg" text="Calculating risk scores..." />
        </Card>
      ) : report ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatsCard title="Average Risk Score" value={report.averageRisk?.toFixed(1) || 0} icon={FiAlertTriangle} accentColor="warning" />
            <StatsCard title="High Risk Count" value={report.highRiskCount || 0} icon={FiAlertTriangle} accentColor="danger" />
            <StatsCard title="Critical Count" value={report.criticalCount || 0} icon={FiAlertTriangle} accentColor="danger" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card title="Risk Distribution" className="lg:col-span-1">
              <PieChartComponent
                data={report.distribution || []}
                dataKey="value"
                nameKey="name"
              />
            </Card>

            <Card title="Recommendations" className="lg:col-span-2">
              <ul className="space-y-4">
                {report.recommendations?.map((rec, idx) => (
                  <li key={idx} className="flex items-start">
                    <FiCheckCircle className="mt-1 mr-3 text-success-500 flex-shrink-0" />
                    <span className="text-slate-700">{rec}</span>
                  </li>
                ))}
              </ul>
            </Card>
          </div>

          <Card title="Detailed Risk Scores (Top 100)" padding="p-0">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Row Index</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Risk Score</th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Risk Level</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {report.records?.slice(0, 100).map((record, idx) => (
                    <tr key={idx}>
                      <td className="px-6 py-4 text-sm font-medium text-slate-900">{record.rowIndex}</td>
                      <td className="px-6 py-4 text-sm text-slate-500">
                        <div className="flex items-center">
                          <span className="w-8 text-right mr-2">{record.score}</span>
                          <div className="w-full bg-slate-200 rounded-full h-2.5 max-w-[150px]">
                            <div
                              className={`h-2.5 rounded-full ${record.score > 80 ? 'bg-red-600' : record.score > 60 ? 'bg-orange-500' : record.score > 40 ? 'bg-yellow-400' : 'bg-green-500'}`}
                              style={{ width: `${record.score}%` }}
                            ></div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-sm">
                        {getRiskBadge(record.level)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-4 border-t border-slate-200">
              <Button variant="outline" icon={FiDownload} onClick={handleDownloadReport}>
                Download Full Report
              </Button>
            </div>
          </Card>
        </div>
      ) : (
        <EmptyState title="No Risk Analysis" description="Select a dataset and generate risk scores." icon={FiAlertTriangle} />
      )}
    </div>
  );
};

export default RiskScorePage;
