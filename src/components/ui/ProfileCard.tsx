'use client';

import React from 'react';
import { User, Shield, ShieldCheck, Mail } from 'lucide-react';
import { UserProfile } from '@/types';
import { RankBadge } from './RankBadge';
import { StatusIndicator } from './StatusIndicator';
import { Card, CardContent } from './Card';

interface ProfileCardProps {
  user: UserProfile;
  className?: string;
}

export const ProfileCard: React.FC<ProfileCardProps> = ({ user, className = '' }) => {
  // Calculate next rank threshold
  const getNextRankThreshold = (rank: string) => {
    switch (rank) {
      case 'Medical Student': return { threshold: 500, next: 'Intern' };
      case 'Intern': return { threshold: 2000, next: 'Junior Resident' };
      case 'Junior Resident': return { threshold: 5000, next: 'Senior Resident' };
      case 'Senior Resident': return { threshold: 10000, next: 'Consultant' };
      default: return { threshold: 10000, next: 'Max Rank' };
    }
  };

  const { threshold, next } = getNextRankThreshold(user.rank);
  const progressPercent = user.rank === 'Consultant' ? 100 : Math.min(100, (user.xp / threshold) * 100);

  // Initials for avatar
  const getInitials = (name: string) => {
    return name
      .split(' ')
      .map((n) => n[0])
      .join('')
      .substring(0, 2)
      .toUpperCase();
  };

  return (
    <Card className={`border-slate-200/80 dark:border-hospital-dark-border glass-panel relative overflow-hidden ${className}`}>
      {/* Visual background details */}
      <div className="absolute top-0 right-0 h-32 w-32 bg-medical-blue-500/5 dark:bg-medical-blue-500/10 rounded-full blur-2xl pointer-events-none" />
      
      <CardContent className="space-y-5">
        <div className="flex flex-col sm:flex-row items-center sm:items-start space-y-4 sm:space-y-0 sm:space-x-4">
          {/* Medical Avatar */}
          <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-medical-blue-50 dark:bg-medical-blue-900/30 text-medical-blue-500 border border-medical-blue-150/50">
            <span className="text-xl font-bold font-mono tracking-wider">
              {getInitials(user.displayName)}
            </span>
            <div className="absolute -bottom-1.5 -right-1.5 p-0.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-100 dark:border-hospital-dark-border">
              {user.accountType === 'google' ? (
                <ShieldCheck className="h-4 w-4 text-emerald-500" />
              ) : (
                <Shield className="h-4 w-4 text-slate-400" />
              )}
            </div>
          </div>

          {/* User Details */}
          <div className="flex-1 text-center sm:text-left space-y-1">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5">
              <h2 className="text-lg font-bold text-slate-800 dark:text-slate-100 leading-snug">
                {user.displayName}
              </h2>
              <div>
                <StatusIndicator status="active" label="On Duty" />
              </div>
            </div>
            
            <div className="flex flex-wrap justify-center sm:justify-start items-center gap-2 pt-0.5">
              <RankBadge rank={user.rank} isActive />
              <span className="text-[10px] font-mono font-medium bg-slate-100 text-slate-500 px-2 py-0.5 rounded capitalize dark:bg-slate-850 dark:text-slate-400">
                {user.accountType} Registry
              </span>
            </div>

            {user.email && (
              <p className="text-xs text-slate-450 dark:text-slate-500 flex items-center justify-center sm:justify-start pt-1">
                <Mail className="h-3 w-3 mr-1" />
                {user.email}
              </p>
            )}
          </div>
        </div>

        {/* Progress Section Inside Profile - Circular Progress Ring */}
        {(() => {
          const radius = 20;
          const circumference = 2 * Math.PI * radius;
          const strokeDashoffset = circumference - (progressPercent / 100) * circumference;
          return (
            <div className="flex items-center space-x-4 border-t border-slate-100 dark:border-hospital-dark-border pt-4">
              <div className="relative flex items-center justify-center h-14 w-14 shrink-0">
                <svg className="absolute w-full h-full transform -rotate-90">
                  <circle
                    cx="28"
                    cy="28"
                    r={radius}
                    className="text-slate-150 dark:text-slate-800"
                    strokeWidth="3.5"
                    stroke="currentColor"
                    fill="transparent"
                  />
                  <circle
                    cx="28"
                    cy="28"
                    r={radius}
                    className="text-medical-blue-500 transition-all duration-500 ease-out"
                    strokeWidth="3.5"
                    strokeDasharray={circumference}
                    strokeDashoffset={strokeDashoffset}
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="transparent"
                  />
                </svg>
                <div className="text-[10px] font-bold font-mono text-slate-800 dark:text-slate-200">
                  {Math.round(progressPercent)}%
                </div>
              </div>
              <div className="flex-1 space-y-0.5">
                <p className="text-xs font-semibold text-slate-650 dark:text-slate-350">
                  Clinical XP Progress
                </p>
                <p className="text-xs font-mono text-slate-500 dark:text-slate-400">
                  {user.xp} / {user.rank === 'Consultant' ? 'Max' : `${threshold} XP`}
                </p>
                {user.rank !== 'Consultant' && (
                  <p className="text-[10px] text-slate-400 font-mono">
                    Next Promotion: <span className="text-medical-blue-500 font-semibold">{next}</span>
                  </p>
                )}
              </div>
            </div>
          );
        })()}
      </CardContent>
    </Card>
  );
};
export default ProfileCard;
