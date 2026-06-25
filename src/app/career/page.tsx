'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { 
  Award, 
  Shield, 
  Flame, 
  Activity, 
  TrendingUp, 
  Clock, 
  CheckCircle, 
  ShieldAlert, 
  Sparkles, 
  BookOpen, 
  FlaskConical, 
  Stethoscope, 
  ChevronRight, 
  Lock, 
  Play, 
  RefreshCw, 
  Trash2,
  Terminal,
  ChevronLeft,
  Brain,
  AlertTriangle,
  BarChart3,
  GraduationCap,
  Target,
  Lightbulb,
  XCircle,
  CheckCircle2,
  Zap,
  FileText
} from 'lucide-react';
import { PageContainer } from '@/components/ui/PageContainer';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { StatCard } from '@/components/ui/StatCard';
import { RankBadge } from '@/components/ui/RankBadge';
import { useAuth } from '@/hooks/useAuth';
import { useSound } from '@/hooks/useSound';
import { authService } from '@/services/auth';
import { UserCompetencies, MedicalRank, UserProfile } from '@/types';
import {
  learningProfileService,
  LearningProfile,
  CaseHistoryEntry,
  ExamStage,
} from '@/services/adaptiveLearning';

// ─── Tab Types ────────────────────────────────────────────────────────────────

type CareerTab = 'overview' | 'study_hub' | 'competencies' | 'achievements';

// ─── Competency Mastery Indicator ─────────────────────────────────────────────

function MasteryBar({ value, color = 'bg-emerald-500' }: { value: number; color?: string }) {
  return (
    <div className="w-full h-1.5 bg-slate-100 dark:bg-slate-900/80 rounded-full overflow-hidden">
      <div className={`h-full rounded-full transition-all duration-700 ${color}`} style={{ width: `${value}%` }} />
    </div>
  );
}

// ─── Bias Meter Component ─────────────────────────────────────────────────────

function BiasMeter({ biasType, count, total }: { biasType: string; count: number; total: number }) {
  const pct = total > 0 ? Math.round((count / total) * 100) : 0;
  const isHigh = pct > 30;
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-[10px] font-mono">
        <span className="text-slate-450 capitalize">{biasType}</span>
        <span className={isHigh ? 'text-amber-500 font-bold' : 'text-slate-400'}>{pct}% of cases</span>
      </div>
      <MasteryBar value={pct} color={isHigh ? 'bg-amber-500' : 'bg-emerald-500'} />
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function CareerPage() {
  const { user, loading, refreshUser } = useAuth();
  const { playBeep, playAchievement } = useSound();
  const [activeTab, setActiveTab] = useState<CareerTab>('overview');
  const [learningProfile, setLearningProfile] = useState<LearningProfile | null>(null);
  const [caseHistory, setCaseHistory] = useState<CaseHistoryEntry[]>([]);

  // Load adaptive learning data on mount
  useEffect(() => {
    if (user) {
      const profile = learningProfileService.loadProfile(user.id);
      setLearningProfile(profile);
      setCaseHistory(learningProfileService.loadCaseHistory());
    }
  }, [user]);

  if (loading || !user) return null;

  // ── Rank helpers (preserved) ─────────────────────────────────────────────────
  const calculateRank = (currentXP: number): MedicalRank => {
    if (currentXP >= 50000) return 'Senior Consultant';
    if (currentXP >= 20000) return 'Consultant';
    if (currentXP >= 10000) return 'Chief Resident';
    if (currentXP >= 5000) return 'Senior Resident';
    if (currentXP >= 2000) return 'Junior Resident';
    if (currentXP >= 500) return 'Intern';
    return 'Medical Student';
  };

  const getRankProgress = (xp: number, rank: string) => {
    const thresholds = [
      { name: 'Medical Student', min: 0, max: 500 },
      { name: 'Intern', min: 500, max: 2000 },
      { name: 'Junior Resident', min: 2000, max: 5000 },
      { name: 'Senior Resident', min: 5000, max: 10000 },
      { name: 'Chief Resident', min: 10000, max: 20000 },
      { name: 'Consultant', min: 20000, max: 50000 },
      { name: 'Senior Consultant', min: 50000, max: 100000 }
    ];
    const currentRange = thresholds.find(t => t.name === rank) || thresholds[0];
    const index = thresholds.indexOf(currentRange);
    const nextRankRange = thresholds[index + 1] || currentRange;
    const isMax = index === thresholds.length - 1;
    const earned = xp - currentRange.min;
    const totalNeeded = currentRange.max - currentRange.min;
    const percent = isMax ? 100 : Math.min(100, Math.max(0, (earned / totalNeeded) * 100));
    return { percent, nextRank: isMax ? 'Max Rank' : nextRankRange.name, needed: isMax ? 0 : Math.max(0, currentRange.max - xp) };
  };

  const progress = getRankProgress(user.xp, user.rank);

  // ── Competency config (preserved) ───────────────────────────────────────────
  const competencyConfig = [
    { key: 'cardiology' as const, label: 'Cardiology', desc: 'Coronary syndromes & arrhythmia management', icon: <Activity className="h-4 w-4" />, color: 'from-red-500/20 to-red-500/5 text-red-500 border-red-500/10' },
    { key: 'respiratory' as const, label: 'Respiratory', desc: 'Pneumonias, embolisms & airway ventilation', icon: <Activity className="h-4 w-4 rotate-90" />, color: 'from-sky-500/20 to-sky-500/5 text-sky-500 border-sky-500/10' },
    { key: 'gastroenterology' as const, label: 'Gastroenterology', desc: 'Obstructions, bleedings & liver panels', icon: <BookOpen className="h-4 w-4" />, color: 'from-amber-500/20 to-amber-500/5 text-amber-500 border-amber-500/10' },
    { key: 'neurology' as const, label: 'Neurology', desc: 'Stroke alerts, seizures & mental status', icon: <Sparkles className="h-4 w-4" />, color: 'from-indigo-500/20 to-indigo-500/5 text-indigo-500 border-indigo-500/10' },
    { key: 'endocrinology' as const, label: 'Endocrinology', desc: 'DKA protocols, thyroid crises & hormones', icon: <FlaskConical className="h-4 w-4" />, color: 'from-teal-500/20 to-teal-500/5 text-teal-500 border-teal-500/10' },
    { key: 'emergencyMedicine' as const, label: 'Emergency Medicine', desc: 'Code Blue, triage & unstable resuscitation', icon: <ShieldAlert className="h-4 w-4" />, color: 'from-rose-500/20 to-rose-500/5 text-rose-500 border-rose-500/10' },
    { key: 'diagnostics' as const, label: 'Diagnostic Labs', desc: 'Serum chem, CBCs & radiology imaging', icon: <CheckCircle className="h-4 w-4" />, color: 'from-purple-500/20 to-purple-500/5 text-purple-500 border-purple-500/10' },
    { key: 'pharmacology' as const, label: 'Pharmacology', desc: 'Medication administration & side effects', icon: <FlaskConical className="h-4 w-4" />, color: 'from-pink-500/20 to-pink-500/5 text-pink-500 border-pink-500/10' },
    { key: 'procedures' as const, label: 'Clinical Procedures', desc: 'Intubation, chest tube, ECG & defib', icon: <Stethoscope className="h-4 w-4" />, color: 'from-emerald-500/20 to-emerald-500/5 text-emerald-500 border-emerald-500/10' },
    { key: 'clinicalReasoning' as const, label: 'Clinical Reasoning', desc: 'Differential boards, case accuracy & notes', icon: <Award className="h-4 w-4" />, color: 'from-cyan-500/20 to-cyan-500/5 text-cyan-500 border-cyan-500/10' }
  ];

  // ── Achievements config (preserved) ─────────────────────────────────────────
  const allAchievements = [
    { id: 'first_saved', title: 'First Patient Saved', description: 'Diagnose and resolve your first clinical case successfully.', category: 'Clinical', points: '100 XP' },
    { id: 'perfect_shift', title: 'Perfect Shift', description: 'Complete a diagnostic shift with an overall score of 95% or higher.', category: 'Clinical', points: '150 XP' },
    { id: 'diagnostic_master', title: 'Diagnostic Master', description: 'Solve a case quickly with a timing score of 90% or higher.', category: 'Efficiency', points: '100 XP' },
    { id: 'code_blue', title: 'Emergency Expert', description: 'Resolve all bedside emergency alerts in a case with a treatment score of 90% or higher.', category: 'Resuscitation', points: '100 XP' },
    { id: 'endless_admittance', title: 'First Endless Admittance', description: 'Admit and successfully resolve your first endless queue patient.', category: 'Endurance', points: '150 XP' },
    { id: 'endless_streak_3', title: 'Night Owl Survivor', description: 'Achieve a streak of 3 consecutive solved cases in Endless Shift.', category: 'Endurance', points: '200 XP' },
    { id: 'endless_streak_5', title: 'Clinical Titan', description: 'Achieve a streak of 5 consecutive solved cases in Endless Shift.', category: 'Endurance', points: '300 XP' },
    { id: 'endless_perfect', title: 'Perfect Diagnostics', description: 'Solve an expert endless case with a score of 90% or higher.', category: 'Endurance', points: '250 XP' },
  ];

  // ── Developer actions (preserved) ───────────────────────────────────────────
  const handleDevAction = async (actionType: string) => {
    playBeep();
    let updatedProfile = { ...user };

    switch (actionType) {
      case 'inject_xp':
        updatedProfile.xp += 5000;
        updatedProfile.rank = calculateRank(updatedProfile.xp);
        break;
      case 'promote':
        const nextRankMap: Record<string, string> = {
          'Medical Student': 'Intern', 'Intern': 'Junior Resident',
          'Junior Resident': 'Senior Resident', 'Senior Resident': 'Chief Resident',
          'Chief Resident': 'Consultant', 'Consultant': 'Senior Consultant',
          'Senior Consultant': 'Senior Consultant'
        };
        updatedProfile.rank = nextRankMap[user.rank] as any;
        const rankXp: Record<string, number> = {
          'Intern': 500, 'Junior Resident': 2000, 'Senior Resident': 5000,
          'Chief Resident': 10000, 'Consultant': 20000, 'Senior Consultant': 50000
        };
        updatedProfile.xp = Math.max(updatedProfile.xp, rankXp[updatedProfile.rank] || 0);
        break;
      case 'unlock_achievements':
        updatedProfile.achievements = allAchievements.map(a => a.id);
        playAchievement();
        break;
      case 'reset_stats':
        updatedProfile.xp = 0;
        updatedProfile.rank = 'Medical Student';
        updatedProfile.achievements = [];
        updatedProfile.statistics = {
          casesAttempted: 0, casesCompleted: 0, patientsSaved: 0,
          patientsDeteriorated: 0, patientsDeceased: 0, correctDiagnosesCount: 0,
          perfectShiftsCount: 0, totalTimeSpentSeconds: 0, longestStreak: 0,
          currentStreak: 0, averageScore: 0
        };
        updatedProfile.competencies = {
          cardiology: { level: 1, xp: 0, casesCompleted: 0 },
          respiratory: { level: 1, xp: 0, casesCompleted: 0 },
          gastroenterology: { level: 1, xp: 0, casesCompleted: 0 },
          neurology: { level: 1, xp: 0, casesCompleted: 0 },
          endocrinology: { level: 1, xp: 0, casesCompleted: 0 },
          emergencyMedicine: { level: 1, xp: 0, casesCompleted: 0 },
          diagnostics: { level: 1, xp: 0, casesCompleted: 0 },
          pharmacology: { level: 1, xp: 0, casesCompleted: 0 },
          procedures: { level: 1, xp: 0, casesCompleted: 0 },
          clinicalReasoning: { level: 1, xp: 0, casesCompleted: 0 }
        };
        break;
      case 'sim_success':
        updatedProfile.xp += 1200;
        updatedProfile.rank = calculateRank(updatedProfile.xp);
        updatedProfile.statistics.casesAttempted += 1;
        updatedProfile.statistics.casesCompleted += 1;
        updatedProfile.statistics.patientsSaved += 1;
        updatedProfile.statistics.correctDiagnosesCount += 1;
        updatedProfile.statistics.longestStreak = Math.max(updatedProfile.statistics.longestStreak || 0, (updatedProfile.statistics.currentStreak || 0) + 1);
        updatedProfile.statistics.currentStreak = (updatedProfile.statistics.currentStreak || 0) + 1;
        updatedProfile.statistics.averageScore = Math.round(((updatedProfile.statistics.averageScore || 0) * (updatedProfile.statistics.casesCompleted - 1) + 98) / updatedProfile.statistics.casesCompleted);
        const keys: (keyof UserCompetencies)[] = ['cardiology', 'respiratory', 'gastroenterology', 'neurology', 'endocrinology', 'emergencyMedicine', 'diagnostics', 'pharmacology', 'procedures', 'clinicalReasoning'];
        const randomKey = keys[Math.floor(Math.random() * keys.length)];
        const comp = updatedProfile.competencies[randomKey];
        if (comp) {
          const compXp = comp.xp + 150;
          updatedProfile.competencies[randomKey] = { level: Math.floor(Math.sqrt(compXp / 100)) + 1, xp: compXp, casesCompleted: comp.casesCompleted + 1 };
        }
        break;
      default:
        break;
    }

    const res = await authService.updateProfile(updatedProfile);
    if (res.success) await refreshUser();
  };

  // ── Stats derivation ─────────────────────────────────────────────────────────
  const totalCases = user.statistics?.casesCompleted || 0;
  const savedCases = user.statistics?.patientsSaved || 0;
  const deceasedCases = user.statistics?.patientsDeceased || 0;
  const correctDiagnoses = user.statistics?.correctDiagnosesCount || 0;
  const accuracy = totalCases > 0 ? Math.round((correctDiagnoses / totalCases) * 100) : 0;
  const timeSpentMins = Math.round((user.statistics?.totalTimeSpentSeconds || 0) / 60);
  const totalPie = savedCases + deceasedCases;
  const savedPercent = totalPie > 0 ? (savedCases / totalPie) * 100 : 100;
  const strokeDash = 2 * Math.PI * 40;
  const strokeOffset = strokeDash - (strokeDash * savedPercent) / 100;

  // ── Adaptive learning derived values ─────────────────────────────────────────
  const weakConcepts = learningProfile ? learningProfileService.getWeakConcepts(learningProfile) : [];
  const strongConcepts = learningProfile ? learningProfileService.getStrongConcepts(learningProfile) : [];
  const calibStats = learningProfile ? learningProfileService.getConfidenceCalibrationStats(learningProfile) : null;
  const examReadiness = learningProfile ? learningProfileService.getExamReadinessScore(learningProfile) : 0;
  const recentBiasEvents = learningProfile ? learningProfileService.getRecentBiasEvents(learningProfile, 3) : [];

  // Exam stage labels
  const examStageLabels: Record<ExamStage, string> = {
    first_mbbs: 'First MBBS',
    second_mbbs: 'Second MBBS',
    final_mbbs: 'Final MBBS',
    rotations: 'Clinical Rotations',
  };

  const tabs: { id: CareerTab; label: string; icon: React.ReactNode }[] = [
    { id: 'overview', label: 'Overview', icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'study_hub', label: 'Personalised Study Hub', icon: <Brain className="h-4 w-4" /> },
    { id: 'competencies', label: 'Competencies', icon: <Shield className="h-4 w-4" /> },
    { id: 'achievements', label: 'Achievements', icon: <Award className="h-4 w-4" /> },
  ];

  return (
    <PageContainer>
      {/* Department Header */}
      <SectionHeader
        title="Career & Progression Office"
        description="Monitor your clinical competencies, adaptive learning profile, cognitive bias metrics, and personalised study plans."
        action={
          <Link href="/dashboard">
            <Button variant="secondary" size="sm" onClick={playBeep}>
              <ChevronLeft className="h-4 w-4 mr-2" />
              Return to Hub
            </Button>
          </Link>
        }
      />

      {/* Profile Overview Card */}
      <Card className="mb-6 border-slate-200/80 dark:border-hospital-dark-border bg-gradient-to-r from-sky-500/5 to-transparent relative overflow-hidden">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
            <div className="flex items-center space-x-4">
              <div className="h-16 w-16 rounded-full bg-sky-500/10 border border-sky-500/25 flex items-center justify-center text-sky-500">
                <Award className="h-8 w-8 animate-pulse-subtle" />
              </div>
              <div className="space-y-1.5">
                <div className="flex items-center space-x-2">
                  <h2 className="text-xl font-bold text-slate-800 dark:text-slate-100">{user.displayName}</h2>
                  <RankBadge rank={user.rank} isActive />
                </div>
                <p className="text-xs text-slate-550 dark:text-slate-400 font-mono">
                  Registered: {new Date(user.createdDate).toLocaleDateString()} • Account Type: {user.accountType.toUpperCase()}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-6">
              {learningProfile && (
                <div className="text-center">
                  <span className="text-[9px] font-mono text-slate-450 uppercase block">Exam Readiness</span>
                  <p className={`text-2xl font-black font-mono tracking-tight ${examReadiness >= 70 ? 'text-emerald-500' : examReadiness >= 40 ? 'text-amber-500' : 'text-red-500'}`}>
                    {examReadiness}%
                  </p>
                </div>
              )}
              <div className="text-right shrink-0">
                <span className="text-[10px] font-bold font-mono text-slate-450 uppercase block">TOTAL EXPERIENCE</span>
                <p className="text-2xl font-black text-sky-500 font-mono tracking-tight">{user.xp.toLocaleString()} <span className="text-xs font-normal text-slate-500">XP</span></p>
              </div>
            </div>
          </div>

          {/* XP Progress Bar */}
          <div className="mt-6 space-y-2">
            <div className="flex justify-between items-center text-xs font-mono text-slate-550 dark:text-slate-400">
              <span>Next Milestone: <strong className="text-slate-700 dark:text-slate-300">{progress.nextRank}</strong></span>
              <span>{progress.needed > 0 ? `${progress.needed.toLocaleString()} XP needed` : 'Maximum rank reached'}</span>
            </div>
            <div className="w-full h-3 bg-slate-100 dark:bg-slate-900 rounded-full overflow-hidden border border-slate-200/40 dark:border-slate-800/40 flex p-0.5">
              <div className="bg-gradient-to-r from-sky-500 to-indigo-500 h-full rounded-full transition-all duration-500" style={{ width: `${progress.percent}%` }} />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tab Navigation */}
      <div className="flex space-x-1 mb-6 bg-slate-100 dark:bg-slate-900/40 p-1 rounded-xl border border-slate-200/50 dark:border-slate-800/50">
        {tabs.map(tab => (
          <button
            key={tab.id}
            onClick={() => { playBeep(); setActiveTab(tab.id); }}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg text-xs font-semibold flex-1 justify-center transition-all duration-200 ${
              activeTab === tab.id
                ? 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
            }`}
          >
            {tab.icon}
            <span className="hidden sm:inline">{tab.label}</span>
          </button>
        ))}
      </div>

      {/* ── TAB: Overview ── */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Statistics */}
          <div className="lg:col-span-1 space-y-6">
            <Card className="border-slate-200 dark:border-hospital-dark-border">
              <CardHeader className="pb-3 border-b border-slate-100 dark:border-hospital-dark-border">
                <CardTitle className="text-sm">Clinical Statistics Summary</CardTitle>
                <CardDescription>Aggregate logs of your ward simulation outcomes.</CardDescription>
              </CardHeader>
              <CardContent className="pt-4 space-y-3.5 text-xs">
                {[
                  { label: 'Cases Completed', value: totalCases, mono: true },
                  { label: 'Average Accuracy', value: `${user.statistics?.averageScore || accuracy}%`, color: 'text-sky-500' },
                  { label: 'Time Spent Diagnosing', value: `${timeSpentMins} mins` },
                  { label: 'Current Streak', value: `${user.statistics?.currentStreak || 0} cases`, color: 'text-purple-500' },
                  { label: 'Best Streak', value: `${user.statistics?.longestStreak || 0} cases`, color: 'text-purple-500' },
                ].map(({ label, value, color, mono }) => (
                  <div key={label} className="flex justify-between items-center">
                    <span className="text-slate-555">{label}:</span>
                    <span className={`font-bold font-mono ${color || 'text-slate-800 dark:text-slate-200'}`}>{value}</span>
                  </div>
                ))}
              </CardContent>
            </Card>

            {/* Survival Pie */}
            <Card className="border-slate-200 dark:border-hospital-dark-border">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm">Patient Outcomes Breakdown</CardTitle>
              </CardHeader>
              <CardContent className="flex flex-col items-center justify-center p-4">
                {totalPie > 0 ? (
                  <div className="flex items-center space-x-6">
                    <div className="relative h-24 w-24">
                      <svg className="w-full h-full transform -rotate-95" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="40" fill="transparent" stroke="#ef4444" strokeWidth="10" />
                        <circle cx="50" cy="50" r="40" fill="transparent" stroke="#10b981" strokeWidth="10"
                          strokeDasharray={strokeDash} strokeDashoffset={strokeOffset}
                          className="transition-all duration-700 ease-out" />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-[10px] font-mono font-bold text-slate-400">SURVIVAL</span>
                        <span className="text-sm font-bold text-emerald-500 font-mono">{Math.round(savedPercent)}%</span>
                      </div>
                    </div>
                    <div className="space-y-1.5 text-xs">
                      <div className="flex items-center space-x-2"><span className="h-2.5 w-2.5 rounded-full bg-emerald-500" /><span className="text-slate-700 dark:text-slate-300 font-semibold">{savedCases} Saved</span></div>
                      <div className="flex items-center space-x-2"><span className="h-2.5 w-2.5 rounded-full bg-red-500" /><span className="text-slate-700 dark:text-slate-300 font-semibold">{deceasedCases} Deceased</span></div>
                    </div>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-450 font-mono text-center py-6">No patient cases completed yet.</p>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Quick Adaptive Summary */}
          <div className="lg:col-span-2 space-y-6">
            {learningProfile && learningProfile.totalCasesAttempted > 0 ? (
              <>
                {/* Weak & Strong Concepts */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Card className="border-red-500/20 bg-red-500/[0.015] dark:bg-red-950/[0.03]">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-xs flex items-center text-red-500">
                        <AlertTriangle className="h-4 w-4 mr-1.5" />
                        Weak Areas — Remediation Required
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-2 space-y-3">
                      {weakConcepts.length > 0 ? weakConcepts.map(c => (
                        <div key={c.conceptId} className="space-y-1">
                          <div className="flex justify-between text-[10px]">
                            <span className="font-semibold text-slate-700 dark:text-slate-300">{c.label}</span>
                            <span className="font-mono text-red-500">{Math.round((c.correctCount / c.attempts) * 100)}%</span>
                          </div>
                          <MasteryBar value={Math.round((c.correctCount / c.attempts) * 100)} color="bg-red-500" />
                          <span className="text-[9px] font-mono text-slate-400">{c.attempts} attempts · Status: {c.remediationStatus.replace(/_/g, ' ')}</span>
                        </div>
                      )) : <p className="text-[10px] text-slate-400 italic">No weak areas identified yet.</p>}
                    </CardContent>
                  </Card>

                  <Card className="border-emerald-500/20 bg-emerald-500/[0.015] dark:bg-emerald-950/[0.03]">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-xs flex items-center text-emerald-600">
                        <CheckCircle2 className="h-4 w-4 mr-1.5" />
                        Strengths — Mastered Concepts
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="pt-2 space-y-3">
                      {strongConcepts.length > 0 ? strongConcepts.map(c => (
                        <div key={c.conceptId} className="space-y-1">
                          <div className="flex justify-between text-[10px]">
                            <span className="font-semibold text-slate-700 dark:text-slate-300">{c.label}</span>
                            <span className="font-mono text-emerald-500">{Math.round((c.correctCount / c.attempts) * 100)}%</span>
                          </div>
                          <MasteryBar value={Math.round((c.correctCount / c.attempts) * 100)} color="bg-emerald-500" />
                        </div>
                      )) : <p className="text-[10px] text-slate-400 italic">Keep solving cases to identify strengths.</p>}
                    </CardContent>
                  </Card>
                </div>

                {/* Cognitive Bias Meters */}
                <Card className="border-amber-500/20 bg-amber-500/[0.01]">
                  <CardHeader className="pb-3 border-b border-amber-500/10">
                    <CardTitle className="text-xs flex items-center text-amber-600">
                      <Brain className="h-4 w-4 mr-1.5" />
                      Cognitive Bias Detector
                    </CardTitle>
                    <CardDescription className="text-[10px]">Patterns identified from your diagnostic decision-making across {learningProfile.totalCasesAttempted} cases.</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-3 space-y-4">
                    <div className="grid grid-cols-2 gap-x-6 gap-y-3">
                      <BiasMeter biasType="Anchoring" count={learningProfile.anchoringCount} total={learningProfile.totalCasesAttempted} />
                      <BiasMeter biasType="Premature Closure" count={learningProfile.prematureClosureCount} total={learningProfile.totalCasesAttempted} />
                      <BiasMeter biasType="Availability" count={learningProfile.biasEvents.filter(e => e.biasType === 'availability').length} total={learningProfile.totalCasesAttempted} />
                      <BiasMeter biasType="Confirmation" count={learningProfile.biasEvents.filter(e => e.biasType === 'confirmation').length} total={learningProfile.totalCasesAttempted} />
                    </div>

                    {recentBiasEvents.length > 0 && (
                      <div className="pt-2 border-t border-amber-500/10 space-y-2">
                        <span className="text-[9px] font-mono text-amber-600 uppercase font-bold block">Recent bias events</span>
                        {recentBiasEvents.map((event, i) => (
                          <div key={i} className="flex items-start space-x-2 text-[10px]">
                            <AlertTriangle className="h-3 w-3 text-amber-500 shrink-0 mt-0.5" />
                            <div>
                              <span className="font-bold text-amber-600 capitalize">{event.biasType.replace(/_/g, ' ')}</span>
                              <span className="text-slate-400 ml-1">— {event.description || 'Detected in case submission'}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </CardContent>
                </Card>
              </>
            ) : (
              <Card className="border-slate-200 dark:border-slate-800 bg-gradient-to-br from-indigo-500/5 to-purple-500/5">
                <CardContent className="p-10 text-center space-y-4">
                  <Brain className="h-12 w-12 text-indigo-400 mx-auto animate-pulse-subtle" />
                  <div>
                    <h3 className="font-bold text-slate-700 dark:text-slate-200">Your Adaptive Learning Profile is Being Built</h3>
                    <p className="text-xs text-slate-450 mt-2 max-w-sm mx-auto leading-relaxed">
                      Complete clinical cases in Student Ward or Endless Shift to populate your personalised competency map, cognitive bias detections, and weekly study recommendations.
                    </p>
                  </div>
                  <Link href="/student-ward">
                    <Button variant="primary" size="sm" className="text-xs" onClick={playBeep}>
                      <Play className="h-3.5 w-3.5 mr-1.5" />
                      Start a Ward Case
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}

      {/* ── TAB: Personalised Study Hub ── */}
      {activeTab === 'study_hub' && (
        <div className="space-y-6 mb-6">
          {learningProfile ? (
            <>
              {/* Top row: exam stage + readiness */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {/* Exam stage selector */}
                <Card className="border-slate-200 dark:border-hospital-dark-border">
                  <CardHeader className="pb-2">
                    <CardTitle className="text-xs flex items-center"><GraduationCap className="h-4 w-4 mr-1.5 text-sky-500" />Exam Stage</CardTitle>
                  </CardHeader>
                  <CardContent className="pt-2">
                    <select
                      value={learningProfile.examStage}
                      onChange={(e) => {
                        playBeep();
                        learningProfileService.setExamStage(user.id, e.target.value as ExamStage);
                        setLearningProfile(learningProfileService.loadProfile(user.id));
                      }}
                      className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                    >
                      {(Object.entries(examStageLabels) as [ExamStage, string][]).map(([k, v]) => (
                        <option key={k} value={k}>{v}</option>
                      ))}
                    </select>
                  </CardContent>
                </Card>

                {/* Confidence calibration */}
                {calibStats && (
                  <Card className="border-slate-200 dark:border-hospital-dark-border md:col-span-2">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-xs flex items-center"><Target className="h-4 w-4 mr-1.5 text-purple-500" />Confidence Calibration</CardTitle>
                    </CardHeader>
                    <CardContent className="pt-2">
                      <div className="grid grid-cols-3 gap-3 text-center">
                        <div className="p-2 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
                          <p className="text-lg font-black text-emerald-500 font-mono">{calibStats.calibratedRate}%</p>
                          <span className="text-[9px] text-emerald-600 block font-bold">Well-Calibrated</span>
                        </div>
                        <div className="p-2 bg-amber-500/10 rounded-lg border border-amber-500/20">
                          <p className="text-lg font-black text-amber-500 font-mono">{calibStats.overconfidentRate}%</p>
                          <span className="text-[9px] text-amber-600 block font-bold">Over-Confident</span>
                        </div>
                        <div className="p-2 bg-sky-500/10 rounded-lg border border-sky-500/20">
                          <p className="text-lg font-black text-sky-500 font-mono">{calibStats.underconfidentRate}%</p>
                          <span className="text-[9px] text-sky-600 block font-bold">Under-Confident</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Weekly study plan */}
              {learningProfile.weeklyStudyPlan.length > 0 && (
                <Card className="border-slate-200 dark:border-hospital-dark-border">
                  <CardHeader className="pb-3 border-b border-slate-100 dark:border-hospital-dark-border">
                    <CardTitle className="text-sm flex items-center">
                      <Clock className="h-4.5 w-4.5 mr-1.5 text-indigo-500" />
                      Personalised Weekly Study Plan — {examStageLabels[learningProfile.examStage]}
                    </CardTitle>
                    <CardDescription>Auto-generated based on your weak concepts and exam stage syllabus.</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="space-y-3">
                      {learningProfile.weeklyStudyPlan.map((entry) => (
                        <div key={entry.week} className={`flex items-start space-x-3 p-3 rounded-xl border transition-all ${entry.completed ? 'border-emerald-500/20 bg-emerald-500/5 opacity-60' : 'border-slate-200/60 dark:border-slate-800/60'}`}>
                          <div className={`mt-0.5 h-5 w-5 rounded-full border-2 flex items-center justify-center shrink-0 cursor-pointer transition-all ${entry.completed ? 'border-emerald-500 bg-emerald-500 text-white' : 'border-slate-300 dark:border-slate-700'}`}
                            onClick={() => {
                              playBeep();
                              const updated = { ...learningProfile };
                              updated.weeklyStudyPlan = updated.weeklyStudyPlan.map((e, i) =>
                                i === entry.week - 1 ? { ...e, completed: !e.completed } : e
                              );
                              learningProfileService.saveProfile(updated);
                              setLearningProfile({ ...updated });
                            }}>
                            {entry.completed && <CheckCircle2 className="h-3 w-3" />}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-slate-700 dark:text-slate-200">{entry.topic}</span>
                              <span className="text-[9px] font-mono text-slate-400 ml-2 shrink-0">{entry.estimatedHours}h est.</span>
                            </div>
                            <div className="flex flex-wrap gap-1 mt-1">
                              {entry.resources.map((r, ri) => (
                                <span key={ri} className="text-[8px] bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded font-mono text-slate-500">{r}</span>
                              ))}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Remediation pathways */}
              {Object.values(learningProfile.remediationPathways).length > 0 && (
                <Card className="border-slate-200 dark:border-hospital-dark-border">
                  <CardHeader className="pb-3 border-b border-slate-100 dark:border-hospital-dark-border">
                    <CardTitle className="text-sm flex items-center">
                      <Lightbulb className="h-4.5 w-4.5 mr-1.5 text-amber-500" />
                      Remediation Pathways
                    </CardTitle>
                    <CardDescription>Targeted Teaching → Focused Cases → Reassessment → Mastered</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {Object.values(learningProfile.remediationPathways).map((pathway) => {
                        const statusColors: Record<string, string> = {
                          not_started: 'text-slate-400 bg-slate-100 dark:bg-slate-800',
                          teaching: 'text-amber-600 bg-amber-100 dark:bg-amber-950/30',
                          focused_cases: 'text-sky-600 bg-sky-100 dark:bg-sky-950/30',
                          reassessment: 'text-purple-600 bg-purple-100 dark:bg-purple-950/30',
                          mastered: 'text-emerald-600 bg-emerald-100 dark:bg-emerald-950/30',
                        };
                        const masteryConcept = learningProfile.conceptMasteries[pathway.conceptId];
                        const progressPct = pathway.status === 'mastered' ? 100
                          : pathway.status === 'focused_cases'
                            ? Math.round((pathway.focusedCasesCompleted / pathway.focusedCasesRequired) * 75)
                            : pathway.status === 'teaching' ? 25
                            : 0;

                        return (
                          <div key={pathway.conceptId} className="p-3 rounded-xl border border-slate-200/60 dark:border-slate-800/60 space-y-2">
                            <div className="flex items-center justify-between">
                              <span className="font-semibold text-xs text-slate-700 dark:text-slate-200">{masteryConcept?.label || pathway.conceptId}</span>
                              <span className={`text-[8px] font-bold font-mono px-2 py-0.5 rounded capitalize ${statusColors[pathway.status]}`}>
                                {pathway.status.replace(/_/g, ' ')}
                              </span>
                            </div>
                            <MasteryBar value={progressPct} color={pathway.status === 'mastered' ? 'bg-emerald-500' : 'bg-indigo-500'} />
                            <div className="text-[9px] font-mono text-slate-400">
                              {pathway.status === 'focused_cases' && `${pathway.focusedCasesCompleted}/${pathway.focusedCasesRequired} focused cases completed`}
                              {pathway.status === 'teaching' && 'Review teaching materials to advance'}
                              {pathway.status === 'reassessment' && 'Reassessment case required to achieve mastery'}
                              {pathway.status === 'mastered' && 'Concept mastered ✓'}
                              {pathway.status === 'not_started' && 'Not yet started'}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </CardContent>
                </Card>
              )}

              {/* Case History with Consultant Critiques */}
              {caseHistory.length > 0 && (
                <Card className="border-slate-200 dark:border-hospital-dark-border">
                  <CardHeader className="pb-3 border-b border-slate-100 dark:border-hospital-dark-border">
                    <CardTitle className="text-sm flex items-center">
                      <FileText className="h-4.5 w-4.5 mr-1.5 text-slate-500" />
                      Recent Case History & Consultant Reviews
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4 max-h-96 overflow-y-auto space-y-4 pr-1">
                    {[...caseHistory].reverse().slice(0, 8).map((entry, idx) => (
                      <div key={idx} className={`p-3.5 rounded-xl border text-xs space-y-2 ${entry.isCorrect ? 'border-emerald-500/20 bg-emerald-500/[0.02]' : 'border-red-500/20 bg-red-500/[0.02]'}`}>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            {entry.isCorrect
                              ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-500" />
                              : <XCircle className="h-3.5 w-3.5 text-red-500" />
                            }
                            <span className="font-bold text-slate-700 dark:text-slate-200">{entry.diseaseName}</span>
                          </div>
                          <div className="flex items-center space-x-2">
                            {entry.biasDetected !== 'none' && (
                              <span className="text-[8px] bg-amber-500/10 text-amber-600 border border-amber-500/20 px-1.5 py-0.5 rounded font-bold capitalize">
                                {entry.biasDetected.replace(/_/g, ' ')} bias
                              </span>
                            )}
                            <span className="font-mono text-[9px] text-slate-400">{entry.score}% · {entry.difficulty}</span>
                          </div>
                        </div>
                        {entry.consultantCritique && (
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed border-l-2 border-slate-300 dark:border-slate-700 pl-2">
                            {entry.consultantCritique.split('.')[0]}.
                          </p>
                        )}
                        {entry.redFlagsMissed.length > 0 && (
                          <div className="flex flex-wrap gap-1">
                            {entry.redFlagsMissed.map((flag, fi) => (
                              <span key={fi} className="text-[8px] bg-red-500/10 text-red-500 border border-red-500/20 px-1.5 py-0.5 rounded">⚠ {flag}</span>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </CardContent>
                </Card>
              )}

              {learningProfile.totalCasesAttempted === 0 && (
                <Card className="border-slate-200 dark:border-slate-800">
                  <CardContent className="p-10 text-center">
                    <Brain className="h-12 w-12 text-indigo-400 mx-auto mb-4" />
                    <h3 className="font-bold text-slate-700 dark:text-slate-200">Study Hub will populate after your first case</h3>
                    <p className="text-xs text-slate-450 mt-2">Go to Student Ward and complete a case to activate your personalised tutor dashboard.</p>
                  </CardContent>
                </Card>
              )}
            </>
          ) : (
            <div className="text-center py-12 text-slate-400">Loading adaptive learning profile…</div>
          )}
        </div>
      )}

      {/* ── TAB: Competencies ── */}
      {activeTab === 'competencies' && (
        <div className="space-y-6 mb-6">
          <Card className="border-slate-200 dark:border-hospital-dark-border">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-hospital-dark-border">
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="text-base flex items-center">
                    <Shield className="h-5 w-5 mr-1.5 text-sky-500" />
                    Clinical Competency Matrix
                  </CardTitle>
                  <CardDescription>Licensing progression metrics evaluated by clinical specialty logs.</CardDescription>
                </div>
                <span className="text-[10px] font-bold font-mono text-slate-400 uppercase tracking-wide">10 SPECIALTIES</span>
              </div>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {competencyConfig.map((comp) => {
                  const competencyProgress = (user.competencies as any)?.[comp.key] || { level: 1, xp: 0, casesCompleted: 0 };
                  const nextCompXp = competencyProgress.level * competencyProgress.level * 100;
                  const prevCompXp = (competencyProgress.level - 1) * (competencyProgress.level - 1) * 100;
                  const earnedXp = competencyProgress.xp - prevCompXp;
                  const neededXp = nextCompXp - prevCompXp;
                  const compPercent = Math.min(100, Math.max(0, (earnedXp / neededXp) * 100));
                  return (
                    <Card key={comp.key} className={`border border-slate-100 dark:border-slate-900 bg-gradient-to-b ${comp.color}`}>
                      <CardContent className="p-3.5 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-2">
                            <div className="p-1.5 bg-slate-100/50 dark:bg-slate-900/50 rounded-lg text-current shrink-0">{comp.icon}</div>
                            <div className="min-w-0">
                              <h4 className="font-bold text-xs leading-none text-slate-850 dark:text-slate-200 truncate">{comp.label}</h4>
                              <span className="text-[8px] text-slate-400 dark:text-slate-450 block truncate mt-0.5">{comp.desc}</span>
                            </div>
                          </div>
                          <span className="text-[9px] bg-slate-150 dark:bg-slate-900/60 px-1.5 py-0.5 rounded font-mono text-current font-bold">Lvl {competencyProgress.level}</span>
                        </div>
                        <div className="space-y-1">
                          <div className="w-full h-1.5 bg-slate-100/80 dark:bg-slate-900/80 rounded-full overflow-hidden border border-slate-200/10 flex">
                            <div className="bg-current h-full rounded-full transition-all duration-500" style={{ width: `${compPercent}%` }} />
                          </div>
                          <div className="flex justify-between items-center text-[8.5px] font-mono text-slate-400">
                            <span>{competencyProgress.casesCompleted} cases</span>
                            <span>{competencyProgress.xp.toLocaleString()} XP</span>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* ── TAB: Achievements ── */}
      {activeTab === 'achievements' && (
        <div className="space-y-6 mb-6">
          <Card className="border-slate-200 dark:border-hospital-dark-border">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-hospital-dark-border">
              <div className="flex items-center space-x-2 text-slate-850 dark:text-slate-200">
                <Award className="h-5 w-5 text-sky-500" />
                <CardTitle className="text-base">Operational Achievements Board</CardTitle>
              </div>
              <CardDescription>Review and track your unlocked career progression milestone credentials.</CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
                {allAchievements.map((achievement) => {
                  const unlocked = user.achievements.includes(achievement.id);
                  return (
                    <div key={achievement.id} className={`border rounded-xl p-3.5 space-y-2.5 transition-all duration-350 ${unlocked ? 'border-sky-500/20 bg-sky-500/5 dark:bg-sky-950/10 shadow-[0_0_10px_rgba(14,165,233,0.05)]' : 'border-slate-100 dark:border-slate-900 opacity-50 bg-slate-50/20 dark:bg-slate-950/10'}`}>
                      <div className="flex justify-between items-center">
                        <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded ${unlocked ? 'bg-sky-500/10 text-sky-500' : 'bg-slate-100 dark:bg-slate-800 text-slate-400'}`}>
                          {achievement.category}
                        </span>
                        {unlocked ? <CheckCircle className="h-4.5 w-4.5 text-emerald-500" /> : <Lock className="h-4.5 w-4.5 text-slate-400" />}
                      </div>
                      <div>
                        <h4 className="font-bold text-xs text-slate-800 dark:text-slate-200 leading-snug">{achievement.title}</h4>
                        <p className="text-[10px] text-slate-450 dark:text-slate-400 mt-1 leading-normal">{achievement.description}</p>
                      </div>
                      <span className="text-[9px] font-mono font-bold text-sky-400 block pt-1 border-t border-slate-100/50 dark:border-slate-900/50">
                        AWARD: +{achievement.points}
                      </span>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Developer Command Console (always visible at bottom) */}
      <Card className="border-red-500/20 dark:border-red-950/40 bg-red-500/[0.01] dark:bg-red-950/[0.02]">
        <CardHeader className="pb-3 border-b border-red-500/10 dark:border-red-950/30">
          <div className="flex items-center space-x-2 text-red-500 dark:text-red-400">
            <Terminal className="h-5 w-5" />
            <CardTitle className="text-sm font-mono uppercase tracking-wider">Developer Mainframe Control Console</CardTitle>
          </div>
          <CardDescription className="text-xs">Command center utility to override levels, promote ranks, or inject telemetry simulations.</CardDescription>
        </CardHeader>
        <CardContent className="pt-4 space-y-4 font-mono text-xs">
          <div className="flex flex-wrap gap-2.5">
            {[
              { action: 'inject_xp', label: 'Inject +5,000 XP' },
              { action: 'promote', label: 'Force Rank Promotion' },
              { action: 'unlock_achievements', label: 'Unlock All Achievements' },
              { action: 'sim_success', label: 'Simulate Patient Recovery (98% A+)' },
            ].map(({ action, label }) => (
              <Button key={action} variant="outline" onClick={() => handleDevAction(action)} className="text-red-500 border-red-500/20 hover:bg-red-500/10 hover:text-red-600 dark:hover:bg-red-950/35">
                {label}
              </Button>
            ))}
            <Button variant="outline" onClick={() => handleDevAction('reset_stats')} className="text-red-500 border-red-500/20 hover:bg-red-500/10 hover:text-red-600 dark:hover:bg-red-950/35">
              <Trash2 className="h-3.5 w-3.5 mr-1" />
              Wipe Profile Data
            </Button>
          </div>
        </CardContent>
      </Card>

    </PageContainer>
  );
}
