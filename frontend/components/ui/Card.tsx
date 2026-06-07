
import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  title?: string;
}

const Card: React.FC<CardProps> = ({ children, className = '', title }) => {
  return (
    <div className={`bg-white dark:bg-navy-light rounded-2xl shadow-lg p-6 transition-all duration-300 hover:shadow-2xl hover:-translate-y-1 ${className}`}>
      {title && <h3 className="text-xl font-bold text-slate-dark dark:text-brand-white mb-4">{title}</h3>}
      {children}
    </div>
  );
};

export default Card;
   