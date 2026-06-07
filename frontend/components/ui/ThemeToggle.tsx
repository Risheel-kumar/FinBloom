
import React from 'react';
import { useTheme } from '../../contexts/ThemeContext';
import { ICONS } from '../../constants';

const ThemeToggle: React.FC = () => {
  const { theme, toggleTheme } = useTheme();

  return (
    <button
      onClick={toggleTheme}
      className="p-2 rounded-full bg-gray-200 dark:bg-navy-dark text-slate-dark dark:text-slate-light hover:bg-gray-300 dark:hover:bg-navy-dark/80 focus:outline-none focus:ring-2 focus:ring-emerald-green"
    >
      {theme === 'light' ? ICONS.moon : ICONS.sun}
    </button>
  );
};

export default ThemeToggle;
   