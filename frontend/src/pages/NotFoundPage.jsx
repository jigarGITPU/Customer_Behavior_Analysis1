import { Link } from 'react-router-dom';
import Button from '../components/common/Button';
import { FiHome, FiAlertTriangle } from 'react-icons/fi';

const NotFoundPage = () => {
  return (
    <div className="min-h-[80vh] flex flex-col items-center justify-center text-center px-4">
      <div className="w-20 h-20 bg-primary-100 rounded-full flex items-center justify-center mb-6">
        <FiAlertTriangle className="h-10 w-10 text-primary-600" />
      </div>
      <h1 className="text-6xl font-bold text-slate-900 mb-4 tracking-tight">404</h1>
      <h2 className="text-2xl font-semibold text-slate-800 mb-2">Page not found</h2>
      <p className="text-slate-500 max-w-md mb-8">
        Sorry, we couldn't find the page you're looking for. It might have been moved or doesn't exist.
      </p>
      <Link to="/">
        <Button icon={FiHome} size="lg">
          Go to Dashboard
        </Button>
      </Link>
    </div>
  );
};

export default NotFoundPage;
