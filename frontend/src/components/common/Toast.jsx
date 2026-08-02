import { useToast } from '../../context/ToastContext';
import { classNames } from '../../utils/helpers';
import { FiCheckCircle, FiAlertCircle, FiInfo, FiAlertTriangle, FiX } from 'react-icons/fi';

const Toast = () => {
  const { toasts, removeToast } = useToast();

  const getIcon = (type) => {
    switch (type) {
      case 'success': return <FiCheckCircle className="h-5 w-5 text-success-500" />;
      case 'error': return <FiAlertCircle className="h-5 w-5 text-danger-500" />;
      case 'warning': return <FiAlertTriangle className="h-5 w-5 text-warning-500" />;
      default: return <FiInfo className="h-5 w-5 text-primary-500" />;
    }
  };

  const getColors = (type) => {
    switch (type) {
      case 'success': return 'bg-white border-l-4 border-success-500 text-slate-800';
      case 'error': return 'bg-white border-l-4 border-danger-500 text-slate-800';
      case 'warning': return 'bg-white border-l-4 border-warning-500 text-slate-800';
      default: return 'bg-white border-l-4 border-primary-500 text-slate-800';
    }
  };

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col space-y-2 max-w-sm w-full">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={classNames(
            'flex items-start p-4 rounded-md shadow-lg border border-slate-100 transition-all transform duration-300 ease-in-out',
            getColors(toast.type)
          )}
        >
          <div className="flex-shrink-0 mt-0.5">
            {getIcon(toast.type)}
          </div>
          <div className="ml-3 w-0 flex-1">
            <p className="text-sm font-medium">{toast.message}</p>
          </div>
          <div className="ml-4 flex-shrink-0 flex">
            <button
              className="inline-flex text-slate-400 hover:text-slate-500 focus:outline-none"
              onClick={() => removeToast(toast.id)}
            >
              <span className="sr-only">Close</span>
              <FiX className="h-4 w-4" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
};

export default Toast;
