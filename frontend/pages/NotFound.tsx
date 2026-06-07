
import React from 'react';
import { Link } from 'react-router-dom';
import Button from '../components/ui/Button';

const NotFound: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-brand-white dark:bg-navy-dark text-slate-dark dark:text-slate-light p-4">
      <h1 className="text-9xl font-extrabold text-emerald-green tracking-widest">404</h1>
      <div className="bg-slate-dark dark:bg-brand-white px-2 text-sm rounded rotate-12 absolute text-white dark:text-navy-dark">
        Page Not Found
      </div>
      <div className="mt-8 text-center">
        <p className="text-2xl font-semibold mb-4">Oops! Looks like you've taken a wrong turn.</p>
        <p className="mb-8">The page you are looking for does not exist.</p>
        <Link to="/">
          <Button>Go to Dashboard</Button>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
   