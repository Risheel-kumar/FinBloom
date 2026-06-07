
import React from 'react';
import { NavLink } from 'react-router-dom';
import { FinBloomLogo, ICONS } from '../../constants';
import { useAuth } from '../../contexts/AuthContext';

interface SidebarProps {
  sidebarOpen: boolean;
  setSidebarOpen: (open: boolean) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ sidebarOpen, setSidebarOpen }) => {
  const { logout } = useAuth();

  const navItems = [
    { to: '/', icon: ICONS.dashboard, label: 'Dashboard' },
    { to: '/chat', icon: ICONS.chat, label: 'Chat' },
    { to: '/history', icon: ICONS.history, label: 'History' },
    { to: '/profile', icon: ICONS.profile, label: 'Profile' },
    { to: '/settings', icon: ICONS.settings, label: 'Settings' },
    { to: '/about', icon: ICONS.about, label: 'About' },
  ];

  const navLinkClasses = 'flex items-center p-3 my-1 rounded-lg transition-colors duration-200';
  const activeClasses = 'bg-emerald-green/20 text-emerald-green';
  const inactiveClasses = 'hover:bg-navy-light/50 hover:text-brand-white text-slate-dark dark:text-slate-light';
  
  const handleLinkClick = () => {
    if (sidebarOpen) {
      setSidebarOpen(false);
    }
  }

  return (
    <>
      {/* Overlay for mobile */}
      <div
        className={`fixed inset-0 bg-black/60 z-30 lg:hidden transition-opacity duration-300 ${
          sidebarOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'
        }`}
        onClick={() => setSidebarOpen(false)}
        aria-hidden="true"
      ></div>

      <aside
        id="sidebar-nav"
        className={`fixed lg:relative inset-y-0 left-0 w-64 bg-white dark:bg-navy-light shadow-xl z-40 transform transition-transform duration-300 ease-in-out will-change-transform ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0`}
      >
        <div className="flex flex-col h-full">
          <div className="flex items-center justify-center h-20 border-b border-gray-200 dark:border-gray-700">
             <FinBloomLogo className="h-10 text-emerald-green" />
          </div>
          <nav className="flex-1 px-4 py-4">
            {navItems.map((item) => (
              <NavLink
                key={item.label}
                to={item.to}
                end={item.to === '/'}
                onClick={handleLinkClick}
                className={({ isActive }) =>
                  `${navLinkClasses} ${isActive ? activeClasses : inactiveClasses}`
                }
              >
                <span className="mr-4">{item.icon}</span>
                <span className="font-medium">{item.label}</span>
              </NavLink>
            ))}
          </nav>
          <div className="px-4 py-4 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={logout}
              className={`${navLinkClasses} w-full text-red-500 hover:bg-red-500/10`}
            >
              <span className="mr-4">{ICONS.logout}</span>
              <span className="font-medium">Logout</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
