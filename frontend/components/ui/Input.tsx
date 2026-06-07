
import React, { InputHTMLAttributes } from 'react';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

const Input: React.FC<InputProps> = ({ label, id, className = '', error, ...props }) => {
  const errorClasses = 'border-red-500 focus:ring-red-500';
  const baseClasses = 'w-full px-4 py-2.5 rounded-lg bg-gray-100 dark:bg-navy-dark border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-emerald-green focus:border-transparent transition-colors duration-200';

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-slate-dark dark:text-slate-light mb-2">
        {label}
      </label>
      <input
        id={id}
        className={`${baseClasses} ${error ? errorClasses : ''} ${className}`}
        {...props}
      />
      {error && <p className="mt-2 text-sm text-red-500">{error}</p>}
    </div>
  );
};

export default Input;