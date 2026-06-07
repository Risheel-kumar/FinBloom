
import React from 'react';
import { Outlet } from 'react-router-dom';
import { FinBloomLogo } from '../../constants';

const AuthLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-brand-white dark:bg-navy-dark text-slate-dark dark:text-slate-light p-4 transition-colors duration-300">
      <div className="absolute inset-0 bg-grid-slate-200/[0.05] dark:bg-grid-slate-700/[0.1] [mask-image:linear-gradient(to_bottom,white_70%,transparent_100%)]"></div>
      <div className="w-full max-w-md z-10">
        <div className="text-center mb-8">
          <FinBloomLogo className="h-12 w-auto mx-auto text-emerald-green" />
          <h1 className="mt-4 text-2xl font-bold text-slate-dark dark:text-brand-white">
            AI-Powered Financial Insights
          </h1>
        </div>
        <div className="bg-white/80 dark:bg-navy-light/80 backdrop-blur-sm shadow-2xl rounded-2xl p-8 transform transition-all duration-500">
          <Outlet />
        </div>
      </div>
    </div>
  );
};

export default AuthLayout;
   