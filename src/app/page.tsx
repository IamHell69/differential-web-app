'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Stethoscope, ShieldAlert, Award, Star, Activity, User } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { FormInput } from '@/components/ui/FormInput';
import { Notification } from '@/components/ui/Notification';

export default function LandingPage() {
  const { user, loginAsGuest, loginWithGoogle, loading, resumeSavedProfile } = useAuth();
  const router = useRouter();
  const [guestName, setGuestName] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [savedProfile, setSavedProfile] = useState<{ displayName: string; rank: string; xp: number } | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('medup_saved_profile');
      if (saved) {
        try {
          const parsed = JSON.parse(saved);
          if (parsed && parsed.displayName) {
            setSavedProfile({
              displayName: parsed.displayName,
              rank: parsed.rank || 'Medical Student',
              xp: parsed.xp || 0
            });
          }
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, []);

  // Redirect to dashboard if already authenticated
  useEffect(() => {
    if (!loading && user) {
      router.push('/dashboard');
    }
  }, [user, loading, router]);

  const handleGuestLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoggingIn(true);
    setErrorMsg('');
    try {
      const success = await loginAsGuest(guestName);
      if (!success) {
        setErrorMsg('Failed to initialize local guest session.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An unexpected error occurred.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleGoogleLogin = async () => {
    setIsLoggingIn(true);
    setErrorMsg('');
    try {
      const success = await loginWithGoogle();
      if (!success) {
        setErrorMsg('Failed to redirect to Google authentication registry.');
      }
    } catch (err: any) {
      setErrorMsg(err.message || 'An unexpected error occurred.');
    } finally {
      setIsLoggingIn(false);
    }
  };

  if (loading) {
    return null; // Let the ClientLayout spinner handle the mount load state
  }

  return (
    <div className="flex-1 flex flex-col items-center justify-center relative bg-slate-50 dark:bg-[#070b14] py-12 px-4 medical-grid min-h-[calc(100vh-64px)]">
      {/* Decorative Glows */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] bg-medical-blue-500/5 dark:bg-medical-blue-500/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-4xl w-full flex flex-col items-center z-10 space-y-8">
        
        {/* Header Block */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center p-3 rounded-2xl bg-medical-blue-50 border border-medical-blue-100 dark:bg-medical-blue-900/20 dark:border-medical-blue-900/40 text-medical-blue-500 animate-pulse-subtle">
            <Stethoscope className="h-10 w-10" />
          </div>
          <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 dark:text-slate-100">
            MedUp
          </h1>
          <p className="text-lg md:text-xl text-slate-500 dark:text-slate-400 max-w-xl mx-auto font-medium">
            Clinical Reasoning Simulator
          </p>
        </div>

        {/* Error Notification */}
        {errorMsg && (
          <Notification 
            type="error" 
            message={errorMsg} 
            onClose={() => setErrorMsg('')} 
          />
        )}

        {/* Auth Panel Card */}
        <Card className="w-full max-w-md shadow-lg border-slate-200 dark:border-hospital-dark-border glass-panel">
          <CardHeader className="text-center">
            <CardTitle>Clinical Registry Log In</CardTitle>
            <CardDescription>
              Access case management files and record XP achievements.
            </CardDescription>
          </CardHeader>
          <CardContent>
            {/* Resume Saved Profile if exists */}
            {savedProfile && (
              <div className="mb-6 p-4 rounded-xl border border-medical-blue-200 bg-medical-blue-50/50 dark:border-medical-blue-900/40 dark:bg-medical-blue-950/20 text-center space-y-3">
                <div className="flex items-center justify-center space-x-2 text-medical-blue-600 dark:text-medical-blue-400">
                  <User className="h-5 w-5" />
                  <span className="font-bold text-sm">Saved Local Profile Found</span>
                </div>
                <div className="text-xs text-slate-500 dark:text-slate-400 space-y-0.5">
                  <p className="font-bold text-slate-800 dark:text-slate-200">{savedProfile.displayName}</p>
                  <p>{savedProfile.rank} • {savedProfile.xp} XP</p>
                </div>
                <Button
                  variant="accent"
                  fullWidth
                  onClick={async () => {
                    setIsLoggingIn(true);
                    setErrorMsg('');
                    const success = await resumeSavedProfile();
                    if (!success) {
                      setErrorMsg('Failed to restore saved profile session.');
                    }
                    setIsLoggingIn(false);
                  }}
                  loading={isLoggingIn}
                  className="font-bold py-2 text-xs"
                >
                  Resume Profile
                </Button>
              </div>
            )}

            {/* Google Authentication */}
            <Button
              variant="outline"
              fullWidth
              onClick={handleGoogleLogin}
              loading={isLoggingIn}
              className="flex items-center justify-center border-slate-300 hover:bg-slate-50 dark:border-hospital-dark-border dark:hover:bg-slate-800 py-2.5 font-semibold text-slate-700 dark:text-slate-350"
            >
              <svg className="mr-2 h-4 w-4" aria-hidden="true" focusable="false" data-prefix="fab" data-icon="google" role="img" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 488 512">
                <path fill="currentColor" d="M488 261.8C488 403.3 391.1 504 248 504 110.8 504 0 393.2 0 256S110.8 8 248 8c66.8 0 123 24.5 166.3 64.9l-67.5 64.9C258.5 52.6 94.3 116.6 94.3 256c0 86.5 69.1 156.6 153.7 156.6 98.2 0 135-70.4 140.8-106.9H248v-85.3h236.1c2.3 12.7 3.9 24.9 3.9 41.4z"></path>
              </svg>
              Sign In with Google
            </Button>

            {/* Separator */}
            <div className="relative my-6 flex items-center justify-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-slate-200 dark:border-hospital-dark-border" />
              </div>
              <span className="relative bg-white dark:bg-hospital-dark-card px-3 text-xs text-slate-400 font-mono tracking-wider uppercase">
                OR
              </span>
            </div>

            {/* Guest Form */}
            <form onSubmit={handleGuestLogin} className="space-y-4">
              <FormInput
                label="Enter Guest Name (Optional)"
                placeholder="e.g. Student Ward Officer"
                value={guestName}
                onChange={(e) => setGuestName(e.target.value)}
                disabled={isLoggingIn}
                maxLength={20}
              />
              <Button
                type="submit"
                variant="primary"
                fullWidth
                loading={isLoggingIn}
                className="py-2.5 font-bold"
              >
                Continue as Guest
              </Button>
            </form>
          </CardContent>
        </Card>

        {/* Feature Cards Grid (Clinical-first presentation) */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 w-full mt-6">
          <Card className="text-center flex flex-col items-center p-6 border-slate-200/60 dark:border-hospital-dark-border">
            <div className="p-3 bg-medical-blue-50 dark:bg-medical-blue-900/10 text-medical-blue-500 rounded-xl mb-4">
              <Activity className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-slate-100">Realistic Cases</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              Interview patients, perform diagnostic examinations, order labs, and manage emergencies.
            </p>
          </Card>
          
          <Card className="text-center flex flex-col items-center p-6 border-slate-200/60 dark:border-hospital-dark-border">
            <div className="p-3 bg-accent-teal-50 dark:bg-accent-teal-900/10 text-accent-teal-500 rounded-xl mb-4">
              <ShieldAlert className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-slate-100">Deterioration Engine</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              Monitor vital signs. Manage cardiac arrests, sepsis, and decompensated failures in real time.
            </p>
          </Card>

          <Card className="text-center flex flex-col items-center p-6 border-slate-200/60 dark:border-hospital-dark-border">
            <div className="p-3 bg-amber-50 dark:bg-amber-900/10 text-amber-500 rounded-xl mb-4">
              <Award className="h-6 w-6" />
            </div>
            <h3 className="font-bold text-slate-900 dark:text-slate-100">Career Progression</h3>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-2">
              Gain professional XP, earn clinical credentials, and unlock promotions to senior consultant.
            </p>
          </Card>
        </div>

        {/* Footer info */}
        <p className="text-xs text-slate-400 dark:text-slate-500 font-mono">
          MedUp Clinical Registry v1.0.0-Beta • Progressive Web App enabled
        </p>
      </div>
    </div>
  );
}
