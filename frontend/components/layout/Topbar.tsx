
import React from 'react';
import { useAuth } from '../../contexts/AuthContext';
import ThemeToggle from '../ui/ThemeToggle';
import { ICONS } from '../../constants';
import { Link } from 'react-router-dom';

interface TopbarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

const Topbar: React.FC<TopbarProps> = ({ sidebarOpen, setSidebarOpen }) => {
  const { user } = useAuth();

  return (
    <header className="flex-shrink-0 bg-white dark:bg-navy-light shadow-md">
      <div className="flex items-center justify-between p-4 h-20 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center">
          <button
            className="text-slate-dark dark:text-slate-light lg:hidden mr-4"
            onClick={() => setSidebarOpen(true)}
            aria-controls="sidebar-nav"
            aria-expanded={sidebarOpen}
            aria-label="Open sidebar"
          >
            <svg
              className="w-6 h-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              xmlns="http://www.w3.org/2000/svg"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 6h16M4 12h16m-7 6h7"
              ></path>
            </svg>
          </button>
          <div className="relative hidden md:block">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-dark dark:text-slate-light">
              {ICONS.search}
            </span>
            <input
              type="text"
              placeholder="Search..."
              className="w-full pl-10 pr-4 py-2 rounded-lg bg-gray-100 dark:bg-navy-dark border border-transparent focus:outline-none focus:ring-2 focus:ring-emerald-green"
            />
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <ThemeToggle />
          <Link to="/profile" className="flex items-center space-x-3">
            <img
              src={user?.avatar}
              alt="User Avatar"
              className="w-10 h-10 rounded-full object-cover border-2 border-emerald-green"
            />
            <div className="hidden md:block">
              <p className="font-semibold text-sm text-slate-dark dark:text-brand-white">{user?.name}</p>
              <p className="text-xs text-slate-dark dark:text-slate-light">{user?.email}</p>
            </div>
          </Link>
        </div>
      </div>
    </header>
  );
};

export default Topbar;
