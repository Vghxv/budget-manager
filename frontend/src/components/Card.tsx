import React from 'react';

interface CardProps {
  children: React.ReactNode;
  className?: string;
}

export const Card: React.FC<CardProps> = ({ children, className = '' }) => {
  return (
    <div className={`bg-white rounded-2xl p-6 mb-5 shadow-sm border border-gray-100 hover:shadow-md transition-shadow duration-200 ${className}`}>
      {children}
    </div>
  );
};
