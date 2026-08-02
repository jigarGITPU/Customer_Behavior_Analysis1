import { classNames } from '../../utils/helpers';

const Badge = ({ children, variant = 'neutral', size = 'md', className }) => {
  const variants = {
    success: 'bg-success-50 text-success-600 border border-success-200',
    warning: 'bg-warning-50 text-warning-600 border border-warning-200',
    danger: 'bg-danger-50 text-danger-600 border border-danger-200',
    info: 'bg-primary-50 text-primary-600 border border-primary-200',
    neutral: 'bg-slate-50 text-slate-600 border border-slate-200',
  };

  const sizes = {
    sm: 'px-2 py-0.5 text-xs',
    md: 'px-2.5 py-0.5 text-sm',
  };

  return (
    <span className={classNames(
      'inline-flex items-center font-medium rounded-full',
      variants[variant],
      sizes[size],
      className
    )}>
      {children}
    </span>
  );
};

export default Badge;
