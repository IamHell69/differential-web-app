'use client';

import React, { createContext, useContext, useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { UserProfile, MedicalRank } from '../types';
import { authService } from '../services/auth';
import { supabase } from '../lib/supabaseClient';

interface AuthContextType {
  user: UserProfile | null;
  loading: boolean;
  loginAsGuest: (name?: string) => Promise<boolean>;
  loginWithGoogle: () => Promise<boolean>;
  logout: () => Promise<boolean>;
  gainXP: (amount: number) => Promise<boolean>;
  linkAccount: () => Promise<boolean>;
  refreshUser: () => Promise<void>;
  resumeSavedProfile: () => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const router = useRouter();

  // Load user on mount and subscribe to auth state changes
  useEffect(() => {
    async function loadUser() {
      try {
        const currentUser = await authService.getCurrentUser();
        setUser(currentUser);
      } catch (err) {
        console.error('Failed to load user session:', err);
      } finally {
        setLoading(false);
      }
    }
    loadUser();

    if (supabase) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange(
        async (event, session) => {
          console.log('[AUTH] Real-time auth state event:', event);
          if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
            try {
              const currentUser = await authService.getCurrentUser();
              setUser(currentUser);
            } catch (err) {
              console.error('[AUTH] Failed to refresh user on state change:', err);
            }
          } else if (event === 'SIGNED_OUT') {
            setUser(null);
          }
        }
      );
      return () => {
        subscription.unsubscribe();
      };
    }
  }, []);

  // Listen for custom achievementUnlocked events to synchronize profile state
  useEffect(() => {
    const handleAchievementUnlocked = async (e: Event) => {
      const customEvent = e as CustomEvent<{ id: string }>;
      const achievementId = customEvent.detail?.id;
      if (!achievementId || !user) return;

      if (user.achievements.includes(achievementId)) return;

      const updatedProfile: UserProfile = {
        ...user,
        achievements: [...user.achievements, achievementId],
      };

      const result = await authService.updateProfile(updatedProfile);
      if (result.success) {
        setUser(updatedProfile);
        console.log(`[ACHIEVEMENT UNLOCKED] ID: ${achievementId}`);
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener('achievementUnlocked', handleAchievementUnlocked);
    }
    return () => {
      if (typeof window !== 'undefined') {
        window.removeEventListener('achievementUnlocked', handleAchievementUnlocked);
      }
    };
  }, [user]);

  const refreshUser = async () => {
    try {
      const currentUser = await authService.getCurrentUser();
      setUser(currentUser);
    } catch (err) {
      console.error('Failed to refresh user:', err);
    }
  };

  const loginAsGuest = async (name?: string): Promise<boolean> => {
    setLoading(true);
    const result = await authService.signInAsGuest(name);
    if (result.success && result.data) {
      setUser(result.data);
      router.push('/dashboard');
      setLoading(false);
      return true;
    }
    setLoading(false);
    return false;
  };

  const loginWithGoogle = async (): Promise<boolean> => {
    setLoading(true);
    const result = await authService.signInWithGoogle();
    setLoading(false);
    return result.success;
  };

  const logout = async (): Promise<boolean> => {
    setLoading(true);
    const result = await authService.signOut();
    if (result.success) {
      setUser(null);
      router.push('/');
      setLoading(false);
      return true;
    }
    setLoading(false);
    return false;
  };

  // Helper function to handle progression logic (XP thresholds and Ranks)
  const calculateRank = (currentXP: number): MedicalRank => {
    if (currentXP >= 50000) return 'Senior Consultant';
    if (currentXP >= 20000) return 'Consultant';
    if (currentXP >= 10000) return 'Chief Resident';
    if (currentXP >= 5000) return 'Senior Resident';
    if (currentXP >= 2000) return 'Junior Resident';
    if (currentXP >= 500) return 'Intern';
    return 'Medical Student';
  };

  const gainXP = async (amount: number): Promise<boolean> => {
    if (!user) return false;
    
    const newXP = user.xp + amount;
    const oldRank = user.rank;
    const newRank = calculateRank(newXP);
    
    const updatedProfile: UserProfile = {
      ...user,
      xp: newXP,
      rank: newRank,
      statistics: {
        ...user.statistics,
        totalTimeSpentSeconds: user.statistics.totalTimeSpentSeconds + 10 // Mock additional time
      }
    };

    // If rank changed, print immersive banner message in components using a state or notification
    const success = await authService.updateProfile(updatedProfile);
    if (success.success) {
      setUser(updatedProfile);
      
      // Rank promotion check
      if (oldRank !== newRank && typeof window !== 'undefined') {
        // Trigger a banner/modal/sound notification
        console.log(`Congratulations. You have been promoted to ${newRank}.`);
      }
      return true;
    }
    return false;
  };

  const linkAccount = async (): Promise<boolean> => {
    if (!user) return false;
    const result = await authService.convertGuestToGoogle(user);
    return result.success;
  };

  const resumeSavedProfile = async (): Promise<boolean> => {
    setLoading(true);
    const result = await authService.resumeSavedProfile();
    if (result.success && result.data) {
      setUser(result.data);
      router.push('/dashboard');
      setLoading(false);
      return true;
    }
    setLoading(false);
    return false;
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        loginAsGuest,
        loginWithGoogle,
        logout,
        gainXP,
        linkAccount,
        refreshUser,
        resumeSavedProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};
