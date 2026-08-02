import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { datasetService } from '../../services/datasetService';
import { useToast } from '../../context/ToastContext';
import Card from '../../components/common/Card';
import Input from '../../components/common/Input';
import Button from '../../components/common/Button';
import FileUpload from '../../components/common/FileUpload';
import { FiChevronRight, FiUpload, FiCheckCircle, FiDatabase, FiUsers } from 'react-icons/fi';
import { EXPECTED_SCHEMAS, RETENTION_DOMAINS } from '../../utils/constants';

const AnalysisCreationPage = () => {
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const [newDatasetId, setNewDatasetId] = useState(null);
  const [domain, setDomain] = useState('');

  const { register, handleSubmit, formState: { errors }, watch } = useForm();
  const { addToast } = useToast();
  const navigate = useNavigate();

  const selectedDomain = watch('domain');

  useEffect(() => {
    if (selectedDomain) {
      setDomain(selectedDomain);
    }
  }, [selectedDomain]);

  const onSubmit = async (data) => {
    if (!file) {
      addToast('Please select a file to upload', 'warning');
      return;
    }
    if (!data.domain) {
      addToast('Please select a retention domain', 'warning');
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
      formData.append('retentionType', data.domain);
      formData.append('analysisName', data.name);
      formData.append('analysisDescription', data.description || '');

      const response = await datasetService.uploadDataset(formData, (progress) => {
        setUploadProgress(progress);
      });

      setUploadSuccess(true);
      setNewDatasetId(response.data.id);
      addToast('Analysis created successfully!', 'success');
    } catch (error) {
      addToast(error.response?.data?.message || 'Failed to create analysis', 'error');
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
          <h2 className="text-2xl font-bold text-slate-900 mb-2">Analysis Created!</h2>
          <p className="text-slate-500 mb-8 max-w-md mx-auto">
            Your dataset has been uploaded and the analysis workspace has been initialized successfully.
          </p>
          <div className="flex justify-center space-x-4">
            <Button variant="outline" onClick={() => navigate('/datasets')}>
              View All Datasets
            </Button>
            <Button onClick={() => navigate(`/datasets/${newDatasetId}`)}>
              Go to Dataset Details
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <nav className="flex items-center text-sm font-medium text-slate-500 mb-6">
        <Link to="/datasets" className="hover:text-primary-600 transition-colors">Datasets</Link>
        <FiChevronRight className="mx-2 h-4 w-4" />
        <span className="text-slate-900">New Analysis</span>
      </nav>

      <div>
        <h1 className="text-2xl font-bold text-slate-900">Create New Analysis</h1>
        <p className="text-slate-500 mt-1">Upload your data and select the retention domain to begin.</p>
      </div>

      <Card>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          <div>
            <h3 className="text-md font-medium text-slate-900 mb-4 mt-2">Analysis Details</h3>
            
            <div className="space-y-4">
              <Input
                label="Analysis Name"
                placeholder="e.g., Q4 Customer Churn Analysis"
                error={errors.name}
                {...register('name', { required: 'Analysis name is required' })}
              />

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">
                  Description (Optional)
                </label>
                <textarea
                  className="block w-full rounded-md border-slate-300 shadow-sm focus:border-primary-500 focus:ring-primary-500 sm:text-sm p-3 border"
                  rows="3"
                  placeholder="Briefly describe the goals of this analysis..."
                  {...register('description')}
                ></textarea>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700 mb-2">
                  Retention Domain <span className="text-danger-500">*</span>
                </label>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <label className={`cursor-pointer rounded-lg border-2 p-4 flex items-start space-x-4 transition-colors ${domain === RETENTION_DOMAINS.CUSTOMER ? 'border-primary-500 bg-primary-50' : 'border-slate-200 hover:border-slate-300'}`}>
                    <input type="radio" value={RETENTION_DOMAINS.CUSTOMER} className="sr-only" {...register('domain', { required: 'Please select a domain' })} />
                    <div className={`p-2 rounded-full ${domain === RETENTION_DOMAINS.CUSTOMER ? 'bg-primary-100 text-primary-600' : 'bg-slate-100 text-slate-500'}`}>
                      <FiDatabase className="h-6 w-6" />
                    </div>
                    <div>
                      <span className="block text-sm font-semibold text-slate-900">Customer Retention</span>
                      <span className="block text-sm text-slate-500 mt-1">Analyze and predict customer churn and lifetime value.</span>
                    </div>
                  </label>
                  
                  <label className={`cursor-pointer rounded-lg border-2 p-4 flex items-start space-x-4 transition-colors ${domain === RETENTION_DOMAINS.EMPLOYEE ? 'border-primary-500 bg-primary-50' : 'border-slate-200 hover:border-slate-300'}`}>
                    <input type="radio" value={RETENTION_DOMAINS.EMPLOYEE} className="sr-only" {...register('domain', { required: 'Please select a domain' })} />
                    <div className={`p-2 rounded-full ${domain === RETENTION_DOMAINS.EMPLOYEE ? 'bg-primary-100 text-primary-600' : 'bg-slate-100 text-slate-500'}`}>
                      <FiUsers className="h-6 w-6" />
                    </div>
                    <div>
                      <span className="block text-sm font-semibold text-slate-900">Employee Retention</span>
                      <span className="block text-sm text-slate-500 mt-1">Analyze staff attrition, engagement, and flight risk.</span>
                    </div>
                  </label>
                </div>
                {errors.domain && <p className="mt-1 text-sm text-danger-500">{errors.domain.message}</p>}
              </div>
            </div>
          </div>

          {domain && (
            <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
              <h4 className="text-sm font-semibold text-slate-700 mb-3">Expected Schema for {domain === 'customer' ? 'Customer' : 'Employee'} Analysis</h4>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-slate-200 text-sm">
                  <thead>
                    <tr>
                      <th className="px-3 py-2 text-left font-medium text-slate-500">Column Name</th>
                      <th className="px-3 py-2 text-left font-medium text-slate-500">Expected Type</th>
                      <th className="px-3 py-2 text-left font-medium text-slate-500">Requirement</th>
                      <th className="px-3 py-2 text-left font-medium text-slate-500">Description</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {EXPECTED_SCHEMAS[domain]?.map((col, idx) => (
                      <tr key={idx}>
                        <td className="px-3 py-2 text-slate-900 font-medium">{col.name}</td>
                        <td className="px-3 py-2 text-slate-600">{col.type}</td>
                        <td className="px-3 py-2">
                          {col.required ? (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-danger-100 text-danger-800">Required</span>
                          ) : (
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-slate-100 text-slate-800">Optional</span>
                          )}
                        </td>
                        <td className="px-3 py-2 text-slate-500">{col.description}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          <div className="pt-4 border-t border-slate-100">
            <label className="block text-sm font-medium text-slate-700 mb-2">
              Data File <span className="text-danger-500">*</span>
            </label>
            <FileUpload
              onFileSelect={setFile}
              accept=".csv,.xlsx,.xls"
              maxSize={50 * 1024 * 1024}
            />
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
              Create Analysis
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default AnalysisCreationPage;
