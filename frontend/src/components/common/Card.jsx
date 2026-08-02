import { classNames } from '../../utils/helpers';

const Card = ({
  title,
  subtitle,
  actions,
  children,
  padding = 'p-6',
  className,
  ...props
}) => {
  return (
    <div 
      className={classNames('bg-white rounded-lg border border-slate-200 shadow-sm', className)}
      {...props}
    >
      {(title || actions) && (
        <div className="px-6 py-4 border-b border-slate-200 flex justify-between items-center">
          <div>
            {title && <h3 className="text-lg font-semibold text-slate-800">{title}</h3>}
            {subtitle && <p className="text-sm text-slate-500 mt-1">{subtitle}</p>}
          </div>
          {actions && <div>{actions}</div>}
        </div>
      )}
      <div className={padding}>
        {children}
      </div>
    </div>
  );
};

export default Card;
