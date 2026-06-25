'use client';

import React from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { 
  LayoutDashboard, 
  GraduationCap, 
  Activity, 
  Moon, 
  Infinity as InfinityIcon, 
  Settings, 
  ChevronLeft, 
  ChevronRight,
  Shield,
  Clock,
  Award
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Button } from './Button';

interface SidebarProps {
  isOpen: boolean;
  onToggle: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onToggle }) => {
  const pathname = usePathname();
  const { user } = useAuth();

  // If on landing page, do not render the sidebar
  if (pathname === '/') return null;

  const navItems = [
    {
      name: 'Dashboard',
      icon: <LayoutDashboard className="h-5 w-5" />,
      href: '/dashboard',
      description: 'Career overview & stats',
    },
    {
      name: 'Career Profile',
      icon: <Award className="h-5 w-5" />,
      href: '/career',
      description: 'Competencies & achievements',
    },
    {
      name: 'Student Ward',
      icon: <GraduationCap className="h-5 w-5" />,
      href: '/student-ward',
      description: 'Learn reasoning basics',
    },
    {
      name: 'Emergency Dept',
      icon: <Activity className="h-5 w-5" />,
      href: '/emergency-department',
      description: 'Manage clinical pressure',
    },
    {
      name: 'Night Shift',
      icon: <Moon className="h-5 w-5" />,
      href: '/night-shift',
      description: 'Short staff & equipment delays',
    },
    {
      name: 'Endless Shift',
      icon: <InfinityIcon className="h-5 w-5" />,
      href: '/endless-shift',
      description: 'Test limits and streaks',
    },
    {
      name: 'Settings',
      icon: <Settings className="h-5 w-5" />,
      href: '/settings',
      description: 'System preferences',
    },
  ];

  return (
    <aside
      className={`fixed bottom-0 top-16 z-30 hidden flex-col border-r border-slate-200 bg-white transition-all duration-300 dark:border-hospital-dark-border dark:bg-slate-950 md:flex ${
        isOpen ? 'w-64' : 'w-20'
      }`}
    >
      {/* Navigation List */}
      <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`group flex items-center rounded-lg px-3 py-2.5 text-sm font-medium transition-all ${
                isActive
                  ? 'bg-medical-blue-500 text-white shadow-sm'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200'
              }`}
              title={!isOpen ? item.name : undefined}
            >
              <div className={`flex-shrink-0 transition-transform duration-200 ${isActive ? 'scale-110' : 'group-hover:scale-105'}`}>
                {item.icon}
              </div>
              {isOpen && (
                <div className="ml-3 flex flex-col items-start text-left truncate">
                  <span className="font-semibold leading-none">{item.name}</span>
                  <span className={`text-[10px] mt-0.5 font-normal truncate max-w-[170px] ${isActive ? 'text-white/80' : 'text-slate-400'}`}>
                    {item.description}
                  </span>
                </div>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Mini Profile Footer in Expanded Sidebar */}
      {isOpen && user && (
        <div className="border-t border-slate-150 p-4 bg-slate-50/50 dark:border-hospital-dark-border dark:bg-slate-900/10">
          <div className="flex items-center space-x-2">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-medical-blue-100 text-medical-blue-600 dark:bg-medical-blue-900/40 dark:text-medical-blue-300">
              <Shield className="h-4 w-4" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold truncate text-slate-800 dark:text-slate-200">
                {user.displayName}
              </p>
              <div className="flex items-center space-x-1 text-[10px] text-slate-400">
                <Clock className="h-3 w-3" />
                <span>Shift Active</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Collapsible toggle handle for desktop views */}
      <div className="flex justify-end p-2 border-t border-slate-150 dark:border-hospital-dark-border">
        <Button
          variant="ghost"
          size="sm"
          onClick={onToggle}
          className="w-full !py-1 !px-2 flex items-center justify-center text-slate-400 hover:text-slate-600 dark:hover:text-slate-300"
        >
          {isOpen ? (
            <div className="flex items-center space-x-1.5">
              <ChevronLeft className="h-4 w-4" />
              <span className="text-xs font-medium">Collapse Menu</span>
            </div>
          ) : (
            <ChevronRight className="h-4 w-4" />
          )}
        </Button>
      </div>
    </aside>
  );
};
