import { classNames } from '../../utils/helpers';
import { FiInbox } from 'react-icons/fi';

const EmptyState = ({ 
  icon: Icon = FiInbox, 
  title, 
  description, 
  action, 
  className 
}) => {
  return (
    <div className={classNames('text-center py-12 px-4', className)}>
      <Icon className="mx-auto h-12 w-12 text-slate-300 mb-4" />
      <h3 className="text-lg font-medium text-slate-900">{title}</h3>
      {description && (
        <p className="mt-2 text-sm text-slate-500 max-w-sm mx-auto">
          {description}
        </p>
      )}
      {action && (
        <div className="mt-6">
          {action}
        </div>
      )}
    </div>
  );
};

export default EmptyState;
