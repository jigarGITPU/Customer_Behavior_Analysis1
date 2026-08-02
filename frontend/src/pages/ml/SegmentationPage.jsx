import React, { useState, useEffect } from 'react';
import { FiUsers, FiPlay, FiDownload, FiPieChart, FiSettings, FiTrendingUp } from 'react-icons/fi';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import StatsCard from '../../components/common/StatsCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import { useToast } from '../../context/ToastContext';
import { datasetService } from '../../services/datasetService';
import { segmentationService } from '../../services/segmentationService';
import LineChartComponent from '../../components/charts/LineChartComponent';
import PieChartComponent from '../../components/charts/PieChartComponent';
import { generatePDFReport } from '../../utils/pdfExporter';

const SegmentationPage = () => {
  const [datasets, setDatasets] = useState([]);
  const [selectedDataset, setSelectedDataset] = useState('');
  const [clusterCount, setClusterCount] = useState('');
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
      const response = await segmentationService.runSegmentation(selectedDataset, { clusters: clusterCount || undefined });
      setReport(response.data?.data || response.data);
      addToast('Segmentation completed', 'success');
    } catch (error) {
      addToast('Failed to run segmentation', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleDownloadReport = () => {
    if (!report) return;
    const datasetObj = datasets.find(d => d.id === selectedDataset);
    generatePDFReport({
      title: 'Data Segmentation & Cluster Analysis Report',
      datasetName: datasetObj?.name || selectedDataset,
      summary: {
        'Algorithm': report.algorithm || 'K-Means',
        'Optimal Clusters': report.optimalClusters || 3,
        'Silhouette Score': report.silhouetteScore?.toFixed(3) || '0.650'
      },
      tables: [{
        title: 'Cluster Distribution Profiles',
        headers: ['Cluster Label', 'Size (Records)', 'Percentage', 'Key Feature Stats'],
        rows: (report.clusters || []).map(c => [
          c.label,
          c.size,
          `${c.percentage}%`,
          Object.entries(c.stats || {}).map(([k, v]) => `${k}: ${v}`).join(' | ') || 'N/A'
        ])
      }]
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Customer/Employee Segmentation</h1>
        <p className="text-slate-500 mt-1">Discover hidden groupings and clusters in your data.</p>
      </div>

      <Card className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-4 p-4">
        <select
          className="form-select block w-full max-w-sm rounded-md border-slate-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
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
        <input
          type="number"
          placeholder="Clusters (Optional)"
          className="form-input block w-full max-w-[150px] rounded-md border-slate-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm"
          value={clusterCount}
          onChange={(e) => setClusterCount(e.target.value)}
        />
        <Button onClick={handleRun} disabled={!selectedDataset || loading} icon={FiPlay}>
          Run Segmentation
        </Button>
      </Card>

      {loading ? (
        <Card className="p-12 flex justify-center">
          <LoadingSpinner size="lg" text="Clustering data..." />
        </Card>
      ) : report ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <StatsCard title="Algorithm" value={report.algorithm || 'K-Means'} icon={FiSettings} accentColor="primary" />
            <StatsCard title="Optimal Clusters" value={report.optimalClusters || 0} icon={FiPieChart} accentColor="success" />
            <StatsCard title="Silhouette Score" value={report.silhouetteScore?.toFixed(3) || 0} icon={FiTrendingUp} accentColor="info" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card title="Elbow Curve">
              <LineChartComponent
                data={report.elbowCurve || []}
                xAxisKey="k"
                lines={[{ key: 'inertia', name: 'Inertia', color: '#8b5cf6' }]}
              />
            </Card>
            <Card title="Cluster Distribution">
              <PieChartComponent
                data={report.clusterDistribution || []}
                dataKey="value"
                nameKey="name"
              />
            </Card>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {report.clusters?.map((cluster, idx) => (
              <Card key={idx} title={cluster.label}>
                <div className="space-y-2">
                  <p className="text-sm text-slate-500">Size: <span className="font-medium text-slate-900">{cluster.size}</span> ({cluster.percentage}%)</p>
                  <h4 className="text-xs font-semibold text-slate-700 uppercase mt-4">Key Statistics</h4>
                  <ul className="text-sm text-slate-600">
                    {Object.entries(cluster.stats || {}).map(([k, v]) => (
                      <li key={k}>{k}: <span className="font-medium">{v}</span></li>
                    ))}
                  </ul>
                </div>
              </Card>
            ))}
          </div>

          <div>
            <Button variant="outline" icon={FiDownload} onClick={handleDownloadReport}>
              Download Report
            </Button>
          </div>
        </div>
      ) : (
        <EmptyState title="No Segmentation Results" description="Select a dataset and run segmentation to view clusters." icon={FiUsers} />
      )}
    </div>
  );
};

export default SegmentationPage;
