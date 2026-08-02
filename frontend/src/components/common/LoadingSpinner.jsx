import { classNames } from '../../utils/helpers';
import { FiLoader } from 'react-icons/fi';

const LoadingSpinner = ({ size = 'md', text = 'Loading...', className }) => {
  const sizes = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12'
  };

  return (
    <div className={classNames('flex flex-col items-center justify-center space-y-2', className)}>
      <FiLoader className={classNames('animate-spin text-primary-600', sizes[size])} />
      {text && <p className="text-sm text-slate-500">{text}</p>}
    </div>
  );
};

export default LoadingSpinner;
