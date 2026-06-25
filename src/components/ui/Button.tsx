import React from 'react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'accent' | 'danger' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  fullWidth?: boolean;
  loading?: boolean;
}

export const Button: React.FC<ButtonProps> = ({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  loading = false,
  className = '',
  disabled,
  ...props
}) => {
  const baseStyle = 'inline-flex items-center justify-center font-medium rounded-lg transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-offset-2 active:scale-98 disabled:opacity-50 disabled:pointer-events-none';
  
  const variants = {
    primary: 'bg-medical-blue-500 hover:bg-medical-blue-600 text-white shadow-sm hover:shadow-md focus:ring-medical-blue-500',
    secondary: 'bg-white hover:bg-slate-50 text-slate-800 border border-slate-200 shadow-sm focus:ring-slate-400 dark:bg-hospital-dark-card dark:text-slate-200 dark:border-hospital-dark-border dark:hover:bg-slate-800',
    accent: 'bg-accent-teal-500 hover:bg-accent-teal-600 text-white shadow-sm hover:shadow-md focus:ring-accent-teal-500',
    danger: 'bg-critical-red-500 hover:bg-critical-red-600 text-white shadow-sm focus:ring-critical-red-500',
    outline: 'bg-transparent border border-medical-blue-500 text-medical-blue-500 hover:bg-medical-blue-50/50 focus:ring-medical-blue-500 dark:hover:bg-medical-blue-900/20',
    ghost: 'bg-transparent hover:bg-slate-100 text-slate-600 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-hospital-dark-card dark:hover:text-slate-200',
  };

  const sizes = {
    sm: 'px-3 py-1.5 text-xs',
    md: 'px-4 py-2 text-sm',
    lg: 'px-6 py-3 text-base',
  };

  const widthStyle = fullWidth ? 'w-full' : '';

  return (
    <button
      className={`${baseStyle} ${variants[variant]} ${sizes[size]} ${widthStyle} ${className}`}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-current" fill="none" viewBox="0 0 24 24">
          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
        </svg>
      )}
      {children}
    </button>
  );
};
