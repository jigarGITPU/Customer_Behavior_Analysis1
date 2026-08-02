import { classNames } from '../../utils/helpers';

const Tabs = ({ tabs, activeTab, onChange, className }) => {
  return (
    <div className={classNames('border-b border-slate-200', className)}>
      <nav className="-mb-px flex space-x-8" aria-label="Tabs">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => onChange(tab.id)}
              className={classNames(
                isActive
                  ? 'border-primary-500 text-primary-600'
                  : 'border-transparent text-slate-500 hover:text-slate-700 hover:border-slate-300',
                'whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors flex items-center'
              )}
            >
              {tab.icon && (
                <span className={classNames("mr-2", isActive ? 'text-primary-500' : 'text-slate-400')}>
                  {tab.icon}
                </span>
              )}
              {tab.label}
            </button>
          );
        })}
      </nav>
    </div>
  );
};

export default Tabs;
