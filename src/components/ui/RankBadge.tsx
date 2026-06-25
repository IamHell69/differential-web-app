import React from 'react';
import { Award, Lock, CheckCircle2 } from 'lucide-react';
import { MedicalRank } from '@/types';

interface RankBadgeProps {
  rank: MedicalRank;
  isActive?: boolean;
  locked?: boolean;
  className?: string;
}

export const RankBadge: React.FC<RankBadgeProps> = ({
  rank,
  isActive = false,
  locked = false,
  className = '',
}) => {
  const rankStyles = {
    'Medical Student': {
      bg: 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-950/20 dark:text-blue-300 dark:border-blue-900/50',
      iconColor: 'text-blue-500',
    },
    'Intern': {
      bg: 'bg-teal-50 text-teal-700 border-teal-200 dark:bg-teal-950/20 dark:text-teal-300 dark:border-teal-900/50',
      iconColor: 'text-teal-500',
    },
    'Junior Resident': {
      bg: 'bg-indigo-50 text-indigo-700 border-indigo-200 dark:bg-indigo-950/20 dark:text-indigo-300 dark:border-indigo-900/50',
      iconColor: 'text-indigo-500',
    },
    'Senior Resident': {
      bg: 'bg-purple-50 text-purple-700 border-purple-200 dark:bg-purple-950/20 dark:text-purple-300 dark:border-purple-900/50',
      iconColor: 'text-purple-500',
    },
    'Chief Resident': {
      bg: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-950/20 dark:text-rose-350 dark:border-rose-900/50',
      iconColor: 'text-rose-500',
    },
    'Consultant': {
      bg: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/20 dark:text-amber-355 dark:border-amber-900/50',
      iconColor: 'text-amber-500',
    },
    'Senior Consultant': {
      bg: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-300 dark:border-emerald-900/50',
      iconColor: 'text-emerald-500',
    },
  };

  const style = rankStyles[rank];

  if (locked) {
    return (
      <span
        className={`inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-medium border bg-slate-100 text-slate-400 border-slate-200 dark:bg-slate-900 dark:text-slate-500 dark:border-slate-800 ${className}`}
      >
        <Lock className="h-3 w-3" />
        <span>{rank}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center space-x-1.5 px-2.5 py-0.5 rounded-full text-xs font-semibold border transition-all ${
        isActive ? 'ring-2 ring-medical-blue-500/20 shadow-sm' : ''
      } ${style.bg} ${className}`}
    >
      {isActive ? (
        <CheckCircle2 className={`h-3 w-3 ${style.iconColor}`} />
      ) : (
        <Award className={`h-3 w-3 ${style.iconColor}`} />
      )}
      <span>{rank}</span>
    </span>
  );
};
