import React from 'react';

interface LoadingSpinnerProps {
  size?: 'sm' | 'md' | 'lg';
  label?: string;
  className?: string;
}

export const LoadingSpinner: React.FC<LoadingSpinnerProps> = ({
  size = 'md',
  label = 'Accessing clinical systems...',
  className = '',
}) => {
  const sizes = {
    sm: 'h-6 w-6 border-2',
    md: 'h-10 w-10 border-3',
    lg: 'h-16 w-16 border-4',
  };

  return (
    <div className={`flex flex-col items-center justify-center space-y-3 p-4 ${className}`}>
      <div className="relative flex items-center justify-center">
        {/* Pulsing Outer Rings for Medical Feeling */}
        <div className={`animate-ping absolute inline-flex rounded-full bg-medical-blue-500/20 opacity-75 ${
          size === 'sm' ? 'h-8 w-8' : size === 'md' ? 'h-14 w-14' : 'h-24 w-24'
        }`} />
        
        {/* Spinner */}
        <div
          className={`animate-spin rounded-full border-t-medical-blue-500 border-r-medical-blue-500/30 border-b-medical-blue-500/10 border-l-medical-blue-500/30 ${sizes[size]}`}
          role="status"
        >
          <span className="sr-only">Loading...</span>
        </div>
      </div>
      
      {label && (
        <span className="text-xs font-mono text-slate-500 tracking-wider dark:text-slate-400 animate-pulse-subtle">
          {label}
        </span>
      )}
    </div>
  );
};
