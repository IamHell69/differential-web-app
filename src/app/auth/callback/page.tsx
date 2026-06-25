'use client';

import React, { useEffect, useState, Suspense } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { authService } from '@/services/auth';
import { supabase } from '@/lib/supabase';
import { LoadingSpinner } from '@/components/ui/LoadingSpinner';
import { UserProfile, UserCompetencies, MedicalRank } from '@/types';

function AuthCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    async function handleAuthCallback() {
      try {
        if (!supabase) {
          throw new Error('Supabase client is not initialized.');
        }

        // Wait a small moment for hash/params parsing
        const { data: { session }, error: sessionError } = await supabase.auth.getSession();
        if (sessionError) throw sessionError;

        if (!session?.user) {
          throw new Error('No user session found in redirect.');
        }

        const convertFromId = searchParams.get('convert_from');
        let guestProfile: UserProfile | null = null;

        if (convertFromId) {
          // Retrieve guest details from localStorage prior to parsing Google profile
          const localData = localStorage.getItem('differential_user_profile');
          if (localData) {
            try {
              const parsed = JSON.parse(localData) as UserProfile;
              if (parsed.id === convertFromId && parsed.accountType === 'guest') {
                guestProfile = parsed;
              }
            } catch (e) {
              console.error('Error parsing cached guest profile:', e);
            }
          }
        }

        // Clear local storage guest key so getCurrentUser fetches a clean profile from Supabase
        localStorage.removeItem('differential_user_profile');

        // Fetch or create new Google UserProfile
        const googleProfile = await authService.getCurrentUser();
        if (!googleProfile) {
          throw new Error('Failed to retrieve user profile after authentication.');
        }

        if (guestProfile) {
          // Merge progress
          const mergedXP = googleProfile.xp + guestProfile.xp;
          const calculateRank = (xp: number): MedicalRank => {
            if (xp >= 50000) return 'Senior Consultant';
            if (xp >= 20000) return 'Consultant';
            if (xp >= 10000) return 'Chief Resident';
            if (xp >= 5000) return 'Senior Resident';
            if (xp >= 2000) return 'Junior Resident';
            if (xp >= 500) return 'Intern';
            return 'Medical Student';
          };

          const mergedAchievements = Array.from(new Set([...googleProfile.achievements, ...guestProfile.achievements]));
          
          const mergedCompetencies = { ...googleProfile.competencies };
          Object.keys(guestProfile.competencies).forEach((key) => {
            const k = key as keyof UserCompetencies;
            if (guestProfile.competencies[k] && googleProfile.competencies[k]) {
              const guestComp = guestProfile.competencies[k];
              const googleComp = googleProfile.competencies[k];
              const newXp = googleComp.xp + guestComp.xp;
              mergedCompetencies[k] = {
                level: Math.max(googleComp.level, Math.floor(Math.sqrt(newXp / 100)) + 1),
                xp: newXp,
                casesCompleted: googleComp.casesCompleted + guestComp.casesCompleted,
              };
            }
          });

          const totalSolved = googleProfile.statistics.casesCompleted + guestProfile.statistics.casesCompleted;
          const mergedStats = {
            casesAttempted: googleProfile.statistics.casesAttempted + guestProfile.statistics.casesAttempted,
            casesCompleted: totalSolved,
            patientsSaved: googleProfile.statistics.patientsSaved + guestProfile.statistics.patientsSaved,
            patientsDeteriorated: googleProfile.statistics.patientsDeteriorated + guestProfile.statistics.patientsDeteriorated,
            patientsDeceased: googleProfile.statistics.patientsDeceased + guestProfile.statistics.patientsDeceased,
            correctDiagnosesCount: googleProfile.statistics.correctDiagnosesCount + guestProfile.statistics.correctDiagnosesCount,
            perfectShiftsCount: googleProfile.statistics.perfectShiftsCount + guestProfile.statistics.perfectShiftsCount,
            totalTimeSpentSeconds: googleProfile.statistics.totalTimeSpentSeconds + guestProfile.statistics.totalTimeSpentSeconds,
            longestStreak: Math.max(googleProfile.statistics.longestStreak || 0, guestProfile.statistics.longestStreak || 0),
            currentStreak: Math.max(googleProfile.statistics.currentStreak || 0, guestProfile.statistics.currentStreak || 0),
            averageScore: Math.round(
              ((googleProfile.statistics.averageScore || 0) * googleProfile.statistics.casesCompleted +
                (guestProfile.statistics.averageScore || 0) * guestProfile.statistics.casesCompleted) /
                Math.max(1, totalSolved)
            ),
          };

          const mergedProfile: UserProfile = {
            ...googleProfile,
            displayName: googleProfile.displayName || guestProfile.displayName,
            xp: mergedXP,
            rank: calculateRank(mergedXP),
            competencies: mergedCompetencies,
            achievements: mergedAchievements,
            statistics: mergedStats,
          };

          // Save back to db and local cache
          await authService.updateProfile(mergedProfile);
        }

        // Redirect to dashboard
        router.push('/dashboard');
      } catch (err: any) {
        console.error('OAuth Callback Error:', err);
        setErrorMsg(err.message || 'Authentication synchronization failed.');
        setTimeout(() => {
          router.push('/');
        }, 3000);
      }
    }

    handleAuthCallback();
  }, [router, searchParams]);

  if (errorMsg) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-slate-50 dark:bg-hospital-dark p-4 text-center">
        <div className="text-red-500 font-bold mb-2">Authentication Error</div>
        <p className="text-sm text-slate-500 dark:text-slate-400">{errorMsg}</p>
        <p className="text-xs text-slate-400 mt-4">Redirecting back to login...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-hospital-dark">
      <LoadingSpinner size="lg" label="Synchronizing credentials with medical registry..." />
    </div>
  );
}

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={
      <div className="flex min-h-screen items-center justify-center bg-slate-50 dark:bg-hospital-dark">
        <LoadingSpinner size="lg" label="Loading authentication stream..." />
      </div>
    }>
      <AuthCallbackContent />
    </Suspense>
  );
}
