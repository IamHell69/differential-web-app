import React from 'react';

export type StatusType = 
  | 'stable' 
  | 'active' 
  | 'deteriorating' 
  | 'critical' 
  | 'deceased' 
  | 'idle'
  | 'improving'
  | 'worsening'
  | 'cardiac-arrest'
  | 'unstable'
  | 'respiratory-arrest'
  | 'septic-shock'
  | 'recovered'
  | 'discharged';

interface StatusIndicatorProps {
  status: StatusType;
  label?: string;
  showPulse?: boolean;
  className?: string;
}

export const StatusIndicator: React.FC<StatusIndicatorProps> = ({
  status,
  label,
  showPulse = true,
  className = '',
}) => {
  const statusStyles = {
    stable: {
      dot: 'bg-emerald-500',
      pulse: 'bg-emerald-500/45',
      text: 'text-emerald-700 dark:text-emerald-400',
      defaultLabel: 'Stable',
    },
    active: {
      dot: 'bg-medical-blue-500',
      pulse: 'bg-medical-blue-500/45',
      text: 'text-medical-blue-600 dark:text-medical-blue-400',
      defaultLabel: 'Active Duty',
    },
    deteriorating: {
      dot: 'bg-alert-amber-500',
      pulse: 'bg-alert-amber-500/45',
      text: 'text-alert-amber-600 dark:text-alert-amber-400',
      defaultLabel: 'Deteriorating',
    },
    critical: {
      dot: 'bg-critical-red-500',
      pulse: 'bg-critical-red-500/45',
      text: 'text-critical-red-650 dark:text-critical-red-455',
      defaultLabel: 'Critical Alert',
    },
    deceased: {
      dot: 'bg-slate-400',
      pulse: 'bg-slate-400/30',
      text: 'text-slate-500 dark:text-slate-400',
      defaultLabel: 'Deceased',
    },
    idle: {
      dot: 'bg-slate-350',
      pulse: 'bg-slate-350/20',
      text: 'text-slate-400 dark:text-slate-550',
      defaultLabel: 'Offline',
    },
    improving: {
      dot: 'bg-emerald-550',
      pulse: 'bg-emerald-550/40',
      text: 'text-emerald-700 dark:text-emerald-400',
      defaultLabel: 'Improving',
    },
    worsening: {
      dot: 'bg-alert-amber-500',
      pulse: 'bg-alert-amber-500/45',
      text: 'text-alert-amber-600 dark:text-alert-amber-400',
      defaultLabel: 'Worsening',
    },
    'cardiac-arrest': {
      dot: 'bg-critical-red-600',
      pulse: 'bg-critical-red-600/50',
      text: 'text-critical-red-650 dark:text-critical-red-400',
      defaultLabel: 'Cardiac Arrest',
    },
    unstable: {
      dot: 'bg-orange-500',
      pulse: 'bg-orange-500/45',
      text: 'text-orange-700 dark:text-orange-400',
      defaultLabel: 'Unstable',
    },
    'respiratory-arrest': {
      dot: 'bg-red-600',
      pulse: 'bg-red-600/50',
      text: 'text-red-650 dark:text-red-400',
      defaultLabel: 'Respiratory Arrest',
    },
    'septic-shock': {
      dot: 'bg-red-600',
      pulse: 'bg-red-600/50',
      text: 'text-red-650 dark:text-red-450',
      defaultLabel: 'Septic Shock',
    },
    recovered: {
      dot: 'bg-emerald-500',
      pulse: 'bg-emerald-500/45',
      text: 'text-emerald-700 dark:text-emerald-400',
      defaultLabel: 'Recovered',
    },
    discharged: {
      dot: 'bg-sky-500',
      pulse: 'bg-sky-500/45',
      text: 'text-sky-700 dark:text-sky-400',
      defaultLabel: 'Discharged',
    },
  };

  const style = statusStyles[status];
  const displayLabel = label || style.defaultLabel;

  return (
    <span className={`inline-flex items-center space-x-2 text-xs font-medium font-mono ${style.text} ${className}`}>
      <span className="relative flex h-2 w-2">
        {showPulse && status !== 'deceased' && status !== 'idle' && (
          <span className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${style.pulse}`} />
        )}
        <span className={`relative inline-flex rounded-full h-2 w-2 ${style.dot}`} />
      </span>
      <span>{displayLabel}</span>
    </span>
  );
};
