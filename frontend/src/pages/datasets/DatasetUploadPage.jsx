import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { datasetService } from '../../services/datasetService';
import { useToast } from '../../context/ToastContext';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import FileUpload from '../../components/common/FileUpload';
import { FiChevronRight, FiUpload, FiCheckCircle } from 'react-icons/fi';

const DatasetUploadPage = () => {
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [newDatasetId, setNewDatasetId] = useState(null);

  const { register, handleSubmit, formState: { errors } } = useForm();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const onSubmit = async (data) => {
    if (!file) {
      addToast('Please select a file to upload', 'warning');
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);

    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('name', data.name);
      formData.append('description', data.description || '');
      formData.append('tags', data.tags || '');

      const response = await datasetService.uploadDataset(formData, (progress) => {
        setUploadProgress(progress);
      });

      setUploadSuccess(true);
      setNewDatasetId(response.data.id);
      addToast('Dataset uploaded successfully!', 'success');
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to upload dataset', 'error');
    } finally {
      setIsUploading(false);
    }
  };

  if (uploadSuccess) {
    return (
      <div className="max-w-3xl mx-auto mt-10">
        <Card className="text-center py-12 px-6">
          <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-success-100 mb-6">
            <FiCheckCircle className="h-8 w-8 text-success-600" />
          </div>
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Upload Complete!</h2>
          <p className="text-slate-500 mb-8 max-w-md mx-auto">
            Your dataset has been uploaded successfully and is now available in your dataset library.
          </p>
          <div className="flex justify-center space-x-4">
            <Button variant="outline" onClick={() => navigate('/datasets')}>
              Back to Datasets
            </Button>
            <Button onClick={() => navigate(`/datasets/${newDatasetId}`)}>
              View Dataset Details
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <nav className="flex items-center text-sm font-medium text-slate-500 mb-6">
        <Link to="/datasets" className="hover:text-primary-600 transition-colors">Datasets</Link>
        <FiChevronRight className="mx-2 h-4 w-4" />
        <span className="text-slate-900">Upload Dataset</span>
      </nav>

      <div>
        <h1 className="text-2xl font-bold text-slate-900">Upload New Dataset</h1>
        <p className="text-slate-500 mt-1">Upload your customer data in CSV or Excel format for analysis.</p>
      </div>

      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Data File <span className="text-danger-500">*</span>
            </label>
            <FileUpload
              onFileSelect={setFile}
              accept=".csv,.xlsx,.xls"
              maxSize={50 * 1024 * 1024}
            />
          </div>

          <div className="pt-2 border-t border-slate-100">
            <h3 className="text-md font-medium text-slate-900 mb-4 mt-2">Dataset Details</h3>

            <div className="space-y-4">
              <Input
                label="Dataset Name"
                placeholder="e.g., Q4 Customer Transactions"
                error={errors.name}
                {...register('name', { required: 'Dataset name is required' })}
              />

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Description (Optional)
                </label>
                <textarea
                  className="block w-full rounded-md border-slate-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-3 border"
                  rows="3"
                  placeholder="Briefly describe what this data contains..."
                  {...register('description')}
                ></textarea>
              </div>

              <Input
                label="Tags (Optional)"
                placeholder="Comma separated, e.g., transactions, q4, us-region"
                {...register('tags')}
                helperText="Helps in organizing and searching your datasets."
              />
            </div>
          </div>

          {isUploading && (
            <div className="pt-4">
              <div className="flex justify-between text-sm mb-1 text-slate-600">
                <span>Uploading...</span>
                <span>{uploadProgress}%</span>
              </div>
              <div className="w-full bg-slate-200 rounded-full h-2">
                <div
                  className="bg-primary-600 h-2 rounded-full transition-all duration-300 ease-out"
                  style={{ width: `${uploadProgress}%` }}
                ></div>
              </div>
            </div>
          )}

          <div className="flex justify-end pt-4 border-t border-slate-100 space-x-3">
            <Button type="button" variant="ghost" onClick={() => navigate('/datasets')} disabled={isUploading}>
              Cancel
            </Button>
            <Button type="submit" icon={FiUpload} isLoading={isUploading}>
              Upload and Process
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default DatasetUploadPage;
