import { Outlet } from 'react-router-dom';
import { FiDatabase, FiCheckCircle } from 'react-icons/fi';

const AuthLayout = () => {
  return (
    <div className="min-h-screen flex bg-white font-sans">
      {/* Left panel - Branding (Hidden on mobile) */}
      <div className="hidden lg:flex lg:w-1/2 bg-slate-900 flex-col justify-between p-12 text-white relative overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
          <div className="absolute top-[-10%] left-[-10%] w-2/3 h-2/3 rounded-full bg-primary-600/20 blur-3xl"></div>
          <div className="absolute bottom-[-10%] right-[-10%] w-2/3 h-2/3 rounded-full bg-indigo-500/20 blur-3xl"></div>
        </div>

        <div className="relative z-10 flex items-center space-x-3">
          <div className="w-10 h-10 bg-primary-600 rounded-lg flex items-center justify-center shadow-lg shadow-primary-600/30">
            <FiDatabase className="h-6 w-6 text-white" />
          </div>
          <span className="font-bold text-2xl tracking-tight">RetentionIQ</span>
        </div>

        <div className="relative z-10 max-w-md">
          <h1 className="text-4xl font-bold mb-6 leading-tight">
            Customer retention intelligence, powered by Agentic AI.
          </h1>
          <p className="text-slate-400 text-lg mb-8">
            Upload your datasets and let our AI platform predict churn, identify high-risk customers, and recommend retention strategies.
          </p>
          
          <div className="space-y-4">
            <div className="flex items-center space-x-3 text-slate-300">
              <FiCheckCircle className="h-5 w-5 text-primary-400" />
              <span>Predictive Churn Analytics</span>
            </div>
            <div className="flex items-center space-x-3 text-slate-300">
              <FiCheckCircle className="h-5 w-5 text-primary-400" />
              <span>Automated Data Cleaning</span>
            </div>
            <div className="flex items-center space-x-3 text-slate-300">
              <FiCheckCircle className="h-5 w-5 text-primary-400" />
              <span>Actionable Retention Strategies</span>
            </div>
          </div>
        </div>

        <div className="relative z-10 text-sm text-slate-500">
          &copy; {new Date().getFullYear()} RetentionIQ Inc. All rights reserved.
        </div>
      </div>

      {/* Right panel - Form area */}
      <div className="flex flex-col justify-center flex-1 px-4 py-12 sm:px-6 lg:flex-none lg:px-20 xl:px-24 bg-white">
        <div className="w-full max-w-sm mx-auto lg:w-96">
          {/* Mobile logo */}
          <div className="lg:hidden flex items-center space-x-2 mb-8 justify-center">
            <div className="w-8 h-8 bg-primary-600 rounded-md flex items-center justify-center">
              <FiDatabase className="h-5 w-5 text-white" />
            </div>
            <span className="font-bold text-xl text-slate-900 tracking-tight">RetentionIQ</span>
          </div>
          
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
