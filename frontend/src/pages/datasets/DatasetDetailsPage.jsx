import { useEffect, useMemo, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { datasetService } from '../../services/datasetService';
import { useToast } from '../../context/ToastContext';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Tabs from '../../components/common/Tabs';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate, formatFileSize, formatNumber, getStatusColor } from '../../utils/helpers';
import {
  FiChevronRight, FiDownload, FiTrash2,
  FiDatabase, FiFileText, FiClock, FiUser, FiHash, FiGrid
} from 'react-icons/fi';

const DatasetDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [dataset, setDataset] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('preview');
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const fetchDataset = async () => {
      setIsLoading(true);
      try {
        const response = await datasetService.getDataset(id);
        setDataset(response.data);
      } catch (error) {
        addToast(error.response?.data?.message || 'Failed to load dataset details', 'error');
        navigate('/datasets');
      } finally {
        setIsLoading(false);
      }
    };

    fetchDataset();
  }, [id, navigate, addToast]);

  const previewColumns = useMemo(() => dataset?.columnNames || [], [dataset]);
  const previewRows = useMemo(() => dataset?.sampleData || [], [dataset]);
  const historyItems = useMemo(() => dataset?.processingHistory || [], [dataset]);

  const handleDownload = async () => {
    try {
      const response = await datasetService.downloadDataset(dataset.id);
      const downloadUrl = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      const disposition = response.headers['content-disposition'] || '';
      const match = disposition.match(/filename="?([^\"]+)"?/);
      link.href = downloadUrl;
      link.setAttribute('download', match?.[1] || dataset.originalFileName || dataset.name);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
      addToast('Downloading...', 'info');
    } catch (error) {
      addToast(error.response?.data?.message || 'Download failed', 'error');
    }
  };

  const handleDelete = async () => {
    setIsDeleting(true);
    try {
      await datasetService.deleteDataset(dataset.id);
      addToast('Dataset deleted successfully', 'success');
      navigate('/datasets');
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to delete dataset', 'error');
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="h-64 flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading dataset details..." />
      </div>
    );
  }

  if (!dataset) return null;

  const MetaCard = ({ icon: Icon, label, value }) => (
    <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm flex items-center">
      <div className="p-3 bg-slate-50 rounded-lg mr-4">
        <Icon className="h-5 w-5 text-slate-500" />
      </div>
      <div>
        <p className="text-xs font-medium text-slate-500 uppercase tracking-wider">{label}</p>
        <p className="font-semibold text-slate-900 mt-0.5">{value}</p>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <nav className="flex items-center text-sm font-medium text-slate-500">
        <Link to="/datasets" className="hover:text-primary-600 transition-colors">Datasets</Link>
        <FiChevronRight className="mx-2 h-4 w-4" />
        <span className="text-slate-900">{dataset.name}</span>
      </nav>

      <div className="bg-white p-6 rounded-lg border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-start justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3 mb-2">
            <h1 className="text-2xl font-bold text-slate-900">{dataset.name}</h1>
            <Badge variant={getStatusColor(dataset.status)}>{dataset.status}</Badge>
            <Badge variant="neutral">v{dataset.version}</Badge>
          </div>
          <p className="text-slate-600">{dataset.description || 'No description provided.'}</p>
          {dataset.tags && dataset.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-4">
              {dataset.tags.map(tag => (
                <span key={tag} className="px-2 py-1 bg-slate-100 text-slate-600 text-xs rounded-md">
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
        <div className="flex items-center space-x-3 shrink-0">
          <Button variant="outline" icon={FiDownload} onClick={handleDownload}>
            Download
          </Button>
          <Button variant="danger" icon={FiTrash2} onClick={handleDelete} isLoading={isDeleting}>
            Delete
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        <MetaCard icon={FiHash} label="Rows" value={formatNumber(dataset.rows)} />
        <MetaCard icon={FiGrid} label="Columns" value={formatNumber(dataset.columns)} />
        <MetaCard icon={FiDatabase} label="Size" value={formatFileSize(dataset.fileSize)} />
        <MetaCard icon={FiFileText} label="Type" value={dataset.fileType?.toUpperCase()} />
        <MetaCard icon={FiClock} label="Uploaded" value={formatDate(dataset.createdAt).split(',')[0]} />
        <MetaCard icon={FiUser} label="Author" value={dataset.author} />
      </div>

      <Card padding="p-0">
        <Tabs
          className="px-6"
          activeTab={activeTab}
          onChange={setActiveTab}
          tabs={[
            { id: 'preview', label: 'Data Preview' },
            { id: 'statistics', label: 'Statistics' },
            { id: 'history', label: 'History' }
          ]}
        />

        <div className="p-6">
          {activeTab === 'preview' && (
            <div className="overflow-x-auto border border-slate-200 rounded-lg">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    {previewColumns.map((col) => (
                      <th key={col} className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                        {col}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  {previewRows.map((row, rowIndex) => (
                    <tr key={rowIndex} className="hover:bg-slate-50">
                      {previewColumns.map((column) => (
                        <td key={`${rowIndex}-${column}`} className="px-4 py-3 whitespace-nowrap text-sm text-slate-700">
                          {row[column] === '' || row[column] === null || row[column] === undefined ? '—' : String(row[column])}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="bg-slate-50 px-4 py-3 border-t border-slate-200 text-center">
                <span className="text-sm text-slate-500">Showing first {previewRows.length} rows of {formatNumber(dataset.rows)}</span>
              </div>
              {previewRows.length === 0 && (
                <div className="p-6 text-center text-slate-500">No preview rows available for this dataset.</div>
              )}
            </div>
          )}

          {activeTab === 'statistics' && (
            <div className="space-y-6">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 font-medium text-slate-900">Column Names</div>
                  <div className="p-4 flex flex-wrap gap-2">
                    {dataset.columnNames.map((column) => (
                      <span key={column} className="px-2 py-1 bg-slate-100 text-slate-700 text-xs rounded-md">
                        {column}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 font-medium text-slate-900">Missing Values</div>
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-slate-200">
                      <thead className="bg-white">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Column</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Missing</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {Object.entries(dataset.missingValues).map(([column, value]) => (
                          <tr key={column}>
                            <td className="px-4 py-3 text-sm text-slate-700">{column}</td>
                            <td className="px-4 py-3 text-sm text-slate-700">{formatNumber(value)}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              <div className="border border-slate-200 rounded-lg overflow-hidden">
                <div className="px-4 py-3 bg-slate-50 border-b border-slate-200 font-medium text-slate-900">Basic Statistics</div>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-white">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Column</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Type</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Non-null</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Missing</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Min</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Max</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">Mean</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {dataset.columnNames.map((column) => {
                        const stats = dataset.basicStats[column] || {};
                        return (
                          <tr key={column}>
                            <td className="px-4 py-3 text-sm text-slate-700">{column}</td>
                            <td className="px-4 py-3 text-sm text-slate-700">{dataset.columnTypes[column] || 'unknown'}</td>
                            <td className="px-4 py-3 text-sm text-slate-700">{formatNumber(stats.nonNullCount ?? 0)}</td>
                            <td className="px-4 py-3 text-sm text-slate-700">{formatNumber(stats.missingCount ?? 0)}</td>
                            <td className="px-4 py-3 text-sm text-slate-700">{stats.min ?? '—'}</td>
                            <td className="px-4 py-3 text-sm text-slate-700">{stats.max ?? '—'}</td>
                            <td className="px-4 py-3 text-sm text-slate-700">{stats.mean ?? '—'}</td>
                          </tr>
                        )
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'history' && (
            <div className="space-y-4">
              <p className="text-sm text-slate-500 mb-4">Activity log for this specific dataset version.</p>
              <div className="border-l-2 border-slate-200 ml-3 pl-4 space-y-6">
                {historyItems.map((entry, index) => (
                  <div key={entry._id || index} className="relative">
                    <div className="absolute -left-[23px] top-1 h-3 w-3 rounded-full bg-primary-500 ring-4 ring-white"></div>
                    <p className="text-sm font-medium text-slate-900 capitalize">{entry.action}</p>
                    <p className="text-xs text-slate-500">{formatDate(entry.timestamp || dataset.createdAt)}</p>
                    {entry.details && <p className="mt-1 text-sm text-slate-600">{entry.details}</p>}
                  </div>
                ))}
                {historyItems.length === 0 && (
                  <div className="text-sm text-slate-500">No history available for this dataset.</div>
                )}
              </div>
            </div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default DatasetDetailsPage;
