import React from 'react';
import { ShieldCheck } from 'lucide-react';
import { Card, CardContent } from './Card';

interface EmptyStateProps {
  title: string;
  description: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
  className?: string;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  icon,
  action,
  className = '',
}) => {
  return (
    <Card className={`border-dashed border-slate-200 dark:border-hospital-dark-border bg-slate-50/20 dark:bg-slate-900/5 ${className}`}>
      <CardContent className="flex flex-col items-center justify-center text-center p-8">
        <div className="p-3 bg-slate-100 dark:bg-slate-900 text-slate-400 dark:text-slate-550 rounded-full mb-4">
          {icon || <ShieldCheck className="h-6 w-6" />}
        </div>
        <h3 className="text-sm font-semibold text-slate-800 dark:text-slate-200">
          {title}
        </h3>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mt-1.5 leading-relaxed">
          {description}
        </p>
        {action && <div className="mt-4">{action}</div>}
      </CardContent>
    </Card>
  );
};
