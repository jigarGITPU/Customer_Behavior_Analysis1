import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { datasetService } from '../../services/datasetService';
import { useToast } from '../../context/ToastContext';
import DataTable from '../../components/common/DataTable';
import Button from '../../components/common/Button';
import SearchBar from '../../components/common/SearchBar';
import Badge from '../../components/common/Badge';
import Dropdown from '../../components/common/Dropdown';
import Modal from '../../components/common/Modal';
import { formatDate, formatFileSize, formatNumber, getStatusColor, truncateText } from '../../utils/helpers';
import {
  FiUploadCloud, FiEye, FiDownload, FiTrash2, FiMoreVertical, FiFileText
} from 'react-icons/fi';

const DatasetListPage = () => {
  const [datasets, setDatasets] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [selectedDataset, setSelectedDataset] = useState(null);
  const { addToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    fetchDatasets(searchQuery);
  }, [searchQuery]);

  const fetchDatasets = async (search = '') => {
    setIsLoading(true);
    try {
      const response = await datasetService.getDatasets({ search });
      setDatasets(response.data);
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to load datasets', 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    if (!selectedDataset) return;

    try {
      await datasetService.deleteDataset(selectedDataset.id);
      addToast('Dataset deleted successfully', 'success');
      setDeleteModalOpen(false);
      setSelectedDataset(null);
      fetchDatasets(searchQuery);
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to delete dataset', 'error');
    }
  };

  const handleDownload = async (id, name) => {
    try {
      const response = await datasetService.downloadDataset(id);
      const downloadUrl = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      const disposition = response.headers['content-disposition'] || '';
      const match = disposition.match(/filename="?([^\"]+)"?/);
      link.href = downloadUrl;
      link.setAttribute('download', match?.[1] || name);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(downloadUrl);
      addToast(`Downloading ${name}...`, 'info');
    } catch (error) {
      addToast(error.response?.data?.message || 'Download failed', 'error');
    }
  };

  const columns = [
    {
      key: 'name',
      label: 'Dataset Name',
      sortable: true,
      render: (value, row) => (
        <div className="flex items-center">
          <FiFileText className="h-5 w-5 text-slate-400 mr-3" />
          <div>
            <div className="font-medium text-slate-900">{truncateText(value, 40)}</div>
            <div className="text-xs text-slate-500">{row.version && `v${row.version}`}</div>
          </div>
        </div>
      )
    },
    {
      key: 'fileType',
      label: 'Type',
      sortable: true,
      render: (value) => (
        <Badge variant={value === 'csv' ? 'info' : 'success'} size="sm">
          {value?.toUpperCase()}
        </Badge>
      )
    },
    {
      key: 'rows',
      label: 'Rows',
      sortable: true,
      render: (value) => <span className="text-slate-600">{formatNumber(value)}</span>
    },
    {
      key: 'columns',
      label: 'Columns',
      sortable: true,
      render: (value) => <span className="text-slate-600">{formatNumber(value)}</span>
    },
    {
      key: 'fileSize',
      label: 'Size',
      sortable: true,
      render: (value) => <span className="text-slate-600">{formatFileSize(value)}</span>
    },
    {
      key: 'status',
      label: 'Status',
      sortable: true,
      render: (value) => (
        <Badge variant={getStatusColor(value)}>
          {value}
        </Badge>
      )
    },
    {
      key: 'createdAt',
      label: 'Uploaded',
      sortable: true,
      render: (value) => <span className="text-slate-500 text-sm">{formatDate(value)}</span>
    },
    {
      key: 'actions',
      label: '',
      width: '80px',
      render: (_, row) => (
        <div onClick={e => e.stopPropagation()}>
          <Dropdown
            trigger={
              <button className="p-2 text-slate-400 hover:text-slate-600 rounded-full hover:bg-slate-100 transition-colors">
                <FiMoreVertical className="h-4 w-4" />
              </button>
            }
            items={[
              { label: 'View Details', icon: <FiEye />, onClick: () => navigate(`/datasets/${row.id}`) },
              { label: 'Download', icon: <FiDownload />, onClick: () => handleDownload(row.id, row.originalFileName || row.name) },
              { divider: true },
              {
                label: 'Delete',
                icon: <FiTrash2 />,
                onClick: () => { setSelectedDataset(row); setDeleteModalOpen(true); },
                danger: true
              },
            ]}
          />
        </div>
      )
    }
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Datasets</h1>
          <p className="text-slate-500 mt-1">Manage and view your uploaded customer data.</p>
        </div>
        <Link to="/datasets/upload">
          <Button icon={FiUploadCloud}>Upload Dataset</Button>
        </Link>
      </div>

      <div className="flex flex-col sm:flex-row gap-4 items-center justify-between bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
        <SearchBar
          onSearch={setSearchQuery}
          placeholder="Search datasets..."
          className="w-full sm:max-w-md"
        />
        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <Button variant="outline" className="w-full sm:w-auto">Filter</Button>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={datasets}
        isLoading={isLoading}
        onRowClick={(row) => navigate(`/datasets/${row.id}`)}
        emptyMessage={searchQuery ? 'No datasets found matching your search.' : 'No datasets uploaded yet.'}
      />

      <Modal
        isOpen={deleteModalOpen}
        onClose={() => setDeleteModalOpen(false)}
        title="Delete Dataset"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteModalOpen(false)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete}>Delete</Button>
          </>
        }
      >
        <p className="text-slate-600">
          Are you sure you want to delete the dataset <strong>{selectedDataset?.name}</strong>?
          This action cannot be undone and will remove it from your active dataset list.
        </p>
      </Modal>
    </div>
  );
};

export default DatasetListPage;
