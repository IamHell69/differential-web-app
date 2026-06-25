'use client';

import React, { useEffect } from 'react';
import { AlertCircle, CheckCircle2, Info, AlertTriangle, X } from 'lucide-react';
import { Button } from './Button';

export interface NotificationProps {
  type?: 'success' | 'info' | 'warning' | 'error';
  message: string;
  onClose?: () => void;
  autoCloseMs?: number;
}

export const Notification: React.FC<NotificationProps> = ({
  type = 'info',
  message,
  onClose,
  autoCloseMs = 5000,
}) => {
  useEffect(() => {
    if (autoCloseMs && onClose) {
      const timer = setTimeout(onClose, autoCloseMs);
      return () => clearTimeout(timer);
    }
  }, [autoCloseMs, onClose]);

  const styles = {
    success: 'bg-emerald-50 text-emerald-800 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-300 dark:border-emerald-900/50',
    info: 'bg-medical-blue-50 text-medical-blue-700 border-medical-blue-200 dark:bg-medical-blue-900/10 dark:text-medical-blue-300 dark:border-medical-blue-900/50',
    warning: 'bg-alert-amber-50 text-alert-amber-600 border-alert-amber-500/20 dark:bg-alert-amber-500/10 dark:text-alert-amber-300 dark:border-alert-amber-900/50',
    error: 'bg-critical-red-50 text-critical-red-600 border-critical-red-200 dark:bg-critical-red-950/20 dark:text-critical-red-300 dark:border-critical-red-900/50',
  };

  const icons = {
    success: <CheckCircle2 className="h-5 w-5 text-emerald-500" />,
    info: <Info className="h-5 w-5 text-medical-blue-500" />,
    warning: <AlertTriangle className="h-5 w-5 text-alert-amber-500" />,
    error: <AlertCircle className="h-5 w-5 text-critical-red-500" />,
  };

  return (
    <div className={`flex items-start p-4 rounded-lg border shadow-sm transition-all duration-300 max-w-md w-full ${styles[type]}`}>
      <div className="flex-shrink-0 mr-3 mt-0.5">
        {icons[type]}
      </div>
      <div className="flex-1 text-sm font-medium pr-2">
        {message}
      </div>
      {onClose && (
        <button
          onClick={onClose}
          className="flex-shrink-0 ml-auto inline-flex text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 focus:outline-none"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};
