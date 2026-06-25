'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  GraduationCap, 
  Activity, 
  Moon, 
  Infinity as InfinityIcon, 
  Settings, 
  Award, 
  Clock, 
  Plus, 
  ShieldCheck, 
  Lock, 
  Trophy, 
  Sparkles,
  Stethoscope
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useSound } from '@/hooks/useSound';
import { PageContainer } from '@/components/ui/PageContainer';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { Notification } from '@/components/ui/Notification';
import { ProfileCard } from '@/components/ui/ProfileCard';
import { StatusIndicator } from '@/components/ui/StatusIndicator';

interface AchievementItem {
  id: string;
  title: string;
  description: string;
  unlocked: boolean;
  category: 'clinical' | 'emergency' | 'efficiency';
}

export default function Dashboard() {
  const { user, gainXP, loading } = useAuth();
  const { playBeep, playAchievement } = useSound();
  
  const [isXpGaining, setIsXpGaining] = useState(false);
  const [promotionMsg, setPromotionMsg] = useState('');
  const [xpFeedback, setXpFeedback] = useState('');
  const [timeGreeting, setTimeGreeting] = useState('Welcome back');

  // Dynamic greeting based on current local hour
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setTimeGreeting('Good Morning');
    else if (hour < 17) setTimeGreeting('Good Afternoon');
    else setTimeGreeting('Good Evening');
  }, []);

  if (loading || !user) {
    return null; // ClientLayout will show spinner
  }

  // Pre-seed placeholder achievements for Phase 1 exploration
  const mockAchievements: AchievementItem[] = [
    {
      id: 'first_saved',
      title: 'First Patient Saved',
      description: 'Successfully diagnosed and treated your first clinical case.',
      unlocked: true,
      category: 'clinical',
    },
    {
      id: 'perfect_shift',
      title: 'Perfect Shift',
      description: 'Completed a full shift with zero clinical errors or misdiagnoses.',
      unlocked: false,
      category: 'clinical',
    },
    {
      id: 'diagnostic_master',
      title: 'Diagnostic Master',
      description: 'Diagnosed a critical coronary syndrome with zero unnecessary tests.',
      unlocked: false,
      category: 'efficiency',
    },
    {
      id: 'code_blue',
      title: 'Emergency Expert',
      description: 'Intervened successfully during an acute cardiac arrest code.',
      unlocked: false,
      category: 'emergency',
    },
  ];

  const handleGainXpTest = async () => {
    setIsXpGaining(true);
    setXpFeedback('');
    
    const xpAmount = 150;
    const oldRank = user.rank;
    
    playBeep();
    
    const success = await gainXP(xpAmount);
    if (success) {
      setXpFeedback(`+${xpAmount} XP logged in registry.`);
      
      const tempNewXP = user.xp + xpAmount;
      const getRankForXP = (xp: number) => {
        if (xp >= 10000) return 'Consultant';
        if (xp >= 5000) return 'Senior Resident';
        if (xp >= 2000) return 'Junior Resident';
        if (xp >= 500) return 'Intern';
        return 'Medical Student';
      };
      
      const newRank = getRankForXP(tempNewXP);
      if (oldRank !== newRank) {
        playAchievement();
        setPromotionMsg(`Congratulations! You have been promoted to ${newRank}.`);
      }
    }
    setIsXpGaining(false);
  };

  const shiftDepartments = [
    {
      name: 'Student Ward',
      href: '/student-ward',
      icon: <GraduationCap className="h-6 w-6" />,
      color: 'bg-sky-500/10 text-sky-500 border-sky-500/25',
      vibe: 'Calm, Organized & Bright',
      description: 'Learn reasoning fundamentals. Stable patient admissions with zero timer pressure.',
      status: 'Admitting Patients',
      statusType: 'stable' as const,
      difficulty: 'Training',
    },
    {
      name: 'Emergency Department',
      href: '/emergency-department',
      icon: <Activity className="h-6 w-6" />,
      color: 'bg-teal-500/10 text-teal-500 border-teal-500/25',
      vibe: 'High Information Density',
      description: 'Triaging under pressure. Dynamic vitals deterioration, alarms, and cardiac emergencies.',
      status: '2 Beds Open',
      statusType: 'active' as const,
      difficulty: 'Moderate',
    },
    {
      name: 'Night Shift Operations',
      href: '/night-shift',
      icon: <Moon className="h-6 w-6" />,
      color: 'bg-indigo-500/10 text-indigo-500 border-indigo-500/25',
      vibe: 'Subtle Dark Theme Vibe',
      description: 'Understaffed on-call rounds. Reduced laboratory access, equipment delays, and complications.',
      status: 'On-Call Queue Active',
      statusType: 'active' as const,
      difficulty: 'Advanced',
    },
    {
      name: 'Endless Shift Trial',
      href: '/endless-shift',
      icon: <InfinityIcon className="h-6 w-6" />,
      color: 'bg-purple-500/10 text-purple-500 border-purple-500/25',
      vibe: 'Competitive Leaderboards',
      description: 'Endurance check. Endless queue streams. Ramping patient complexity and survival streak scores.',
      status: 'Shift Board Open',
      statusType: 'stable' as const,
      difficulty: 'Expert',
    },
  ];

  return (
    <PageContainer>
      {/* Dynamic Header */}
      <SectionHeader 
        title="Central Hospital Hub" 
        description={`${timeGreeting}, Dr. ${user.displayName.split(' ')[0]}. Manage your shift board and review clinical credentials.`}
        action={
          <Button 
            onClick={handleGainXpTest} 
            loading={isXpGaining}
            variant="outline"
            size="sm"
            className="font-mono text-xs border-medical-blue-500/30 text-medical-blue-500"
          >
            <Plus className="h-3.5 w-3.5 mr-1" />
            Simulate Shift Completion (+150 XP)
          </Button>
        }
      />

      {/* Registry Messages */}
      <div className="space-y-4 mb-6">
        {promotionMsg && (
          <Notification 
            type="success" 
            message={promotionMsg} 
            onClose={() => setPromotionMsg('')} 
          />
        )}
        {xpFeedback && (
          <Notification 
            type="info" 
            message={xpFeedback} 
            onClose={() => setXpFeedback('')} 
            autoCloseMs={2500}
          />
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Hub: Shift Boards & Competency Index */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Shift Departments Selectors */}
          <div>
            <div className="flex items-center justify-between mb-3.5">
              <h2 className="text-lg font-bold tracking-tight text-slate-800 dark:text-slate-100 flex items-center">
                <Stethoscope className="h-5 w-5 mr-2 text-medical-blue-500" />
                Select Shift Department
              </h2>
              <span className="text-[10px] font-mono font-semibold text-slate-450 dark:text-slate-500 uppercase">
                4 Active Wards
              </span>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {shiftDepartments.map((dept) => (
                <Link key={dept.href} href={dept.href} onClick={playBeep} className="block">
                  <Card hoverable className="h-full border-slate-200/80 dark:border-hospital-dark-border flex flex-col justify-between p-6">
                    <div>
                      <div className="flex items-start justify-between">
                        <div className={`p-2.5 rounded-xl border ${dept.color}`}>
                          {dept.icon}
                        </div>
                        <div className="text-right">
                          <span className="text-[9px] font-mono font-semibold uppercase tracking-wider block text-slate-400">
                            DIFFICULTY
                          </span>
                          <span className={`text-[10px] font-bold uppercase ${
                            dept.difficulty === 'Training' ? 'text-blue-500' :
                            dept.difficulty === 'Moderate' ? 'text-teal-500' :
                            dept.difficulty === 'Advanced' ? 'text-alert-amber-500' :
                            'text-critical-red-500'
                          }`}>
                            {dept.difficulty}
                          </span>
                        </div>
                      </div>

                      <div className="mt-4">
                        <h3 className="text-base font-bold text-slate-850 dark:text-slate-150">
                          {dept.name}
                        </h3>
                        <p className="text-[10px] font-medium text-slate-400 dark:text-slate-500 font-mono mt-0.5">
                          {dept.vibe}
                        </p>
                        <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed mt-2">
                          {dept.description}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between border-t border-slate-100 dark:border-hospital-dark-border mt-4 pt-3.5">
                      <StatusIndicator status={dept.statusType} label={dept.status} />
                      <span className="text-[10px] text-medical-blue-500 font-bold hover:underline flex items-center">
                        Enter Ward
                      </span>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          </div>

          {/* Locked Competency Framework Section */}
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-850 dark:text-slate-100 mb-3.5">
              Clinical Competency Index
            </h2>
            <Card className="border-slate-200 dark:border-hospital-dark-border">
              <CardContent className="p-6">
                <p className="text-xs text-slate-500 dark:text-slate-450 leading-relaxed mb-4">
                  Credentials verify your reasoning accuracy in specific domains. Earn level ups by completing shifts.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {Object.entries(user.competencies).map(([domain, data]) => {
                    const labelMap: Record<string, string> = {
                      cardiology: 'Cardiology (CAD, Arrhythmia)',
                      respiratory: 'Respiratory (Sepsis, Asthma)',
                      gastroenterology: 'Gastrointestinal (GI Bleed)',
                      neurology: 'Neurology (Stroke, Seizure)',
                      endocrinology: 'Endocrinology (DKA, Thyroid)',
                      emergencyMedicine: 'Emergency Triage Rules',
                      diagnostics: 'Diagnostic Efficiency (Lab costs)',
                    };

                    return (
                      <div 
                        key={domain} 
                        className="p-3 border border-slate-100 dark:border-hospital-dark-border bg-slate-50/50 dark:bg-slate-900/10 rounded-lg flex items-center justify-between"
                      >
                        <div className="space-y-1 pr-2 min-w-0">
                          <span className="text-xs font-semibold text-slate-700 dark:text-slate-300 block truncate">
                            {labelMap[domain] || domain}
                          </span>
                          <div className="flex items-center space-x-1 text-[9px] font-mono text-slate-450 dark:text-slate-500">
                            <span>Level {data.level}</span>
                            <span>•</span>
                            <span>{data.casesCompleted} cases</span>
                          </div>
                        </div>
                        <div className="p-1 rounded bg-slate-100 text-slate-400 dark:bg-slate-850 dark:text-slate-500">
                          <Lock className="h-3 w-3" />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </div>

        </div>

        {/* Profiles, Stats, and Achievements */}
        <div className="space-y-6">
          
          {/* Dynamic Profile Card */}
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-850 dark:text-slate-100 mb-3">
              Officer Credentials
            </h2>
            <ProfileCard user={user} />
          </div>

          {/* Active Statistics Card */}
          <Card className="border-slate-200 dark:border-hospital-dark-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center">
                <Clock className="h-4.5 w-4.5 mr-1.5 text-medical-blue-500" />
                Shift Audit Log
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3.5 text-xs font-medium">
              <div className="flex justify-between items-center py-1.5 border-b border-slate-100 dark:border-hospital-dark-border">
                <span className="text-slate-450 dark:text-slate-500">Cases Attempted:</span>
                <span className="font-mono">{user.statistics.casesAttempted}</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-slate-100 dark:border-hospital-dark-border">
                <span className="text-slate-450 dark:text-slate-500">Cases Completed:</span>
                <span className="font-mono">{user.statistics.casesCompleted}</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-slate-100 dark:border-hospital-dark-border">
                <span className="text-slate-450 dark:text-slate-500">Patients Saved:</span>
                <span className="font-mono text-teal-600 dark:text-accent-teal-500">{user.statistics.patientsSaved}</span>
              </div>
              <div className="flex justify-between items-center py-1.5 border-b border-slate-100 dark:border-hospital-dark-border">
                <span className="text-slate-450 dark:text-slate-500">Deceased:</span>
                <span className="font-mono text-slate-400">{user.statistics.patientsDeceased}</span>
              </div>
            </CardContent>
          </Card>

          {/* Future Ready Achievement Section */}
          <div>
            <h2 className="text-lg font-bold tracking-tight text-slate-850 dark:text-slate-100 mb-3.5">
              Unlocked Medals
            </h2>
            <Card className="border-slate-200 dark:border-hospital-dark-border">
              <CardContent className="p-4 space-y-3.5">
                {mockAchievements.map((ach) => (
                  <div 
                    key={ach.id} 
                    className={`flex items-start p-3 rounded-lg border ${
                      ach.unlocked 
                        ? 'bg-amber-500/5 border-amber-500/20 text-amber-900 dark:text-amber-300' 
                        : 'bg-slate-50/50 border-slate-100 dark:bg-slate-900/5 dark:border-hospital-dark-border text-slate-450'
                    }`}
                  >
                    <div className="mr-3 mt-0.5">
                      {ach.unlocked ? (
                        <Trophy className="h-5 w-5 text-amber-500" />
                      ) : (
                        <Lock className="h-5 w-5 text-slate-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-bold leading-snug">{ach.title}</p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-normal mt-0.5">
                        {ach.description}
                      </p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>

        </div>

      </div>
    </PageContainer>
  );
}
