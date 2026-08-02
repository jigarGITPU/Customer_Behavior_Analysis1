import { useEffect, useState } from 'react';
import { datasetService } from '../../services/datasetService';
import { useToast } from '../../context/ToastContext';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatDate } from '../../utils/helpers';
import {
  FiUploadCloud, FiSettings, FiTrash2, FiDownload, FiCheckCircle
} from 'react-icons/fi';

const DatasetHistoryPage = () => {
  const [history, setHistory] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const { addToast } = useToast();

  useEffect(() => {
    const fetchHistory = async () => {
      setIsLoading(true);
      try {
        const response = await datasetService.getDatasetHistory();
        setHistory(response.data);
      } catch (error) {
        addToast(error.response?.data?.message || 'Failed to load dataset history', 'error');
      } finally {
        setIsLoading(false);
      }
    };

    fetchHistory();
  }, [addToast]);

  const getActionIcon = (action) => {
    switch (action) {
      case 'upload': return <FiUploadCloud className="text-primary-500" />;
      case 'processing':
      case 'process': return <FiSettings className="text-warning-500" />;
      case 'delete': return <FiTrash2 className="text-danger-500" />;
      case 'download': return <FiDownload className="text-success-500" />;
      default: return <FiCheckCircle className="text-slate-500" />;
    }
  };

  const getActionColor = (action) => {
    switch (action) {
      case 'upload': return 'bg-primary-50 border-primary-100';
      case 'processing':
      case 'process': return 'bg-warning-50 border-warning-100';
      case 'delete': return 'bg-danger-50 border-danger-100';
      case 'download': return 'bg-success-50 border-success-100';
      default: return 'bg-slate-50 border-slate-100';
    }
  };

  if (isLoading) {
    return (
      <div className="h-64 flex items-center justify-center">
        <LoadingSpinner size="lg" text="Loading dataset history..." />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Dataset History</h1>
        <p className="text-slate-500 mt-1">Audit log of all dataset-related activities.</p>
      </div>

      <Card>
        <div className="flow-root">
          <ul className="-mb-8">
            {history.map((event, eventIdx) => (
              <li key={event.id}>
                <div className="relative pb-8">
                  {eventIdx !== history.length - 1 ? (
                    <span className="absolute top-4 left-4 -ml-px h-full w-0.5 bg-slate-200" aria-hidden="true" />
                  ) : null}
                  <div className="relative flex space-x-3">
                    <div>
                      <span className={`h-8 w-8 rounded-full flex items-center justify-center ring-8 ring-white border ${getActionColor(event.action)}`}>
                        {getActionIcon(event.action)}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1 pt-1.5 flex justify-between space-x-4">
                      <div>
                        <p className="text-sm text-slate-500">
                          <span className="font-medium text-slate-900 mr-1">
                            {event.user}
                          </span>
                          <span className="mr-1">{event.action}</span>
                          <span className="font-medium text-slate-900 mx-1">{event.datasetName}</span>
                          <Badge variant="neutral" size="sm">v{event.version}</Badge>
                        </p>
                        <p className="mt-1 text-sm text-slate-500">{event.details}</p>
                      </div>
                      <div className="text-right text-xs whitespace-nowrap text-slate-500">
                        {formatDate(event.date)}
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          {history.length === 0 && (
            <div className="py-12 text-center text-slate-500">No dataset history available yet.</div>
          )}
        </div>
      </Card>
    </div>
  );
};

export default DatasetHistoryPage;
