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
  Settings 
} from 'lucide-react';
import { useSound } from '@/hooks/useSound';

export const MobileBottomNavigation: React.FC = () => {
  const pathname = usePathname();
  const { playBeep } = useSound();

  // If on the entry landing page, do not render bottom navigation
  if (pathname === '/') return null;

  const navItems = [
    {
      name: 'Hub',
      icon: <LayoutDashboard className="h-5 w-5" />,
      href: '/dashboard',
    },
    {
      name: 'Ward',
      icon: <GraduationCap className="h-5 w-5" />,
      href: '/student-ward',
    },
    {
      name: 'ER',
      icon: <Activity className="h-5 w-5" />,
      href: '/emergency-department',
    },
    {
      name: 'Night',
      icon: <Moon className="h-5 w-5" />,
      href: '/night-shift',
    },
    {
      name: 'Endless',
      icon: <InfinityIcon className="h-5 w-5" />,
      href: '/endless-shift',
    },
    {
      name: 'Settings',
      icon: <Settings className="h-5 w-5" />,
      href: '/settings',
    },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white/95 backdrop-blur-md px-1 py-1.5 dark:border-hospital-dark-border dark:bg-slate-950/95 md:hidden flex justify-around select-none">
      {navItems.map((item) => {
        const isActive = pathname === item.href;
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={playBeep}
            className={`flex flex-col items-center justify-center flex-1 py-1.5 px-1 rounded-lg text-center transition-all ${
              isActive
                ? 'text-medical-blue-500 font-bold scale-102'
                : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-100'
            }`}
          >
            <div className={`transition-transform duration-200 ${isActive ? 'scale-110' : ''}`}>
              {item.icon}
            </div>
            <span className="text-[9px] font-mono mt-1 font-semibold tracking-tight uppercase">
              {item.name}
            </span>
          </Link>
        );
      })}
    </nav>
  );
};
export default MobileBottomNavigation;
