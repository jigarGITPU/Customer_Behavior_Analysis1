import { useState, useCallback } from 'react';
import { classNames, formatFileSize } from '../../utils/helpers';
import { FiUploadCloud, FiFileText, FiX } from 'react-icons/fi';
import Button from './Button';

const FileUpload = ({ 
  onFileSelect, 
  accept = '.csv,.xlsx,.xls', 
  maxSize = 50 * 1024 * 1024, // 50MB
  className 
}) => {
  const [isDragging, setIsDragging] = useState(false);
  const [file, setFile] = useState(null);
  const [error, setError] = useState('');

  const handleDragOver = useCallback((e) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const validateAndSetFile = (selectedFile) => {
    setError('');
    
    if (!selectedFile) return;

    if (selectedFile.size > maxSize) {
      setError(`File is too large. Maximum size is ${formatFileSize(maxSize)}.`);
      return;
    }

    // Basic type validation, could be improved based on specific needs
    const extension = selectedFile.name.split('.').pop().toLowerCase();
    if (!accept.includes(`.${extension}`)) {
      setError('Invalid file type.');
      return;
    }

    setFile(selectedFile);
    onFileSelect(selectedFile);
  };

  const handleDrop = useCallback((e) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  }, [maxSize, accept]);

  const handleChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  const clearFile = () => {
    setFile(null);
    onFileSelect(null);
    setError('');
  };

  return (
    <div className={className}>
      {!file ? (
        <div
          className={classNames(
            'mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-dashed rounded-lg transition-colors cursor-pointer',
            isDragging ? 'border-primary-500 bg-primary-50' : 'border-slate-300 hover:border-primary-400 bg-slate-50',
            error ? 'border-danger-300 bg-danger-50' : ''
          )}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          onClick={() => document.getElementById('file-upload').click()}
        >
          <div className="space-y-1 text-center">
            <FiUploadCloud className="mx-auto h-12 w-12 text-slate-400" />
            <div className="flex text-sm text-slate-600 justify-center">
              <label
                htmlFor="file-upload"
                className="relative cursor-pointer rounded-md font-medium text-primary-600 hover:text-primary-500 focus-within:outline-none"
                onClick={(e) => e.stopPropagation()}
              >
                <span>Upload a file</span>
                <input
                  id="file-upload"
                  name="file-upload"
                  type="file"
                  className="sr-only"
                  accept={accept}
                  onChange={handleChange}
                />
              </label>
              <p className="pl-1">or drag and drop</p>
            </div>
            <p className="text-xs text-slate-500">
              CSV, Excel up to {formatFileSize(maxSize)}
            </p>
          </div>
        </div>
      ) : (
        <div className="mt-1 flex items-center justify-between p-4 border border-slate-200 rounded-lg bg-white shadow-sm">
          <div className="flex items-center space-x-3">
            <div className="flex-shrink-0 bg-primary-100 p-2 rounded-lg">
              <FiFileText className="h-6 w-6 text-primary-600" />
            </div>
            <div>
              <p className="text-sm font-medium text-slate-900">{file.name}</p>
              <p className="text-xs text-slate-500">{formatFileSize(file.size)}</p>
            </div>
          </div>
          <button
            type="button"
            className="p-1 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 focus:outline-none"
            onClick={clearFile}
          >
            <FiX className="h-5 w-5" />
          </button>
        </div>
      )}
      {error && <p className="mt-2 text-sm text-danger-600">{error}</p>}
    </div>
  );
};

export default FileUpload;
