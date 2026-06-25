import React from 'react';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from './Card';

interface ProgressCardProps {
  title: string;
  description?: string;
  currentValue: number;
  targetValue: number;
  label?: string;
  subText?: string;
  color?: 'blue' | 'teal' | 'amber' | 'red';
  className?: string;
}

export const ProgressCard: React.FC<ProgressCardProps> = ({
  title,
  description,
  currentValue,
  targetValue,
  label,
  subText,
  color = 'blue',
  className = '',
}) => {
  const percent = targetValue > 0 ? Math.min(100, (currentValue / targetValue) * 100) : 0;

  const barColors = {
    blue: 'bg-medical-blue-500 shadow-[0_0_8px_rgba(2,132,199,0.4)]',
    teal: 'bg-accent-teal-500 shadow-[0_0_8px_rgba(13,148,136,0.4)]',
    amber: 'bg-alert-amber-500 shadow-[0_0_8px_rgba(245,158,11,0.4)]',
    red: 'bg-critical-red-500 shadow-[0_0_8px_rgba(239,68,68,0.4)]',
  };

  return (
    <Card className={`border-slate-200/80 dark:border-hospital-dark-border ${className}`}>
      <CardHeader className="pb-2">
        <div className="flex justify-between items-start">
          <div>
            <CardTitle className="text-sm font-semibold">{title}</CardTitle>
            {description && <CardDescription className="text-xs">{description}</CardDescription>}
          </div>
          {label && (
            <span className="text-xs font-mono font-bold text-slate-500 dark:text-slate-400">
              {label}
            </span>
          )}
        </div>
      </CardHeader>
      <CardContent className="pt-2">
        <div className="w-full bg-slate-100 dark:bg-hospital-dark-border h-2 rounded-full overflow-hidden">
          <div 
            className={`h-full rounded-full transition-all duration-500 ease-out ${barColors[color]}`} 
            style={{ width: `${percent}%` }}
          />
        </div>
        <div className="flex justify-between items-center mt-2">
          <span className="text-[10px] font-mono text-slate-400 dark:text-slate-500">
            {currentValue} / {targetValue}
          </span>
          {subText && (
            <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">
              {subText}
            </span>
          )}
        </div>
      </CardContent>
    </Card>
  );
};
