'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  Stethoscope, 
  LogOut, 
  Volume2, 
  VolumeX, 
  Menu, 
  ChevronRight,
  Shield,
  Activity,
  Award,
  Sun,
  Moon,
  Laptop
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useSound } from '@/hooks/useSound';
import { useGlobalState } from '@/context/GlobalStateContext';
import { Button } from '../ui/Button';
import { RankBadge } from '../ui/RankBadge';

interface HospitalHeaderProps {
  onToggleSidebar?: () => void;
}

export const HospitalHeader: React.FC<HospitalHeaderProps> = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const { muted, toggleMute, playBeep } = useSound();
  const { theme, setTheme } = useGlobalState();
  const pathname = usePathname();

  const isLandingPage = pathname === '/';

  // Breadcrumb calculator mapping routes to department descriptions
  const getBreadcrumb = () => {
    switch (pathname) {
      case '/dashboard':
        return { dept: 'Central Registry', detail: 'Overview' };
      case '/student-ward':
        return { dept: 'Student Ward', detail: 'Guided Ward Rounds' };
      case '/emergency-department':
        return { dept: 'Emergency Dept', detail: 'Triage & Deterioration' };
      case '/night-shift':
        return { dept: 'On-Call Ward', detail: 'Night Shift Operations' };
      case '/endless-shift':
        return { dept: 'Endless Shift', detail: 'Endurance Clinical Trial' };
      case '/settings':
        return { dept: 'Control Panel', detail: 'Simulator Adjustments' };
      default:
        return null;
    }
  };

  const breadcrumb = getBreadcrumb();

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/95 backdrop-blur-md dark:bg-slate-950/95 dark:border-hospital-dark-border select-none">
      <div className="flex h-16 items-center justify-between px-4 md:px-6">
        
        {/* Left side: Logo & Breadcrumbs */}
        <div className="flex items-center space-x-3">
          {!isLandingPage && onToggleSidebar && (
            <button
              onClick={() => {
                playBeep();
                onToggleSidebar();
              }}
              className="inline-flex items-center justify-center rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus:outline-none dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-150 md:hidden"
              aria-label="Toggle Navigation Drawer"
            >
              <Menu className="h-5 w-5" />
            </button>
          )}

          <Link href={user ? '/dashboard' : '/'} className="flex items-center space-x-2 mr-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-medical-blue-500 text-white shadow-sm">
              <Stethoscope className="h-4.5 w-4.5" />
            </div>
            <span className="font-bold text-lg tracking-tight text-slate-900 dark:text-slate-100 hidden sm:inline-block">
              MedUp
            </span>
          </Link>

          {/* Breadcrumb path for medical context */}
          {breadcrumb && !isLandingPage && (
            <div className="hidden md:flex items-center space-x-2 text-xs font-medium text-slate-400">
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                {breadcrumb.dept}
              </span>
              <ChevronRight className="h-3.5 w-3.5 text-slate-350" />
              <span className="text-slate-400 font-normal">{breadcrumb.detail}</span>
            </div>
          )}
        </div>

        {/* Right side: Audio triggers, player stats & Profile */}
        <div className="flex items-center space-x-4">
          {user && !isLandingPage && (
            <>
              {/* Sound toggle controls */}
              <Button
                variant="ghost"
                size="sm"
                onClick={toggleMute}
                className="!p-2 text-slate-450 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                title={muted ? 'Unmute Sound Effects' : 'Mute Sound Effects'}
              >
                {muted ? <VolumeX className="h-4.5 w-4.5" /> : <Volume2 className="h-4.5 w-4.5" />}
              </Button>

              {/* Theme toggle controls */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => {
                  playBeep();
                  setTheme(theme === 'dark' ? 'light' : theme === 'light' ? 'system' : 'dark');
                }}
                className="!p-2 text-slate-450 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200"
                title={`Theme: ${theme === 'dark' ? 'Subtle Dark' : theme === 'light' ? 'Light Hospital' : 'Follow System'}`}
              >
                {theme === 'dark' ? (
                  <Moon className="h-4.5 w-4.5" />
                ) : theme === 'light' ? (
                  <Sun className="h-4.5 w-4.5" />
                ) : (
                  <Laptop className="h-4.5 w-4.5" />
                )}
              </Button>

              {/* Player Ranks & XP Snippet */}
              <div className="hidden sm:flex items-center space-x-3 border-l border-slate-200 dark:border-hospital-dark-border pl-4">
                <div className="text-right">
                  <div className="flex justify-end mb-0.5">
                    <RankBadge rank={user.rank} isActive />
                  </div>
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-350 leading-none">
                    {user.displayName}
                  </p>
                </div>
                
                {/* Visual XP Indicator - Circular progress ring */}
                {(() => {
                  const xpInCurrentLevel = user.xp % 1000;
                  const levelProgress = (xpInCurrentLevel / 1000) * 100;
                  const radius = 15;
                  const circumference = 2 * Math.PI * radius;
                  const strokeDashoffset = circumference - (levelProgress / 100) * circumference;
                  return (
                    <div className="relative flex items-center justify-center h-10 w-10 shrink-0">
                      <svg className="absolute w-full h-full transform -rotate-90">
                        <circle
                          cx="20"
                          cy="20"
                          r={radius}
                          className="text-slate-150 dark:text-slate-800"
                          strokeWidth="2.5"
                          stroke="currentColor"
                          fill="transparent"
                        />
                        <circle
                          cx="20"
                          cy="20"
                          r={radius}
                          className="text-medical-blue-500"
                          strokeWidth="2.5"
                          strokeDasharray={circumference}
                          strokeDashoffset={strokeDashoffset}
                          strokeLinecap="round"
                          stroke="currentColor"
                          fill="transparent"
                        />
                      </svg>
                      <div className="flex flex-col items-center justify-center text-[9px] font-bold font-mono leading-none pt-0.5">
                        <span className="text-[6px] text-slate-400 dark:text-slate-500 font-normal">XP</span>
                        <span className="text-[8px] text-slate-700 dark:text-slate-300 mt-0.5">{user.xp % 1000}</span>
                      </div>
                    </div>
                  );
                })()}
              </div>

              {/* Signout Handle */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => logout()}
                className="text-slate-500 hover:text-critical-red-500 !p-2"
                title="Sign Out"
              >
                <LogOut className="h-4.5 w-4.5" />
              </Button>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
export default HospitalHeader;
