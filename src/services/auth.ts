import { supabase, isSupabaseConfigured } from '../lib/supabase';
import { UserProfile, AccountType } from '../types';

const LOCAL_STORAGE_KEY = 'differential_user_profile';

// Helper to create a default starting user profile
export const createDefaultProfile = (id: string, name: string, email?: string, isGoogle = false): UserProfile => {
  return {
    id,
    displayName: name,
    email,
    accountType: isGoogle ? 'google' : 'guest',
    createdDate: new Date().toISOString(),
    rank: 'Medical Student',
    xp: 0,
    unlockedModes: ['student-ward', 'emergency-department'], // Unlock initial modes for MVP exploration
    competencies: {
      cardiology: { level: 1, xp: 0, casesCompleted: 0 },
      respiratory: { level: 1, xp: 0, casesCompleted: 0 },
      gastroenterology: { level: 1, xp: 0, casesCompleted: 0 },
      neurology: { level: 1, xp: 0, casesCompleted: 0 },
      endocrinology: { level: 1, xp: 0, casesCompleted: 0 },
      emergencyMedicine: { level: 1, xp: 0, casesCompleted: 0 },
      diagnostics: { level: 1, xp: 0, casesCompleted: 0 },
      pharmacology: { level: 1, xp: 0, casesCompleted: 0 },
      procedures: { level: 1, xp: 0, casesCompleted: 0 },
      clinicalReasoning: { level: 1, xp: 0, casesCompleted: 0 },
    },
    achievements: [],
    statistics: {
      casesAttempted: 0,
      casesCompleted: 0,
      patientsSaved: 0,
      patientsDeteriorated: 0,
      patientsDeceased: 0,
      correctDiagnosesCount: 0,
      perfectShiftsCount: 0,
      totalTimeSpentSeconds: 0,
      longestStreak: 0,
      currentStreak: 0,
      averageScore: 0,
    }
  };
};

export const authService = {
  // Initiates Google login via Supabase or simulates it
  async signInWithGoogle(): Promise<{ success: boolean; error?: string }> {
    if (isSupabaseConfigured && supabase) {
      try {
        const { error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo: typeof window !== 'undefined' ? `${window.location.origin}/auth/callback` : undefined,
          },
        });
        if (error) throw error;
        return { success: true };
      } catch (err: any) {
        console.error('Google Sign-In Error:', err);
        return { success: false, error: err.message };
      }
    } else {
      // Mock flow when Supabase is not configured
      console.warn('Supabase is not configured. Simulating Google login (mock mode)...');
      
      // Simulate OAuth redirect or mock profile generation directly
      const mockId = 'google-mock-' + Math.random().toString(36).substring(2, 11);
      const mockUser = createDefaultProfile(mockId, 'Dr. Emily Harrison (Google)', 'emily.harrison@teachinghospital.edu', true);
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(mockUser));
      localStorage.setItem('medup_saved_profile', JSON.stringify(mockUser));
      
      // Refresh page to trigger route changes
      if (typeof window !== 'undefined') {
        window.location.href = '/dashboard';
      }
      return { success: true };
    }
  },

  // Signs in as a Guest and generates a local temporary profile
  async signInAsGuest(customName?: string): Promise<{ success: boolean; data?: UserProfile; error?: string }> {
    try {
      const guestId = 'guest-' + Math.random().toString(36).substring(2, 11);
      const name = customName?.trim() || `Student_${Math.floor(1000 + Math.random() * 9000)}`;
      const newGuest = createDefaultProfile(guestId, name, undefined, false);
      
      if (isSupabaseConfigured && supabase) {
        // If Supabase is online, we could save the guest profile in DB if there is an anonymous auth session.
        // For MVP, we can also manage guests locally and convert them on Google Sign-In.
      }
      
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newGuest));
      localStorage.setItem('medup_saved_profile', JSON.stringify(newGuest));
      return { success: true, data: newGuest };
    } catch (err: any) {
      console.error('Guest Sign-In Error:', err);
      return { success: false, error: err.message };
    }
  },

  // Retrieves the current logged in user profile
  async getCurrentUser(): Promise<UserProfile | null> {
    // 1. Try to fetch profile from local storage first (covers guests & mock sessions)
    const localProfileStr = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (localProfileStr) {
      try {
        return JSON.parse(localProfileStr) as UserProfile;
      } catch {
        localStorage.removeItem(LOCAL_STORAGE_KEY);
      }
    }

    // 2. If Supabase is configured, check active Supabase Auth session
    if (isSupabaseConfigured && supabase) {
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const user = session.user;
          
          // Try to fetch profile from profiles table
          const { data: profile, error } = await supabase
            .from('profiles')
            .select('*')
            .eq('id', user.id)
            .single();

          if (error && error.code !== 'PGRST116') {
            console.error('Error fetching Supabase user profile:', error);
          }

          if (profile) {
            // Profile found, cache it and return
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(profile));
            return profile as UserProfile;
          } else {
            // Profile does not exist yet, create default entry for Google user
            const newGoogleProfile = createDefaultProfile(
              user.id,
              user.user_metadata?.full_name || user.email?.split('@')[0] || 'Medical Professional',
              user.email,
              true
            );

            // Attempt to insert into profiles table
            const { error: insertError } = await supabase
              .from('profiles')
              .insert(newGoogleProfile);

            if (insertError) {
              console.error('Error creating user profile in Supabase:', insertError);
            }

            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(newGoogleProfile));
            return newGoogleProfile;
          }
        }
      } catch (err) {
        console.error('Error in getCurrentUser auth check:', err);
      }
    }

    return null;
  },

  // Updates the user profile (e.g., XP, stats, ranks)
  async updateProfile(profile: UserProfile): Promise<{ success: boolean; error?: string }> {
    try {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(profile));
      localStorage.setItem('medup_saved_profile', JSON.stringify(profile));

      if (isSupabaseConfigured && supabase && profile.accountType === 'google') {
        const { error } = await supabase
          .from('profiles')
          .update(profile)
          .eq('id', profile.id);
        
        if (error) throw error;
      }
      return { success: true };
    } catch (err: any) {
      console.error('Error updating user profile:', err);
      return { success: false, error: err.message };
    }
  },

  // Performs signing out
  async signOut(): Promise<{ success: boolean; error?: string }> {
    try {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
      
      if (isSupabaseConfigured && supabase) {
        const { error } = await supabase.auth.signOut();
        if (error) throw error;
      }
      return { success: true };
    } catch (err: any) {
      console.error('Error signing out:', err);
      return { success: false, error: err.message };
    }
  },

  // Converts a guest profile to Google account, maintaining progress/state
  async convertGuestToGoogle(currentProfile: UserProfile): Promise<{ success: boolean; error?: string }> {
    if (isSupabaseConfigured && supabase) {
      try {
        // Redirect to Google to authenticate
        // Supabase OAuth handles linking if structured, or we can upsert the profile using their Google ID
        // during subsequent redirect matching
        const { error } = await supabase.auth.signInWithOAuth({
          provider: 'google',
          options: {
            redirectTo: `${window.location.origin}/auth/callback?convert_from=${currentProfile.id}`,
          },
        });
        if (error) throw error;
        return { success: true };
      } catch (err: any) {
        console.error('Error during guest conversion:', err);
        return { success: false, error: err.message };
      }
    } else {
      // Mock convert guest to Google
      console.warn('Supabase not configured. Mocking conversion to Google account...');
      const updatedProfile: UserProfile = {
        ...currentProfile,
        accountType: 'google',
        displayName: `${currentProfile.displayName} (Linked)`,
        email: 'linked.professional@teachinghospital.edu'
      };
      await this.updateProfile(updatedProfile);
      return { success: true };
    }
  },

  // Resumes profile from the persistent backup key
  async resumeSavedProfile(): Promise<{ success: boolean; data?: UserProfile; error?: string }> {
    try {
      const saved = localStorage.getItem('medup_saved_profile');
      if (!saved) throw new Error('No saved profile found');
      localStorage.setItem(LOCAL_STORAGE_KEY, saved);
      return { success: true, data: JSON.parse(saved) as UserProfile };
    } catch (err: any) {
      return { success: false, error: err.message };
    }
  }
};
