import React from 'react';
import { Card, CardContent } from './Card';

interface StatCardProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
  description?: string;
  trend?: {
    value: string;
    type: 'positive' | 'negative' | 'neutral';
  };
  className?: string;
}

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  icon,
  description,
  trend,
  className = '',
}) => {
  return (
    <Card className={`border-slate-200/80 dark:border-hospital-dark-border shadow-sm hover:shadow-md transition-all duration-200 ${className}`}>
      <CardContent className="flex items-start justify-between">
        <div className="space-y-1.5 flex-1 min-w-0">
          <span className="text-[10px] font-bold font-mono text-slate-400 dark:text-slate-500 uppercase tracking-wider block">
            {label}
          </span>
          <p className="text-2xl font-bold font-mono tracking-tight text-slate-800 dark:text-slate-100 truncate">
            {value}
          </p>
          {description && (
            <p className="text-xs text-slate-400 dark:text-slate-500 leading-none">
              {description}
            </p>
          )}
          {trend && (
            <div className="flex items-center space-x-1 mt-1.5">
              <span className={`text-[10px] font-bold font-mono rounded px-1.5 py-0.5 ${
                trend.type === 'positive' ? 'bg-emerald-500/10 text-emerald-500' :
                trend.type === 'negative' ? 'bg-red-500/10 text-critical-red-500' :
                'bg-slate-100 text-slate-550 dark:bg-slate-850 dark:text-slate-400'
              }`}>
                {trend.value}
              </span>
            </div>
          )}
        </div>
        {icon && (
          <div className="flex-shrink-0 ml-3 p-2 bg-slate-50 dark:bg-slate-900 rounded-lg text-slate-450 dark:text-slate-400 border border-slate-100 dark:border-hospital-dark-border/40">
            {icon}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
