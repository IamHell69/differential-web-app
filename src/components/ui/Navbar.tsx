'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Stethoscope, Menu, X, LogOut, Award, Settings, User } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { Button } from './Button';

interface NavbarProps {
  onToggleSidebar?: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onToggleSidebar }) => {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // If we are on the landing page, don't show the full dashboard navbar (or show simplified version)
  const isLandingPage = pathname === '/';

  const menuItems = [
    { name: 'Dashboard', href: '/dashboard' },
    { name: 'Student Ward', href: '/student-ward' },
    { name: 'Emergency Dept', href: '/emergency-department' },
    { name: 'Night Shift', href: '/night-shift' },
    { name: 'Endless Shift', href: '/endless-shift' },
    { name: 'Settings', href: '/settings' },
  ];

  return (
    <header className="sticky top-0 z-40 w-full border-b border-slate-200 bg-white/80 backdrop-blur-md dark:bg-slate-950/80 dark:border-hospital-dark-border">
      <div className="flex h-16 items-center justify-between px-4 md:px-6">
        <div className="flex items-center space-x-3">
          {/* Mobile Sidebar Toggle */}
          {!isLandingPage && onToggleSidebar && (
            <button
              onClick={onToggleSidebar}
              className="inline-flex items-center justify-center rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus:outline-none dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 md:hidden"
            >
              <Menu className="h-6 w-6" />
            </button>
          )}

          {/* Logo */}
          <Link href={user ? '/dashboard' : '/'} className="flex items-center space-x-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-medical-blue-500 text-white shadow-sm">
              <Stethoscope className="h-5 w-5" />
            </div>
            <span className="font-bold text-xl tracking-tight text-slate-900 dark:text-slate-100">
              MedUp
            </span>
          </Link>
        </div>

        {/* User Info & Actions */}
        <div className="flex items-center space-x-4">
          {user ? (
            <>
              {/* Desktop User Panel */}
              <div className="hidden md:flex items-center space-x-4 border-r border-slate-200 dark:border-hospital-dark-border pr-4">
                <div className="text-right">
                  <p className="text-xs font-mono font-semibold text-medical-blue-500 uppercase tracking-wider">
                    {user.rank}
                  </p>
                  <p className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                    {user.displayName}
                  </p>
                </div>
                <div className="flex flex-col items-center justify-center bg-medical-blue-50 dark:bg-medical-blue-900/20 text-medical-blue-600 dark:text-medical-blue-300 font-bold px-3 py-1 rounded-lg border border-medical-blue-200/50">
                  <span className="text-xs font-mono font-normal">XP</span>
                  <span className="text-sm leading-none">{user.xp}</span>
                </div>
              </div>

              {/* Logout Button */}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => logout()}
                className="hidden md:inline-flex text-slate-500 hover:text-critical-red-500"
              >
                <LogOut className="h-4 w-4 mr-2" />
                Sign Out
              </Button>

              {/* Mobile Menu Toggle */}
              <button
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="inline-flex items-center justify-center rounded-md p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900 focus:outline-none dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100 md:hidden"
              >
                {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
              </button>
            </>
          ) : (
            !isLandingPage && (
              <Link href="/">
                <Button size="sm">Get Started</Button>
              </Link>
            )
          )}
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {mobileMenuOpen && user && (
        <div className="border-b border-slate-200 bg-white px-4 py-4 shadow-inner dark:bg-slate-950 dark:border-hospital-dark-border md:hidden animate-in fade-in slide-in-from-top-5 duration-200">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-3 dark:border-slate-850">
            <div>
              <p className="text-xs font-mono font-semibold text-medical-blue-500 uppercase">
                {user.rank}
              </p>
              <p className="text-sm font-bold text-slate-800 dark:text-slate-200">
                {user.displayName}
              </p>
            </div>
            <div className="flex items-center space-x-2 bg-medical-blue-50 dark:bg-medical-blue-900/20 text-medical-blue-600 px-3 py-1 rounded-lg">
              <span className="text-xs font-mono">XP:</span>
              <span className="text-sm font-bold">{user.xp}</span>
            </div>
          </div>
          <nav className="flex flex-col space-y-1.5">
            {menuItems.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileMenuOpen(false)}
                className={`flex items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                  pathname === item.href
                    ? 'bg-medical-blue-500 text-white'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-950 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {item.name}
              </Link>
            ))}
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                logout();
              }}
              className="flex w-full items-center space-x-3 px-3 py-2 rounded-lg text-sm font-medium text-critical-red-500 hover:bg-critical-red-50/50 dark:hover:bg-critical-red-950/20 transition-all text-left"
            >
              <LogOut className="h-4 w-4 mr-1" />
              Sign Out
            </button>
          </nav>
        </div>
      )}
    </header>
  );
};
