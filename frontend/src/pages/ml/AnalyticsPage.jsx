import React, { useState, useEffect } from 'react';
import { FiBarChart2, FiDatabase, FiPlay, FiDownload, FiInfo, FiTrendingUp } from 'react-icons/fi';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import StatsCard from '../../components/common/StatsCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import Badge from '../../components/common/Badge';
import EmptyState from '../../components/common/EmptyState';
import { useToast } from '../../context/ToastContext';
import { datasetService } from '../../services/datasetService';
import { analyticsService } from '../../services/analyticsService';
import { generatePDFReport } from '../../utils/pdfExporter';
import BarChartComponent from '../../components/charts/BarChartComponent';

const AnalyticsPage = () => {
  const [datasets, setDatasets] = useState([]);
  const [selectedDataset, setSelectedDataset] = useState('');
  const [loading, setLoading] = useState(false);
  const [report, setReport] = useState(null);
  const [activeTab, setActiveTab] = useState('summary');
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
      const response = await analyticsService.runAnalytics(selectedDataset);
      setReport(response.data?.data || response.data);
      addToast('Analytics generated successfully', 'success');
    } catch (error) {
      addToast('Failed to generate analytics', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async () => {
    if (!report) return;
    const datasetObj = datasets.find(d => d.id === selectedDataset);
    generatePDFReport({
      title: 'Exploratory Data Analytics Report',
      datasetName: datasetObj?.name || selectedDataset,
      summary: {
        'Total Rows': report.summary?.rows || 0,
        'Total Columns': report.summary?.columns || 0,
        'Missing Values': report.summary?.missingValues || 0
      },
      tables: [{
        title: 'Categorical Feature Summaries',
        headers: ['Feature Name', 'Unique Count', 'Top Category', 'Top Count'],
        rows: (report.categorical || []).map(c => [
          c.name,
          c.uniqueCount,
          c.topCategory,
          c.topFrequency
        ])
      }],
      recommendations: report.insights || ['Dataset features successfully parsed for analytical distribution modeling.']
    });
  };

  const tabs = [
    { id: 'summary', label: 'Summary' },
    { id: 'correlations', label: 'Correlations' },
    { id: 'distributions', label: 'Distributions' },
    { id: 'categorical', label: 'Categorical' },
    { id: 'numeric', label: 'Numeric' },
    { id: 'insights', label: 'Insights' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Analytics & EDA</h1>
        <p className="text-slate-500 mt-1">Comprehensive Exploratory Data Analysis</p>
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
        <div className="flex space-x-2">
          <Button onClick={handleRun} disabled={!selectedDataset || loading} icon={FiPlay}>
            Generate Analytics
          </Button>
          {report && (
            <Button onClick={handleDownload} variant="outline" icon={FiDownload}>
              Download Report
            </Button>
          )}
        </div>
      </Card>

      {loading ? (
        <Card className="p-12 flex justify-center">
          <LoadingSpinner size="lg" text="Generating analytics..." />
        </Card>
      ) : report ? (
        <div className="space-y-6">
          <div className="flex space-x-2 border-b border-slate-200">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-4 border-b-2 font-medium text-sm ${
                  activeTab === tab.id
                    ? 'border-primary-500 text-primary-600'
                    : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {activeTab === 'summary' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <StatsCard title="Total Rows" value={report.summary?.rows || 0} icon={FiDatabase} accentColor="primary" />
                <StatsCard title="Total Columns" value={report.summary?.columns || 0} icon={FiBarChart2} accentColor="info" />
                <StatsCard title="Missing Values" value={report.summary?.missingValues || 0} icon={FiInfo} accentColor="warning" />
              </div>
              <Card title="Data Types">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Type</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Count</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {Object.entries(report.summary?.types || {}).map(([type, count]) => (
                      <tr key={type}>
                        <td className="px-6 py-4 text-sm text-slate-900">{type}</td>
                        <td className="px-6 py-4 text-sm text-slate-500">{count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </Card>
            </div>
          )}

          {activeTab === 'correlations' && (
            <Card title="Correlation Matrix">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 border text-sm text-center">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="p-2 border font-medium text-slate-500"></th>
                      {Object.keys(report.correlations || {}).map((col) => (
                        <th key={col} className="p-2 border font-medium text-slate-500">{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Object.keys(report.correlations || {}).map((rowCol) => (
                      <tr key={rowCol}>
                        <th className="p-2 border font-medium text-slate-900 bg-slate-50 text-left">{rowCol}</th>
                        {Object.keys(report.correlations || {}).map((col) => {
                          const val = report.correlations[rowCol]?.[col] || 0;
                          return (
                            <td key={`${rowCol}-${col}`} className={`p-2 border ${val > 0.7 ? 'bg-success-100' : val < -0.7 ? 'bg-danger-100' : 'bg-white'}`}>
                              {val.toFixed(2)}
                            </td>
                          );
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {activeTab === 'distributions' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {Object.entries(report.distributions || {}).map(([col, data]) => (
                <Card key={col} title={`${col} Distribution`}>
                  <BarChartComponent
                    data={data}
                    xAxisKey="name"
                    bars={[{ key: 'value', name: 'Frequency', color: '#3b82f6' }]}
                  />
                </Card>
              ))}
            </div>
          )}

          {activeTab === 'categorical' && (
            <div className="space-y-6">
              {Object.entries(report.categorical || {}).map(([col, stats]) => (
                <Card key={col} title={col}>
                  <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Value</th>
                        <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Count</th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-slate-200">
                      {stats.valueCounts?.map((v, i) => (
                        <tr key={i}>
                          <td className="px-6 py-4 text-sm text-slate-900">{v.value}</td>
                          <td className="px-6 py-4 text-sm text-slate-500">{v.count}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </Card>
              ))}
            </div>
          )}

          {activeTab === 'numeric' && (
            <Card title="Numeric Column Details" padding="p-0">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Column</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Mean</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Min</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Max</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Std Dev</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {Object.entries(report.numeric || {}).map(([col, stats]) => (
                      <tr key={col}>
                        <td className="px-6 py-4 text-sm font-medium text-slate-900">{col}</td>
                        <td className="px-6 py-4 text-sm text-slate-500">{stats.mean?.toFixed(2)}</td>
                        <td className="px-6 py-4 text-sm text-slate-500">{stats.min?.toFixed(2)}</td>
                        <td className="px-6 py-4 text-sm text-slate-500">{stats.max?.toFixed(2)}</td>
                        <td className="px-6 py-4 text-sm text-slate-500">{stats.std?.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {activeTab === 'insights' && (
            <Card title="Business Insights">
              <ul className="space-y-4">
                {report.insights?.map((insight, idx) => (
                  <li key={idx} className="flex items-start">
                    <FiTrendingUp className="mt-1 mr-3 text-primary-500 flex-shrink-0" />
                    <span className="text-slate-700">{insight}</span>
                  </li>
                ))}
              </ul>
            </Card>
          )}
        </div>
      ) : (
        <EmptyState title="No Analytics Available" description="Select a dataset and generate analytics." icon={FiBarChart2} />
      )}
    </div>
  );
};

export default AnalyticsPage;
