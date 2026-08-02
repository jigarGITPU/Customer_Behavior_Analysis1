import os
import re

base_path = r'd:\project\R!\t4\t4_1\frontend\src'

def write_file(filepath, content):
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)
    print(f"Created {filepath}")

def read_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        return f.read()

# 4. DuplicatesPage
dup_content = """import React, { useState, useEffect } from 'react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import StatsCard from '../../components/common/StatsCard';
import { statisticsService } from '../../services/statisticsService';
import { datasetService } from '../../services/datasetService';
import { useToast } from '../../context/ToastContext';
import { FiCopy, FiPlay, FiDownload } from 'react-icons/fi';
import { formatPercentage } from '../../utils/helpers';

const DuplicatesPage = () => {
  const [datasets, setDatasets] = useState([]);
  const [selectedDatasetId, setSelectedDatasetId] = useState('');
  const [report, setReport] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    fetchDatasets();
  }, []);

  const fetchDatasets = async () => {
    try {
      const res = await datasetService.getDatasets();
      setDatasets(res.data || []);
      if (res.data?.length > 0) {
        setSelectedDatasetId(res.data[0].id);
        fetchReport(res.data[0].id);
      }
    } catch (err) {
      addToast('Failed to load datasets', 'error');
    }
  };

  const fetchReport = async (id) => {
    if (!id) return;
    setIsLoading(true);
    setReport(null);
    try {
      const res = await statisticsService.getReport(id);
      setReport(res.data?.duplicateAnalysis || null);
    } catch (err) {
      // Expected if not run yet
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerate = async () => {
    if (!selectedDatasetId) return;
    setIsLoading(true);
    try {
      const res = await statisticsService.runStatistics(selectedDatasetId);
      setReport(res.data?.duplicateAnalysis || null);
      addToast('Analysis completed', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to generate analysis', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownloadReport = () => {
    if (!report) return;
    const blob = new Blob([JSON.stringify(report, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `duplicates_report.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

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
          onChange={(e) => {
            setSelectedDatasetId(e.target.value);
            fetchReport(e.target.value);
          }}
        >
          <option value="">Select a dataset</option>
          {datasets.map(d => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
        <Button onClick={handleGenerate} disabled={!selectedDatasetId || isLoading} icon={FiPlay}>
          Detect Duplicates
        </Button>
      </Card>

      {isLoading ? (
        <Card className="p-12 flex justify-center"><LoadingSpinner size="lg" text="Analyzing..." /></Card>
      ) : report ? (
        <div className="space-y-6">
          <div className="flex justify-end">
             <Button variant="outline" onClick={handleDownloadReport} icon={FiDownload}>Download JSON</Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatsCard title="Total Duplicates" value={report.totalDuplicateRows || 0} icon={FiCopy} accentColor="danger" />
            <StatsCard title="Duplicate %" value={formatPercentage(report.duplicatePercentage || 0)} icon={FiCopy} accentColor="warning" />
            <StatsCard title="Affected Columns" value={report.duplicateColumns?.length || 0} icon={FiCopy} accentColor="neutral" />
          </div>

          <Card title="Duplicate Details" padding="p-0">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Detail</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  <tr className="hover:bg-slate-50">
                    <td className="px-6 py-4 text-sm text-slate-500">{report.details || 'No specific details provided.'}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      ) : (
        <EmptyState title="No Analysis Available" description="Run analysis to detect duplicates." icon={FiCopy} />
      )}
    </div>
  );
};

export default DuplicatesPage;
"""

write_file(os.path.join(base_path, r'pages\dataEngineering\DuplicatesPage.jsx'), dup_content)

# 5. ReadinessPage
read_content = """import React, { useState, useEffect } from 'react';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { readinessService } from '../../services/readinessService';
import { datasetService } from '../../services/datasetService';
import BarChartComponent from '../../components/charts/BarChartComponent';
import { useToast } from '../../context/ToastContext';
import { FiActivity, FiPlay } from 'react-icons/fi';
import { CHART_COLORS } from '../../utils/constants';

const ReadinessPage = () => {
  const [datasets, setDatasets] = useState([]);
  const [selectedDatasetId, setSelectedDatasetId] = useState('');
  const [report, setReport] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const { addToast } = useToast();

  useEffect(() => {
    fetchDatasets();
  }, []);

  const fetchDatasets = async () => {
    try {
      const res = await datasetService.getDatasets();
      setDatasets(res.data || []);
      if (res.data?.length > 0) {
        setSelectedDatasetId(res.data[0].id);
        fetchReport(res.data[0].id);
      }
    } catch (err) {
      addToast('Failed to load datasets', 'error');
    }
  };

  const fetchReport = async (id) => {
    if (!id) return;
    setIsLoading(true);
    setReport(null);
    try {
      const res = await readinessService.getReport(id);
      setReport(res.data);
    } catch (err) {
      // Expected if not run yet
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerate = async () => {
    if (!selectedDatasetId) return;
    setIsLoading(true);
    try {
      const res = await readinessService.runReadiness(selectedDatasetId);
      setReport(res.data);
      addToast('Analysis completed', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to generate analysis', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const getPriorityColor = (priority) => {
    if (priority === 'high') return 'danger';
    if (priority === 'medium') return 'warning';
    return 'info';
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Data Readiness Analysis</h1>
          <p className="text-slate-500 mt-1">Evaluate if your dataset is ready for machine learning.</p>
        </div>
      </div>

      <Card className="flex items-center space-x-4 p-4">
        <select 
          className="form-select block w-full max-w-md rounded-md border-slate-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
          value={selectedDatasetId}
          onChange={(e) => {
            setSelectedDatasetId(e.target.value);
            fetchReport(e.target.value);
          }}
        >
          <option value="">Select a dataset</option>
          {datasets.map(d => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
        <Button onClick={handleGenerate} disabled={!selectedDatasetId || isLoading} icon={FiPlay}>
          Analyze Readiness
        </Button>
      </Card>

      {isLoading ? (
        <Card className="p-12 flex justify-center"><LoadingSpinner size="lg" text="Analyzing..." /></Card>
      ) : report ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Card className="flex flex-col items-center justify-center p-8">
              <div className="text-6xl font-bold text-primary-600 mb-4">{Math.round(report.overallScore)}%</div>
              <div className="text-xl font-medium text-slate-700">Overall Readiness Score</div>
              <div className="mt-4 flex space-x-4">
                <Badge size="lg" variant={report.grade === 'A' ? 'success' : report.grade === 'F' ? 'danger' : 'warning'} className="text-xl px-4 py-2">
                  Grade {report.grade}
                </Badge>
                {report.qualityBadge && (
                  <Badge size="lg" variant="primary" className="text-xl px-4 py-2">
                    {report.qualityBadge}
                  </Badge>
                )}
              </div>
            </Card>
            
            <Card title="Dimension Scores">
               <div className="pt-4">
                <BarChartComponent 
                  data={Object.entries(report.scores || {}).map(([k, v]) => ({ name: k, score: v }))}
                  xAxisKey="name"
                  bars={[{ key: 'score', name: 'Score', color: CHART_COLORS.primary }]}
                />
               </div>
            </Card>
          </div>

          <Card title="Detailed Dimension Scores">
            <div className="space-y-4">
              {Object.entries(report.scores || {}).map(([dim, score]) => (
                <div key={dim}>
                  <div className="flex justify-between text-sm mb-1 capitalize">
                    <span className="font-medium">{dim}</span>
                    <span className="text-slate-500">{Math.round(score)}%</span>
                  </div>
                  <div className="w-full bg-slate-200 rounded-full h-2">
                    <div className="bg-primary-500 h-2 rounded-full transition-all" style={{ width: `${score}%` }}></div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {report.recommendations?.length > 0 && (
            <Card title="Recommendations for Improvement" padding="p-0">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Priority</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Area</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Description</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {report.recommendations.map((rec, idx) => (
                      <tr key={idx} className="hover:bg-slate-50">
                        <td className="px-6 py-4 whitespace-nowrap">
                          <Badge variant={getPriorityColor(rec.priority)}>{rec.priority}</Badge>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{rec.area}</td>
                        <td className="px-6 py-4 text-sm text-slate-500">{rec.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
        </div>
      ) : (
        <EmptyState title="No Readiness Analysis" description="Run analysis to see dataset readiness." icon={FiActivity} />
      )}
    </div>
  );
};

export default ReadinessPage;
"""

write_file(os.path.join(base_path, r'pages\dataEngineering\ReadinessPage.jsx'), read_content)

# 6. StatisticsPage
stat_content = """import React, { useState, useEffect } from 'react';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import StatsCard from '../../components/common/StatsCard';
import Tabs from '../../components/common/Tabs';
import { statisticsService } from '../../services/statisticsService';
import { datasetService } from '../../services/datasetService';
import { useToast } from '../../context/ToastContext';
import { FiBarChart2, FiPlay, FiDatabase } from 'react-icons/fi';
import { formatNumber, formatFileSize } from '../../utils/helpers';

const StatisticsPage = () => {
  const [datasets, setDatasets] = useState([]);
  const [selectedDatasetId, setSelectedDatasetId] = useState('');
  const [report, setReport] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const { addToast } = useToast();

  useEffect(() => {
    fetchDatasets();
  }, []);

  const fetchDatasets = async () => {
    try {
      const res = await datasetService.getDatasets();
      setDatasets(res.data || []);
      if (res.data?.length > 0) {
        setSelectedDatasetId(res.data[0].id);
        fetchReport(res.data[0].id);
      }
    } catch (err) {
      addToast('Failed to load datasets', 'error');
    }
  };

  const fetchReport = async (id) => {
    if (!id) return;
    setIsLoading(true);
    setReport(null);
    try {
      const res = await statisticsService.getReport(id);
      setReport(res.data);
    } catch (err) {
      // Expected if not run yet
    } finally {
      setIsLoading(false);
    }
  };

  const handleGenerate = async () => {
    if (!selectedDatasetId) return;
    setIsLoading(true);
    try {
      const res = await statisticsService.runStatistics(selectedDatasetId);
      setReport(res.data);
      addToast('Statistics generated', 'success');
    } catch (err) {
      addToast(err.response?.data?.message || 'Failed to generate statistics', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const tabs = [
    { id: 'overview', label: 'Overview', icon: <FiDatabase /> },
    { id: 'numeric', label: 'Numeric Stats', icon: <FiBarChart2 /> },
    { id: 'categorical', label: 'Categorical Stats', icon: <FiBarChart2 /> },
    { id: 'correlations', label: 'Correlations', icon: <FiBarChart2 /> }
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Dataset Statistics</h1>
          <p className="text-slate-500 mt-1">Detailed statistical analysis of your dataset.</p>
        </div>
      </div>

      <Card className="flex items-center space-x-4 p-4">
        <select 
          className="form-select block w-full max-w-md rounded-md border-slate-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
          value={selectedDatasetId}
          onChange={(e) => {
            setSelectedDatasetId(e.target.value);
            fetchReport(e.target.value);
          }}
        >
          <option value="">Select a dataset</option>
          {datasets.map(d => (
            <option key={d.id} value={d.id}>{d.name}</option>
          ))}
        </select>
        <Button onClick={handleGenerate} disabled={!selectedDatasetId || isLoading} icon={FiPlay}>
          Generate Statistics
        </Button>
      </Card>

      {isLoading ? (
        <Card className="p-12 flex justify-center"><LoadingSpinner size="lg" text="Generating..." /></Card>
      ) : report ? (
        <div className="space-y-6">
          <Tabs tabs={tabs} activeTab={activeTab} onChange={setActiveTab} />
          
          {activeTab === 'overview' && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
              <StatsCard title="Rows" value={formatNumber(report.overview?.rows || 0)} icon={FiDatabase} accentColor="primary" />
              <StatsCard title="Columns" value={report.overview?.columns || 0} icon={FiDatabase} accentColor="primary" />
              <StatsCard title="File Size" value={formatFileSize(report.overview?.fileSize || 0)} icon={FiDatabase} accentColor="neutral" />
              <StatsCard title="Missing Values" value={formatNumber(report.overview?.totalMissingValues || 0)} icon={FiDatabase} accentColor="warning" />
              <StatsCard title="Duplicate Rows" value={formatNumber(report.overview?.duplicateRows || 0)} icon={FiDatabase} accentColor="warning" />
              <StatsCard title="Numeric Cols" value={report.overview?.numericColumns || 0} icon={FiBarChart2} accentColor="info" />
              <StatsCard title="Categorical Cols" value={report.overview?.categoricalColumns || 0} icon={FiBarChart2} accentColor="info" />
              <StatsCard title="Date Cols" value={report.overview?.dateColumns || 0} icon={FiBarChart2} accentColor="info" />
            </div>
          )}

          {activeTab === 'numeric' && (
            <Card title="Numeric Statistics" padding="p-0">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Column</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Mean</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Median</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Min</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Max</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Std Dev</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {Object.entries(report.numericStats || {}).map(([col, stats]) => (
                      <tr key={col} className="hover:bg-slate-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{col}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{stats.mean?.toFixed(2)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{stats.median?.toFixed(2)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{stats.min?.toFixed(2)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{stats.max?.toFixed(2)}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{stats.stdDev?.toFixed(2)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {activeTab === 'categorical' && (
            <Card title="Categorical Statistics" padding="p-0">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Column</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Unique Count</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Most Frequent</th>
                      <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Least Frequent</th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-slate-200">
                    {Object.entries(report.categoricalStats || {}).map(([col, stats]) => (
                      <tr key={col} className="hover:bg-slate-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-slate-900">{col}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{stats.uniqueCount}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{stats.mostFrequent}</td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-slate-500">{stats.leastFrequent}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

          {activeTab === 'correlations' && (
            <Card title="Correlation Matrix">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-sm text-center border">
                  <thead className="bg-slate-50">
                    <tr>
                      <th className="p-2 border font-medium text-slate-500"></th>
                      {Object.keys(report.correlationMatrix || {}).map(col => (
                        <th key={col} className="p-2 border font-medium text-slate-500">{col}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(report.correlationMatrix || {}).map(([rowCol, cols]) => (
                      <tr key={rowCol}>
                        <th className="p-2 border font-medium text-slate-900 bg-slate-50 text-left">{rowCol}</th>
                        {Object.keys(report.correlationMatrix || {}).map(col => {
                          const val = cols[col] || 0;
                          const bg = val > 0.5 ? 'bg-success-100' : val < -0.5 ? 'bg-danger-100' : 'bg-white';
                          return <td key={col} className={`p-2 border ${bg}`}>{val.toFixed(2)}</td>;
                        })}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          )}

        </div>
      ) : (
        <EmptyState title="No Statistics Available" description="Run analysis to view statistics." icon={FiBarChart2} />
      )}
    </div>
  );
};

export default StatisticsPage;
"""

write_file(os.path.join(base_path, r'pages\dataEngineering\StatisticsPage.jsx'), stat_content)

# Update App.jsx
app_path = os.path.join(base_path, 'App.jsx')
app_content = read_file(app_path)
if 'ValidationPage' not in app_content:
    imports = """// Data Engineering Pages
import ValidationPage from './pages/dataEngineering/ValidationPage'
import CleaningPage from './pages/dataEngineering/CleaningPage'
import MissingValuesPage from './pages/dataEngineering/MissingValuesPage'
import DuplicatesPage from './pages/dataEngineering/DuplicatesPage'
import ReadinessPage from './pages/dataEngineering/ReadinessPage'
import StatisticsPage from './pages/dataEngineering/StatisticsPage'
"""
    routes = """<Route path="/data-engineering/validation" element={<ValidationPage />} />
          <Route path="/data-engineering/cleaning" element={<CleaningPage />} />
          <Route path="/data-engineering/missing-values" element={<MissingValuesPage />} />
          <Route path="/data-engineering/duplicates" element={<DuplicatesPage />} />
          <Route path="/data-engineering/readiness" element={<ReadinessPage />} />
          <Route path="/data-engineering/statistics" element={<StatisticsPage />} />
"""
    app_content = app_content.replace('import DatasetHistoryPage from \'./pages/datasets/DatasetHistoryPage\'', 'import DatasetHistoryPage from \'./pages/datasets/DatasetHistoryPage\'\n' + imports)
    app_content = app_content.replace('<Route path="/datasets/history" element={<DatasetHistoryPage />} />', '<Route path="/datasets/history" element={<DatasetHistoryPage />} />\n          ' + routes)
    write_file(app_path, app_content)

# Update MainLayout.jsx
layout_path = os.path.join(base_path, r'layouts\MainLayout.jsx')
layout_content = read_file(layout_path)
if 'DATA ENGINEERING' not in layout_content:
    layout_content = layout_content.replace('FiPieChart, FiTarget, FiFileText,', 'FiPieChart, FiTarget, FiFileText,\n  FiCheckCircle, FiFilter, FiAlertCircle, FiCopy, FiActivity, FiBarChart2,')
    
    nav_str = """  { name: 'DATA ENGINEERING' },
  { name: 'Validation', href: '/data-engineering/validation', icon: FiCheckCircle },
  { name: 'Cleaning', href: '/data-engineering/cleaning', icon: FiFilter },
  { name: 'Missing Values', href: '/data-engineering/missing-values', icon: FiAlertCircle },
  { name: 'Duplicates', href: '/data-engineering/duplicates', icon: FiCopy },
  { name: 'Readiness', href: '/data-engineering/readiness', icon: FiActivity },
  { name: 'Statistics', href: '/data-engineering/statistics', icon: FiBarChart2 },
  { name: 'COMING SOON' },"""
    layout_content = layout_content.replace("{ name: 'COMING SOON' },", nav_str)
    
    # Update isActive logic
    layout_content = layout_content.replace("const isActive = location.pathname.startsWith(item.href) && (item.href !== '/datasets' || location.pathname === '/datasets');", "const isActive = location.pathname.startsWith(item.href) && (item.href !== '/datasets' || location.pathname === '/datasets') && (item.href.length > 1);")
    
    write_file(layout_path, layout_content)

# Update DashboardPage.jsx
dash_path = os.path.join(base_path, r'pages\dashboard\DashboardPage.jsx')
dash_content = read_file(dash_path)
if 'dashboardService' not in dash_content:
    dash_content = dash_content.replace("import { CHART_COLORS } from '../../utils/constants';", "import { dashboardService } from '../../services/dashboardService';\nimport { CHART_COLORS } from '../../utils/constants';\nimport LoadingSpinner from '../../components/common/LoadingSpinner';")
    
    state_eff = """  const [dashboardData, setDashboardData] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchDashboard = async () => {
      try {
        const response = await dashboardService.getDashboardStats();
        setDashboardData(response.data);
      } catch (error) {
        console.error('Failed to load dashboard:', error);
      } finally {
        setIsLoading(false);
      }
    };
    fetchDashboard();
  }, []);

  if (isLoading) {
    return <div className="flex justify-center items-center h-64"><LoadingSpinner size="lg" text="Loading dashboard..." /></div>;
  }
"""
    dash_content = dash_content.replace('const DashboardPage = () => {\n  return (', 'const DashboardPage = () => {\n' + state_eff + '\n  return (')
    
    # Replace stats
    dash_content = re.sub(r'value=\{dashboardStats\.totalDatasets\}', 'value={dashboardData?.totalDatasets || 0}', dash_content)
    # the existing cards: Total Customers, Total Datasets, Predictions Run, Avg Churn Rate, High Risk Users, Active Users
    # user wants: Total Datasets, Total Records, Avg Readiness, Validation Reports, Missing Values, Cleaning Jobs
    dash_content = re.sub(r'title="Total Customers"\s+value=\{dashboardStats\.totalCustomers\.toLocaleString\(\)\}', 'title="Total Records"\n          value={(dashboardData?.totalRecords || 0).toLocaleString()}', dash_content)
    dash_content = re.sub(r'title="Predictions Run"\s+value=\{dashboardStats\.totalPredictions\.toLocaleString\(\)\}', 'title="Avg Readiness"\n          value={dashboardData?.avgReadinessScore || 0}', dash_content)
    dash_content = re.sub(r'title="Avg Churn Rate"\s+value=\{`\$\{dashboardStats\.churnRate\}%`\}', 'title="Validation Reports"\n          value={dashboardData?.totalValidationReports || 0}', dash_content)
    dash_content = re.sub(r'title="High Risk Users"\s+value=\{dashboardStats\.highRiskCustomers\}', 'title="Missing Values"\n          value={(dashboardData?.totalMissingValues || 0).toLocaleString()}', dash_content)
    dash_content = re.sub(r'title="Active Users"\s+value=\{dashboardStats\.activeUsers\.toLocaleString\(\)\}', 'title="Cleaning Jobs"\n          value={dashboardData?.cleaningJobsCompleted || 0}', dash_content)
    
    # charts
    dash_content = re.sub(r'data=\{datasetUploadTrend\}', 'data={dashboardData?.uploadTrend || []}', dash_content)
    
    # recent uploads table
    dash_content = re.sub(r'\{recentUploads\.map\(\(upload\) => \(', '{ (dashboardData?.recentUploads || []).map((upload) => (', dash_content)
    
    write_file(dash_path, dash_content)
