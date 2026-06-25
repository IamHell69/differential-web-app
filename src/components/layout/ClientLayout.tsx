'use client';

import React, { useState, useEffect } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/hooks/useAuth';
import { HospitalHeader } from '@/components/layout/HospitalHeader';
import { Sidebar } from '@/components/ui/Sidebar';
import { MobileBottomNavigation } from '@/components/layout/MobileBottomNavigation';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';

export default function ClientLayout({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(true);

  const isLandingPage = pathname === '/' || pathname === '/auth/callback';

  // Toggle sidebar visibility
  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  // Redirect to landing if unauthenticated and trying to access protected pages
  useEffect(() => {
    if (!loading && !user && !isLandingPage) {
      router.push('/');
    }
  }, [user, loading, isLandingPage, router]);

  // Adjust sidebar default open status based on screen width
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        setSidebarOpen(false);
      } else {
        setSidebarOpen(true);
      }
    };
    
    // Initial check
    handleResize();
    
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-hospital-dark">
        <LoadingSpinner size="lg" label="Syncing with clinical registry..." />
      </div>
    );
  }

  // If not logged in and on a protected route, show a spinner while redirecting
  if (!user && !isLandingPage) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-hospital-dark">
        <LoadingSpinner size="md" label="Verifying credentials..." />
      </div>
    );
  }

  if (isLandingPage) {
    return (
      <div className="flex flex-col min-h-screen">
        <HospitalHeader />
        <div className="flex-1 flex flex-col">{children}</div>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen bg-slate-50 dark:bg-[#080d1a] pb-16 md:pb-0">
      {/* Top sticky Hospital Header */}
      <HospitalHeader onToggleSidebar={toggleSidebar} />

      <div className="flex flex-1 relative">
        {/* Left Side Collapsible Navigation */}
        <Sidebar isOpen={sidebarOpen} onToggle={toggleSidebar} />

        {/* Content Wrapper */}
        <div
          className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${
            sidebarOpen ? 'md:pl-64' : 'md:pl-20'
          }`}
        >
          <div className="flex-1 flex flex-col">{children}</div>
        </div>
      </div>

      {/* Mobile-only Bottom Navigation Dock */}
      <MobileBottomNavigation />
    </div>
  );
}
