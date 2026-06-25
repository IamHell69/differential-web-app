'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useGlobalState } from '@/context/GlobalStateContext';
import { 
  Settings, 
  ArrowLeft, 
  Save, 
  Link as LinkIcon, 
  Key, 
  Database, 
  Volume2, 
  VolumeX,
  Sparkles,
  Sliders,
  Laptop,
  Bell,
  Eye,
  SlidersHorizontal,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { useSound } from '@/hooks/useSound';
import { PageContainer } from '@/components/ui/PageContainer';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { FormInput } from '@/components/ui/FormInput';
import { Notification } from '@/components/ui/Notification';
import { isSupabaseConfigured } from '@/lib/supabase';
import { CASES, DISEASES } from '@/lib/clinicalData';
import { PROGRESSION_RULES } from '@/lib/progression';
import { validateAllProgressionRules, simulateCase, HeadlessSimulationResult } from '@/lib/devUtils';
import { DISEASE_EFFECTS } from '@/lib/diseaseEffects';
import { CaseSeverity } from '@/types/simulation';

export default function SettingsPage() {
  const { user, refreshUser, linkAccount } = useAuth();
  const { muted, toggleMute, playBeep, playAchievement } = useSound();
  
  const [displayName, setDisplayName] = useState(user?.displayName || '');
  
  // Progression rules validation on page load
  const [progressionIssues, setProgressionIssues] = useState<string[]>([]);
  useEffect(() => {
    const results = validateAllProgressionRules();
    const allIssues: string[] = [];
    results.forEach((res, diseaseId) => {
      res.errors.forEach(err => allIssues.push(`[ERROR] ${diseaseId.toUpperCase()}: ${err}`));
      res.warnings.forEach(warn => allIssues.push(`[WARN] ${diseaseId.toUpperCase()}: ${warn}`));
    });
    setProgressionIssues(allIssues);
  }, []);

  // Sandbox states
  const [sandboxDisease, setSandboxDisease] = useState('mi');
  const [sandboxSeverity, setSandboxSeverity] = useState<CaseSeverity>('moderate');
  const [sandboxInterventionMin, setSandboxInterventionMin] = useState(10);
  const [sandboxDurationMin, setSandboxDurationMin] = useState(45);
  const [sandboxMonitoring, setSandboxMonitoring] = useState(true);
  const [sandboxReferral, setSandboxReferral] = useState<string | null>(null);
  const [sandboxMeds, setSandboxMeds] = useState<string[]>([]);
  const [sandboxProcs, setSandboxProcs] = useState<string[]>([]);
  const [sandboxResult, setSandboxResult] = useState<HeadlessSimulationResult | null>(null);

  const runSandboxSimulation = () => {
    playBeep();
    try {
      const result = simulateCase({
        diseaseId: sandboxDisease,
        caseSeverity: sandboxSeverity,
        activeMedicationIds: sandboxMeds,
        activeProcedureIds: sandboxProcs,
        referralSpecialty: sandboxReferral,
        interventionStartSeconds: sandboxInterventionMin * 60,
        totalDurationSeconds: sandboxDurationMin * 60,
        monitoringActive: sandboxMonitoring,
      });
      setSandboxResult(result);
    } catch (e: any) {
      alert(`Simulation Error: ${e.message}`);
    }
  };
  const [geminiKey, setGeminiKey] = useState('');
  const [feedback, setFeedback] = useState({ type: 'info' as 'success' | 'info' | 'error', message: '' });
  const [isSaving, setIsSaving] = useState(false);

  // Interface configurations (stored locally)
  const { theme, setTheme } = useGlobalState();
  const [glassEnabled, setGlassEnabled] = useState(true);
  const [accessibilityScale, setAccessibilityScale] = useState('normal');

  const [reasoningAnalytics, setReasoningAnalytics] = useState<{
    addedCount: number;
    removedCount: number;
    rankChanges: number;
    confidenceChanges: number;
    evidenceLinksCount: number;
    workingDiagnosisChanges: number;
    timeline: { timestamp: string; event: string }[];
  } | null>(null);

  const [managementAnalytics, setManagementAnalytics] = useState<{
    timeline: { timestamp: string; event: string }[];
    prescriptionsCount: number;
    proceduresCount: number;
    referralsCount: number;
    diagnosisSubmissionsCount: number;
  } | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('differential_reasoning_analytics');
      if (saved) {
        try {
          setReasoningAnalytics(JSON.parse(saved));
        } catch (e) {
          console.error(e);
        }
      }
      const savedMgmt = localStorage.getItem('differential_management_analytics');
      if (savedMgmt) {
        try {
          setManagementAnalytics(JSON.parse(savedMgmt));
        } catch (e) {
          console.error(e);
        }
      }
    }
  }, []);

  const handleClearTelemetry = () => {
    playBeep();
    const cleared = {
      addedCount: 0,
      removedCount: 0,
      rankChanges: 0,
      confidenceChanges: 0,
      evidenceLinksCount: 0,
      workingDiagnosisChanges: 0,
      timeline: []
    };
    localStorage.setItem('differential_reasoning_analytics', JSON.stringify(cleared));
    setReasoningAnalytics(cleared);

    const clearedMgmt = {
      timeline: [],
      prescriptionsCount: 0,
      proceduresCount: 0,
      referralsCount: 0,
      diagnosisSubmissionsCount: 0
    };
    localStorage.setItem('differential_management_analytics', JSON.stringify(clearedMgmt));
    setManagementAnalytics(clearedMgmt);
  };

  // Developer diagnostics checking logic
  const [diagnosticsResult, setDiagnosticsResult] = useState<{
    passed: boolean;
    issues: string[];
    validatedCount: number;
  } | null>(null);

  const runDiagnostics = () => {
    playBeep();
    const issues: string[] = [];
    let validatedCount = 0;

    CASES.forEach((c) => {
      validatedCount++;
      if (!c.historyDetails) {
        issues.push(`Case "${c.title}" (${c.id}): Missing historyDetails structure.`);
      }
      if (!c.examination) {
        issues.push(`Case "${c.title}" (${c.id}): Missing examination structure.`);
      } else {
        const exam = c.examination;
        const requiredCategories = ['general', 'cardiovascular', 'respiratory', 'gastrointestinal', 'neurological'];
        
        requiredCategories.forEach((cat) => {
          const catData = exam[cat as keyof typeof exam] as any;
          if (!catData) {
            issues.push(`Case "${c.title}" (${c.id}): Category "${cat}" is missing in examination.`);
            return;
          }
          
          let subSections: string[] = [];
          if (cat === 'general') subSections = ['appearance', 'skin', 'extremities', 'hydration'];
          if (cat === 'cardiovascular') subSections = ['inspection', 'palpation', 'auscultation', 'perfusion'];
          if (cat === 'respiratory') subSections = ['inspection', 'palpation', 'percussion', 'auscultation'];
          if (cat === 'gastrointestinal') subSections = ['inspection', 'palpation', 'percussion', 'auscultation'];
          if (cat === 'neurological') subSections = ['mentalStatus', 'cranialNerves', 'motor', 'sensory', 'coordination'];

          subSections.forEach((sec) => {
            const secData = catData[sec];
            if (!secData) {
              issues.push(`Case "${c.title}" (${c.id}): Subsection "${cat}.${sec}" is missing.`);
            } else {
              if (typeof secData.finding !== 'string') {
                issues.push(`Case "${c.title}" (${c.id}): "${cat}.${sec}.finding" must be a string.`);
              }
              if (typeof secData.abnormal !== 'boolean') {
                issues.push(`Case "${c.title}" (${c.id}): "${cat}.${sec}.abnormal" must be a boolean.`);
              }
              if (typeof secData.duration !== 'number') {
                issues.push(`Case "${c.title}" (${c.id}): "${cat}.${sec}.duration" must be a number.`);
              }
            }
          });
        });
      }

      // 3. Investigations schema verification
      if (!c.investigations || typeof c.investigations !== 'object') {
        issues.push(`Case "${c.title}" (${c.id}): Missing investigations library.`);
      } else {
        const invs = c.investigations;
        Object.keys(invs).forEach((key) => {
          const res = invs[key];
          if (!res) {
            issues.push(`Case "${c.title}" (${c.id}): Investigation "${key}" has a null/undefined result.`);
            return;
          }
          if (typeof res.abnormal !== 'boolean') {
            issues.push(`Case "${c.title}" (${c.id}): Investigation "${key}" is missing "abnormal" boolean flag.`);
          }
          if (key === 'ecg') {
            if (!res.ecgWaveformType) {
              issues.push(`Case "${c.title}" (${c.id}): ECG is missing "ecgWaveformType" field.`);
            }
            if (!res.ecgInterpretation) {
              issues.push(`Case "${c.title}" (${c.id}): ECG is missing "ecgInterpretation" field.`);
            }
          }
          if (res.report !== undefined && typeof res.report !== 'string') {
            issues.push(`Case "${c.title}" (${c.id}): Investigation "${key}" has a non-string "report" field.`);
          }
          if (key === 'urinalysis' && !res.urineFindings) {
            issues.push(`Case "${c.title}" (${c.id}): Urinalysis is missing "urineFindings" structure.`);
          }
        });
      }

      // 4. Treatments schema verification
      if (!c.treatments || typeof c.treatments !== 'object') {
        issues.push(`Case "${c.title}" (${c.id}): Missing treatments library.`);
      } else {
        const treatments = c.treatments;
        Object.keys(treatments).forEach((key) => {
          const res = treatments[key];
          if (!res) {
            issues.push(`Case "${c.title}" (${c.id}): Treatment "${key}" has a null/undefined result.`);
            return;
          }
          if (typeof res.correct !== 'boolean') {
            issues.push(`Case "${c.title}" (${c.id}): Treatment "${key}" is missing "correct" boolean flag.`);
          }
          if (typeof res.outcomeEffect !== 'number') {
            issues.push(`Case "${c.title}" (${c.id}): Treatment "${key}" is missing "outcomeEffect" number weight.`);
          }
          if (res.consequence !== undefined && typeof res.consequence !== 'string') {
            issues.push(`Case "${c.title}" (${c.id}): Treatment "${key}" has a non-string "consequence" field.`);
          }
        });
      }

      // 5. Procedures schema verification
      if (!c.procedures || typeof c.procedures !== 'object') {
        issues.push(`Case "${c.title}" (${c.id}): Missing procedures library.`);
      } else {
        const procedures = c.procedures;
        Object.keys(procedures).forEach((key) => {
          const res = procedures[key];
          if (!res) {
            issues.push(`Case "${c.title}" (${c.id}): Procedure "${key}" has a null/undefined result.`);
            return;
          }
          if (typeof res.correct !== 'boolean') {
            issues.push(`Case "${c.title}" (${c.id}): Procedure "${key}" is missing "correct" boolean flag.`);
          }
          if (typeof res.outcomeEffect !== 'number') {
            issues.push(`Case "${c.title}" (${c.id}): Procedure "${key}" is missing "outcomeEffect" number weight.`);
          }
          if (res.consequence !== undefined && typeof res.consequence !== 'string') {
            issues.push(`Case "${c.title}" (${c.id}): Procedure "${key}" has a non-string "consequence" field.`);
          }
        });
      }

      // 6. Referral & Diagnosis validations
      if (typeof c.surgicalReferralNeeded !== 'boolean') {
        issues.push(`Case "${c.title}" (${c.id}): "surgicalReferralNeeded" must be a boolean.`);
      } else if (c.surgicalReferralNeeded) {
        if (!c.correctSurgicalSpecialty) {
          issues.push(`Case "${c.title}" (${c.id}): "correctSurgicalSpecialty" is required when surgicalReferralNeeded is true.`);
        } else if (!['cardiology', 'general-surgery', 'neurosurgery', 'cardiothoracic'].includes(c.correctSurgicalSpecialty)) {
          issues.push(`Case "${c.title}" (${c.id}): "correctSurgicalSpecialty" has invalid value "${c.correctSurgicalSpecialty}".`);
        }
      }
      if (!c.correctDiagnosisId) {
        issues.push(`Case "${c.title}" (${c.id}): Missing "correctDiagnosisId".`);
      } else if (!DISEASES.some(d => d.id === c.correctDiagnosisId)) {
        issues.push(`Case "${c.title}" (${c.id}): "correctDiagnosisId" "${c.correctDiagnosisId}" does not exist in DISEASES database.`);
      }

      // 7. Phase 8 Progression Rules validation
      const rule = PROGRESSION_RULES.find(r => r.diseaseId === c.diseaseId);
      if (!rule) {
        if (['mi', 'pneumonia', 'asthma', 'appendicitis', 'stroke'].includes(c.diseaseId)) {
          issues.push(`Case "${c.title}" (${c.id}): Seeded progression rule missing in PROGRESSION_RULES for disease "${c.diseaseId}".`);
        }
      } else {
        if (!rule.stages || rule.stages.length === 0) {
          issues.push(`Case "${c.title}" (${c.id}): Progression rule is missing stages list.`);
        } else {
          rule.stages.forEach((stage, idx) => {
            if (!stage.state) {
              issues.push(`Case "${c.title}" (${c.id}): Stage index ${idx} is missing patient state.`);
            }
            if (typeof stage.triggerMinutes !== 'number') {
              issues.push(`Case "${c.title}" (${c.id}): Stage index ${idx} triggerMinutes must be a number.`);
            }
            if (!stage.vitalsDelta) {
              issues.push(`Case "${c.title}" (${c.id}): Stage index ${idx} is missing vitalsDelta.`);
            }
          });
        }
        if (!rule.criticalInterventions) {
          issues.push(`Case "${c.title}" (${c.id}): Progression rule is missing criticalInterventions.`);
        }
      }
    });

    setDiagnosticsResult({
      passed: issues.length === 0,
      issues,
      validatedCount
    });
  };

  useEffect(() => {
    if (user) {
      setDisplayName(user.displayName);
    }
  }, [user]);

  if (!user) return null;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!displayName.trim()) {
      setFeedback({ type: 'error', message: 'Display name cannot be empty.' });
      return;
    }

    setIsSaving(true);
    setFeedback({ type: 'info', message: '' });

    try {
      const { authService } = await import('@/services/auth');
      const updatedProfile = {
        ...user,
        displayName: displayName.trim(),
      };
      
      const res = await authService.updateProfile(updatedProfile);
      if (res.success) {
        await refreshUser();
        playAchievement();
        setFeedback({ type: 'success', message: 'Clinical profile registry updated successfully.' });
      } else {
        setFeedback({ type: 'error', message: res.error || 'Failed to update profile.' });
      }
    } catch (err: any) {
      setFeedback({ type: 'error', message: err.message || 'An unexpected error occurred.' });
    } finally {
      setIsSaving(false);
    }
  };

  const handleLinkGoogle = async () => {
    setFeedback({ type: 'info', message: 'Connecting to Google Authentication Registry...' });
    const success = await linkAccount();
    if (success) {
      setFeedback({ type: 'success', message: 'Successfully converted account to Google Profile.' });
      await refreshUser();
    } else {
      setFeedback({ type: 'error', message: 'Failed to convert guest profile.' });
    }
  };

  const handleSaveGeminiKey = (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback({ type: 'info', message: '' });
    
    localStorage.setItem('differential_gemini_api_key', geminiKey);
    playAchievement();
    setFeedback({ type: 'success', message: 'Gemini API Key configuration saved locally for Phase 1.' });
    setGeminiKey('');
  };

  return (
    <PageContainer>
      <SectionHeader
        title="Simulator Control Panel"
        description="Verify credentials, toggle audio volumes, adjust layouts, and configure AI prompt variables."
        action={
          <Link href="/dashboard">
            <Button variant="secondary" size="sm" onClick={playBeep}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Return to Hub
            </Button>
          </Link>
        }
      />

      {feedback.message && (
        <div className="mb-6">
          <Notification
            type={feedback.type}
            message={feedback.message}
            onClose={() => setFeedback({ ...feedback, message: '' })}
          />
        </div>
      )}

      {progressionIssues.length > 0 && (
        <div className="mb-6 p-4 rounded-xl border border-amber-300 bg-amber-50/20 text-amber-700 dark:border-amber-900/35 dark:bg-amber-950/10 dark:text-amber-400 space-y-2 animate-slide-in">
          <div className="flex items-center space-x-2 font-bold text-xs">
            <AlertCircle className="h-4 w-4 text-amber-500 animate-bounce shrink-0" />
            <span>Developer Alert: Disease Progression Rule Warnings/Errors Detected</span>
          </div>
          <div className="max-h-[120px] overflow-y-auto space-y-1 font-mono text-[10px] leading-relaxed">
            {progressionIssues.map((issue, idx) => (
              <div key={idx} className="border-b border-amber-500/10 last:border-0 pb-0.5">• {issue}</div>
            ))}
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Navigation Sidebar Selector (Desktop Left Column) */}
        <div className="lg:col-span-1">
          <Card className="border-slate-200 dark:border-hospital-dark-border p-2 space-y-1">
            <Button variant="ghost" size="sm" className="w-full justify-start text-xs font-bold text-medical-blue-500 bg-medical-blue-50/50 dark:bg-medical-blue-900/10">
              <Database className="h-4 w-4 mr-2" />
              Clinical Account
            </Button>
            <Button variant="ghost" size="sm" className="w-full justify-start text-xs font-bold text-slate-600 dark:text-slate-400">
              <Laptop className="h-4 w-4 mr-2" />
              Appearance & Styles
            </Button>
            <Button variant="ghost" size="sm" className="w-full justify-start text-xs font-bold text-slate-600 dark:text-slate-400">
              <Volume2 className="h-4 w-4 mr-2" />
              Sound System
            </Button>
            <Button variant="ghost" size="sm" className="w-full justify-start text-xs font-bold text-slate-600 dark:text-slate-400">
              <Bell className="h-4 w-4 mr-2" />
              Notifications
            </Button>
            <Button variant="ghost" size="sm" className="w-full justify-start text-xs font-bold text-slate-600 dark:text-slate-400">
              <Eye className="h-4 w-4 mr-2" />
              Accessibility
            </Button>
            <Button variant="ghost" size="sm" className="w-full justify-start text-xs font-bold text-slate-600 dark:text-slate-400">
              <Sparkles className="h-4 w-4 mr-2" />
              Gemini AI Engine
            </Button>
          </Card>
        </div>

        {/* Configurations Forms (Center Columns) */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Clinical Profile Settings */}
          <Card className="border-slate-200 dark:border-hospital-dark-border">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-hospital-dark-border">
              <CardTitle className="text-base">Clinical Profile Settings</CardTitle>
              <CardDescription>Update your credentials shown on patient files and audit sheets.</CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <form onSubmit={handleSaveProfile} className="space-y-4">
                <FormInput
                  label="Display Name"
                  placeholder="Dr. Emily Harrison"
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  maxLength={30}
                  disabled={isSaving}
                />
                <Button type="submit" loading={isSaving} className="font-semibold text-xs">
                  <Save className="h-4 w-4 mr-2" />
                  Save Registry Profile
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Appearance Config */}
          <Card className="border-slate-200 dark:border-hospital-dark-border">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-hospital-dark-border">
              <CardTitle className="text-base">Appearance & Layout</CardTitle>
              <CardDescription>Adjust the visual parameters of the digital hospital.</CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4 text-xs font-medium">
              <div className="flex items-center justify-between">
                <span className="text-slate-600 dark:text-slate-400">System Theme mode:</span>
                <select 
                  value={theme} 
                  onChange={(e) => { playBeep(); setTheme(e.target.value as any); }}
                  className="rounded-lg border border-slate-200 bg-white p-1.5 focus:outline-none dark:border-hospital-dark-border dark:bg-hospital-dark-card dark:text-slate-200"
                >
                  <option value="light">Light Hospital Theme</option>
                  <option value="dark">Subtle Dark Theme</option>
                  <option value="system">Follow System Defaults</option>
                </select>
              </div>

              <div className="flex items-center justify-between border-t border-slate-100 dark:border-hospital-dark-border/40 pt-3">
                <span className="text-slate-600 dark:text-slate-400">Glassmorphism Overlay Panel Blur:</span>
                <input 
                  type="checkbox" 
                  checked={glassEnabled}
                  onChange={() => { playBeep(); setGlassEnabled(!glassEnabled); }}
                  className="rounded text-medical-blue-500" 
                />
              </div>
            </CardContent>
          </Card>

          {/* Sound Muting System */}
          <Card className="border-slate-200 dark:border-hospital-dark-border">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-hospital-dark-border">
              <CardTitle className="text-base">Sound Effects System</CardTitle>
              <CardDescription>Toggle volume beeps, alarms, and achievement chimes.</CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4 text-xs font-medium">
              <div className="flex items-center justify-between">
                <div>
                  <span className="text-slate-600 dark:text-slate-400 block">Sound Effects Volume</span>
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 font-mono">Pulsing monitors, alarms</span>
                </div>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={toggleMute}
                  className="text-slate-700 border-slate-300 dark:border-hospital-dark-border dark:text-slate-200"
                >
                  {muted ? (
                    <>
                      <VolumeX className="h-4.5 w-4.5 mr-1.5 text-slate-450" />
                      Muted
                    </>
                  ) : (
                    <>
                      <Volume2 className="h-4.5 w-4.5 mr-1.5 text-medical-blue-500" />
                      Enabled
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Notification settings */}
          <Card className="border-slate-200 dark:border-hospital-dark-border">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-hospital-dark-border">
              <CardTitle className="text-base">Department Notifications</CardTitle>
              <CardDescription>Configure which alert tones trigger during active shifts.</CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-3.5 text-xs font-medium text-slate-550">
              <div className="flex items-center justify-between">
                <span>Code Blue Cardiac Alerts:</span>
                <input type="checkbox" defaultChecked className="rounded text-medical-blue-500" />
              </div>
              <div className="flex items-center justify-between border-t border-slate-100 dark:border-hospital-dark-border/40 pt-3">
                <span>Lab Test Result Completes:</span>
                <input type="checkbox" defaultChecked className="rounded text-medical-blue-500" />
              </div>
            </CardContent>
          </Card>

          {/* Accessibility Settings */}
          <Card className="border-slate-200 dark:border-hospital-dark-border">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-hospital-dark-border">
              <CardTitle className="text-base">Accessibility Configurations</CardTitle>
              <CardDescription>Optimizations for keyboard navigations and screen readers.</CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4 text-xs font-medium">
              <div className="flex items-center justify-between">
                <span className="text-slate-650 dark:text-slate-400">Layout Text Scaling:</span>
                <select 
                  value={accessibilityScale} 
                  onChange={(e) => { playBeep(); setAccessibilityScale(e.target.value); }}
                  className="rounded-lg border border-slate-200 bg-white p-1.5 focus:outline-none dark:border-hospital-dark-border dark:bg-hospital-dark-card dark:text-slate-200"
                >
                  <option value="small">Small text</option>
                  <option value="normal">Normal scaling</option>
                  <option value="large">Large scaling</option>
                </select>
              </div>
            </CardContent>
          </Card>

          {/* Gemini API Key */}
          <Card className="border-slate-200 dark:border-hospital-dark-border">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-hospital-dark-border">
              <div className="flex items-center space-x-2 text-slate-700 dark:text-slate-350">
                <Key className="h-5 w-5 text-medical-blue-500" />
                <CardTitle className="text-base">Gemini LLM Key Registry</CardTitle>
              </div>
              <CardDescription>
                Provide a Gemini API Key to enable structured patient conversations. Saved locally.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4">
              <form onSubmit={handleSaveGeminiKey} className="space-y-4">
                <FormInput
                  label="Gemini API Key"
                  placeholder="Enter API Key Credentials..."
                  type="password"
                  value={geminiKey}
                  onChange={(e) => setGeminiKey(e.target.value)}
                />
                <Button type="submit" variant="accent" className="font-semibold text-xs">
                  Save API Key
                </Button>
              </form>
            </CardContent>
          </Card>

          {/* Reasoning Telemetry & Audit Log */}
          <Card className="border-slate-200 dark:border-hospital-dark-border">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-hospital-dark-border">
              <div className="flex items-center space-x-2 text-slate-700 dark:text-slate-350">
                <Sliders className="h-5 w-5 text-emerald-500" />
                <CardTitle className="text-base">Clinical Reasoning Telemetry Console</CardTitle>
              </div>
              <CardDescription>
                Audit trail telemetry representing the cognitive workflow and clinical reasoning analytics of the active student.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              
              {/* Telemetry Stats Grid */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="p-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-lg">
                  <span className="text-[8px] font-mono text-slate-450 uppercase block">Added Diff</span>
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{reasoningAnalytics?.addedCount || 0}</span>
                </div>
                <div className="p-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-lg">
                  <span className="text-[8px] font-mono text-slate-450 uppercase block">Rank Shifts</span>
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{reasoningAnalytics?.rankChanges || 0}</span>
                </div>
                <div className="p-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-lg">
                  <span className="text-[8px] font-mono text-slate-450 uppercase block">Conf. Shifts</span>
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{reasoningAnalytics?.confidenceChanges || 0}</span>
                </div>
                <div className="p-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-lg">
                  <span className="text-[8px] font-mono text-slate-450 uppercase block">Linked Facts</span>
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{reasoningAnalytics?.evidenceLinksCount || 0}</span>
                </div>
                <div className="p-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-lg">
                  <span className="text-[8px] font-mono text-slate-450 uppercase block">WD Shifts</span>
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{reasoningAnalytics?.workingDiagnosisChanges || 0}</span>
                </div>
                <div className="p-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-lg">
                  <span className="text-[8px] font-mono text-slate-450 uppercase block">Removed Diff</span>
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{reasoningAnalytics?.removedCount || 0}</span>
                </div>
              </div>

              {/* Event Timeline */}
              <div className="space-y-1.5">
                <span className="text-[8.5px] font-bold font-mono text-slate-450 uppercase block">Cognitive Action Timeline Log</span>
                <div className="border border-slate-200 dark:border-slate-800 bg-slate-950 p-3 rounded-lg max-h-[220px] overflow-y-auto font-mono text-[9px] text-slate-350 space-y-3.5 scrollbar-thin">
                  {!reasoningAnalytics || !reasoningAnalytics.timeline || reasoningAnalytics.timeline.length === 0 ? (
                    <div className="text-center text-slate-500 italic py-4">
                      No events recorded. Perform diagnostic adjustments on the Differential Board tab to populate telemetry records.
                    </div>
                  ) : (
                    reasoningAnalytics.timeline.map((item, idx) => {
                      let icon = '•';
                      let color = 'text-slate-400 border-slate-700';
                      let bg = 'bg-slate-900';
                      
                      if (item.event.includes('Added differential')) {
                        icon = '+';
                        color = 'text-indigo-400 border-indigo-500/30';
                        bg = 'bg-indigo-950/20';
                      } else if (item.event.includes('Removed differential')) {
                        icon = '×';
                        color = 'text-slate-400 border-slate-600/30';
                        bg = 'bg-slate-900/60';
                      } else if (item.event.includes('Reordered rank') || item.event.includes('rank')) {
                        icon = '↕';
                        color = 'text-sky-400 border-sky-500/30';
                        bg = 'bg-sky-950/20';
                      } else if (item.event.includes('confidence') || item.event.includes('Confidence')) {
                        icon = '%';
                        color = 'text-amber-400 border-amber-500/30';
                        bg = 'bg-amber-950/20';
                      } else if (item.event.includes('Linked')) {
                        icon = '🔗';
                        color = 'text-emerald-400 border-emerald-500/30';
                        bg = 'bg-emerald-950/20';
                      } else if (item.event.includes('Unlinked')) {
                        icon = '🔓';
                        color = 'text-slate-400 border-slate-500/30';
                        bg = 'bg-slate-950';
                      } else if (item.event.includes('Selected working diagnosis')) {
                        icon = '♥';
                        color = 'text-red-400 border-red-500/30';
                        bg = 'bg-red-950/20';
                      }

                      return (
                        <div key={idx} className="relative pl-7 pb-2.5 last:pb-0 last:border-b-0">
                          {/* Timeline connector line */}
                          {idx < reasoningAnalytics.timeline.length - 1 && (
                            <div className="absolute left-2 top-4 bottom-0 w-0.5 bg-slate-900" />
                          )}
                          
                          {/* Timeline node dot */}
                          <div className={`absolute left-0 top-0.5 w-4.5 h-4.5 rounded-full border flex items-center justify-center text-[8px] font-bold ${color} ${bg} shadow-sm shrink-0 select-none`}>
                            {icon}
                          </div>
                          
                          <div className="flex flex-col space-y-0.5 leading-normal">
                            <span className="text-[7.5px] font-bold text-slate-500 block uppercase tracking-wide">
                              {item.timestamp}
                            </span>
                            <p className="text-[9.5px] text-slate-200 font-medium">
                              {item.event}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              <div className="flex justify-end pt-1">
                <Button 
                  onClick={handleClearTelemetry} 
                  variant="outline" 
                  size="sm"
                  className="text-xs text-red-650 border-red-200 hover:bg-red-50/50"
                  disabled={
                    (!reasoningAnalytics || !reasoningAnalytics.timeline || reasoningAnalytics.timeline.length === 0) &&
                    (!managementAnalytics || !managementAnalytics.timeline || managementAnalytics.timeline.length === 0)
                  }
                >
                  Clear Telemetry Logs
                </Button>
              </div>

            </CardContent>
          </Card>

          {/* Clinical Management Telemetry Console */}
          <Card className="border-slate-200 dark:border-hospital-dark-border">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-hospital-dark-border">
              <div className="flex items-center space-x-2 text-slate-700 dark:text-slate-350">
                <SlidersHorizontal className="h-5 w-5 text-indigo-500" />
                <CardTitle className="text-base">Clinical Management Telemetry Console</CardTitle>
              </div>
              <CardDescription>
                Audit trail telemetry representing the medications prescribed, procedures performed, and final diagnoses submitted.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              
              {/* Telemetry Stats Grid */}
              <div className="grid grid-cols-4 gap-2 text-center text-xs">
                <div className="p-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-lg">
                  <span className="text-[8px] font-mono text-slate-450 uppercase block">Prescriptions</span>
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{managementAnalytics?.prescriptionsCount || 0}</span>
                </div>
                <div className="p-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-lg">
                  <span className="text-[8px] font-mono text-slate-450 uppercase block">Procedures</span>
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{managementAnalytics?.proceduresCount || 0}</span>
                </div>
                <div className="p-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-lg">
                  <span className="text-[8px] font-mono text-slate-450 uppercase block">Referrals</span>
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{managementAnalytics?.referralsCount || 0}</span>
                </div>
                <div className="p-2 border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 rounded-lg">
                  <span className="text-[8px] font-mono text-slate-450 uppercase block">Final Submits</span>
                  <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{managementAnalytics?.diagnosisSubmissionsCount || 0}</span>
                </div>
              </div>

              {/* Event Timeline */}
              <div className="space-y-1.5">
                <span className="text-[8.5px] font-bold font-mono text-slate-450 uppercase block">Management Action Timeline Log</span>
                <div className="border border-slate-200 dark:border-slate-800 bg-slate-950 p-3 rounded-lg max-h-[220px] overflow-y-auto font-mono text-[9px] text-slate-350 space-y-3.5 scrollbar-thin">
                  {!managementAnalytics || !managementAnalytics.timeline || managementAnalytics.timeline.length === 0 ? (
                    <div className="text-center text-slate-500 italic py-4">
                      No management actions recorded yet. Prescribe drugs or perform procedures to populate telemetry logs.
                    </div>
                  ) : (
                    managementAnalytics.timeline.map((item, idx) => {
                      let icon = '•';
                      let color = 'text-slate-400 border-slate-700';
                      let bg = 'bg-slate-900';
                      
                      if (item.event.includes('Prescribed')) {
                        icon = '℞';
                        color = 'text-sky-400 border-sky-500/30';
                        bg = 'bg-sky-955/20';
                      } else if (item.event.includes('Discontinued') || item.event.includes('Reversed')) {
                        icon = '×';
                        color = 'text-slate-400 border-slate-600/30';
                        bg = 'bg-slate-900/60';
                      } else if (item.event.includes('Performed procedure')) {
                        icon = '⚙';
                        color = 'text-purple-400 border-purple-500/30';
                        bg = 'bg-purple-955/20';
                      } else if (item.event.includes('Submitted') && item.event.includes('referral')) {
                        icon = '➜';
                        color = 'text-red-400 border-red-500/30';
                        bg = 'bg-red-955/20';
                      } else if (item.event.includes('monitoring')) {
                        icon = '⚡';
                        color = 'text-amber-400 border-amber-500/30';
                        bg = 'bg-amber-955/20';
                      } else if (item.event.includes('Submitted Final Diagnosis')) {
                        icon = '🔒';
                        color = 'text-emerald-400 border-emerald-500/30';
                        bg = 'bg-emerald-955/20';
                      }

                      return (
                        <div key={idx} className="relative pl-7 pb-2.5 last:pb-0 last:border-b-0">
                          {/* Timeline connector line */}
                          {idx < managementAnalytics.timeline.length - 1 && (
                            <div className="absolute left-2 top-4 bottom-0 w-0.5 bg-slate-900" />
                          )}
                          
                          {/* Timeline node dot */}
                          <div className={`absolute left-0 top-0.5 w-4.5 h-4.5 rounded-full border flex items-center justify-center text-[8px] font-bold ${color} ${bg} shadow-sm shrink-0 select-none`}>
                            {icon}
                          </div>
                          
                          <div className="flex flex-col space-y-0.5 leading-normal">
                            <span className="text-[7.5px] font-bold text-slate-500 block uppercase tracking-wide">
                              {item.timestamp}
                            </span>
                            <p className="text-[9.5px] text-slate-200 font-medium">
                              {item.event}
                            </p>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Clinical Developer Diagnostics Card */}
          <Card className="border-slate-200 dark:border-hospital-dark-border">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-hospital-dark-border">
              <div className="flex items-center space-x-2 text-slate-700 dark:text-slate-350">
                <SlidersHorizontal className="h-5 w-5 text-indigo-500" />
                <CardTitle className="text-base">Clinical Registry Developer Diagnostics</CardTitle>
              </div>
              <CardDescription>
                Validate seeded clinical cases database, verify schemas, and test examination completeness parameters.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              <p className="text-xs text-slate-500 leading-normal">
                This utility checks that all clinical cases in the database registry match the strict physical examination database structure (General, Cardiovascular, Respiratory, Gastrointestinal, and Neurological) and verifies sub-section metadata.
              </p>
              
              <Button onClick={runDiagnostics} variant="outline" className="text-xs text-indigo-650 border-indigo-200 hover:bg-indigo-50/50">
                Run Database Diagnostics
              </Button>

              {diagnosticsResult && (
                <div className={`p-3 rounded-lg border text-xs leading-normal animate-slide-in ${
                  diagnosticsResult.passed
                    ? 'border-emerald-250 bg-emerald-50/20 text-emerald-800 dark:bg-emerald-950/10 dark:text-emerald-300 dark:border-emerald-900/30'
                    : 'border-amber-250 bg-amber-50/20 text-amber-800 dark:bg-amber-950/10 dark:text-amber-300 dark:border-amber-900/30'
                }`}>
                  <div className="font-bold flex items-center mb-1">
                    {diagnosticsResult.passed ? (
                      <>
                        <CheckCircle2 className="h-4 w-4 mr-1 text-emerald-500" />
                        Diagnostics Successful ({diagnosticsResult.validatedCount} Cases)
                      </>
                    ) : (
                      <>
                        <AlertCircle className="h-4 w-4 mr-1 text-amber-500" />
                        Diagnostics Checked ({diagnosticsResult.validatedCount} Cases) - Issues Found
                      </>
                    )}
                  </div>
                  
                  {diagnosticsResult.passed ? (
                    <p className="text-[11px] text-slate-600 dark:text-slate-400">
                      Validation passed! All cases are 100% complete and fully populated with history details and physical examination subsections.
                    </p>
                  ) : (
                    <div className="max-h-[140px] overflow-y-auto space-y-1 mt-2 font-mono text-[10px] text-slate-600 dark:text-slate-400">
                      {diagnosticsResult.issues.map((issue, idx) => (
                        <div key={idx} className="border-b border-slate-100 dark:border-slate-850 pb-0.5">• {issue}</div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Disease Progression Sandbox Card */}
          <Card className="border-slate-200 dark:border-hospital-dark-border bg-gradient-to-b from-sky-500/5 to-transparent">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-hospital-dark-border">
              <div className="flex items-center space-x-2 text-slate-700 dark:text-slate-350">
                <SlidersHorizontal className="h-5 w-5 text-sky-500" />
                <CardTitle className="text-base">Disease Progression Sandbox</CardTitle>
              </div>
              <CardDescription>
                Simulate disease progression and outcomes headlessly by applying medications, procedures, and referral scenarios.
              </CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4 text-xs">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Inputs Left */}
                <div className="space-y-3">
                  <div>
                    <label className="text-[10px] font-bold font-mono text-slate-450 uppercase block mb-1">Select Disease</label>
                    <select
                      value={sandboxDisease}
                      onChange={(e) => {
                        playBeep();
                        setSandboxDisease(e.target.value);
                        setSandboxMeds([]);
                        setSandboxProcs([]);
                      }}
                      className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs focus:outline-none dark:border-hospital-dark-border dark:bg-hospital-dark-card dark:text-slate-200"
                    >
                      {DISEASES.map(d => (
                        <option key={d.id} value={d.id}>{d.name} ({d.id.toUpperCase()})</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold font-mono text-slate-450 uppercase block mb-1">Case Severity</label>
                    <select
                      value={sandboxSeverity}
                      onChange={(e) => { playBeep(); setSandboxSeverity(e.target.value as CaseSeverity); }}
                      className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs focus:outline-none dark:border-hospital-dark-border dark:bg-hospital-dark-card dark:text-slate-200"
                    >
                      <option value="mild">Mild</option>
                      <option value="moderate">Moderate</option>
                      <option value="severe">Severe</option>
                      <option value="critical">Critical</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-bold font-mono text-slate-450 uppercase block mb-1">Intervention Min</label>
                      <input
                        type="number"
                        min="0"
                        max="60"
                        value={sandboxInterventionMin}
                        onChange={(e) => setSandboxInterventionMin(parseInt(e.target.value, 10) || 0)}
                        className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs focus:outline-none dark:border-hospital-dark-border dark:bg-hospital-dark-card dark:text-slate-200"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-bold font-mono text-slate-450 uppercase block mb-1">Duration Limit</label>
                      <input
                        type="number"
                        min="1"
                        max="120"
                        value={sandboxDurationMin}
                        onChange={(e) => setSandboxDurationMin(parseInt(e.target.value, 10) || 0)}
                        className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs focus:outline-none dark:border-hospital-dark-border dark:bg-hospital-dark-card dark:text-slate-200"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-100 dark:border-hospital-dark-border/40 pt-2">
                    <span className="font-semibold text-slate-600 dark:text-slate-400">Clinical Monitoring Active:</span>
                    <input
                      type="checkbox"
                      checked={sandboxMonitoring}
                      onChange={() => { playBeep(); setSandboxMonitoring(!sandboxMonitoring); }}
                      className="rounded text-medical-blue-500"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold font-mono text-slate-450 uppercase block mb-1">Surgical Referral</label>
                    <select
                      value={sandboxReferral || ''}
                      onChange={(e) => { playBeep(); setSandboxReferral(e.target.value || null); }}
                      className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs focus:outline-none dark:border-hospital-dark-border dark:bg-hospital-dark-card dark:text-slate-200"
                    >
                      <option value="">No Referral</option>
                      <option value="cardiology">Cardiology</option>
                      <option value="general-surgery">General Surgery</option>
                      <option value="neurosurgery">Neurosurgery</option>
                      <option value="cardiothoracic">Cardiothoracic</option>
                    </select>
                  </div>
                </div>

                {/* Inputs Right: Checkboxes for Medications & Procedures */}
                <div className="space-y-3 border-t md:border-t-0 md:border-l border-slate-100 dark:border-hospital-dark-border/40 md:pl-4 pt-3 md:pt-0">
                  <div>
                    <label className="text-[10px] font-bold font-mono text-slate-450 uppercase block mb-1.5">Administered Medications</label>
                    {(DISEASE_EFFECTS.find(d => d.diseaseId === sandboxDisease)?.medications.length ?? 0) === 0 ? (
                      <span className="text-[10px] text-slate-400 italic">No custom drug effects defined for this disease.</span>
                    ) : (
                      <div className="space-y-1.5 max-h-[100px] overflow-y-auto scrollbar-thin">
                        {(DISEASE_EFFECTS.find(d => d.diseaseId === sandboxDisease)?.medications ?? []).map(med => (
                          <label key={med.medicationId} className="flex items-center space-x-2 text-[11px] text-slate-655 dark:text-slate-350 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={sandboxMeds.includes(med.medicationId)}
                              onChange={(e) => {
                                playBeep();
                                if (e.target.checked) {
                                  setSandboxMeds([...sandboxMeds, med.medicationId]);
                                } else {
                                  setSandboxMeds(sandboxMeds.filter(m => m !== med.medicationId));
                                }
                              }}
                              className="accent-sky-500 rounded"
                            />
                            <span>{med.label} (-{(med.progressionSlowdown * 100).toFixed(0)}%)</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>

                  <div className="border-t border-slate-100 dark:border-hospital-dark-border/40 pt-2">
                    <label className="text-[10px] font-bold font-mono text-slate-450 uppercase block mb-1.5">Administered Procedures</label>
                    {(DISEASE_EFFECTS.find(d => d.diseaseId === sandboxDisease)?.procedures.length ?? 0) === 0 ? (
                      <span className="text-[10px] text-slate-400 italic">No custom procedures defined for this disease.</span>
                    ) : (
                      <div className="space-y-1.5 max-h-[100px] overflow-y-auto scrollbar-thin">
                        {(DISEASE_EFFECTS.find(d => d.diseaseId === sandboxDisease)?.procedures ?? []).map(proc => (
                          <label key={proc.procedureId} className="flex items-center space-x-2 text-[11px] text-slate-655 dark:text-slate-350 cursor-pointer">
                            <input
                              type="checkbox"
                              checked={sandboxProcs.includes(proc.procedureId)}
                              onChange={(e) => {
                                playBeep();
                                if (e.target.checked) {
                                  setSandboxProcs([...sandboxProcs, proc.procedureId]);
                                } else {
                                  setSandboxProcs(sandboxProcs.filter(p => p !== proc.procedureId));
                                }
                              }}
                              className="accent-sky-500 rounded"
                            />
                            <span>{proc.label} (-{(proc.progressionSlowdown * 100).toFixed(0)}%)</span>
                          </label>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Simulation Result display */}
              <div className="border-t border-slate-200 dark:border-hospital-dark-border pt-4">
                <Button onClick={runSandboxSimulation} variant="primary" size="sm" className="font-semibold text-xs">
                  Run Headless Simulation
                </Button>
              </div>

              {sandboxResult && (
                <div className="mt-4 border border-slate-200 dark:border-slate-800 rounded-lg p-3.5 bg-slate-950 font-mono text-[10px] text-slate-300 space-y-3 animate-slide-in">
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-3 text-[10px] border-b border-slate-900 pb-3">
                    <div>
                      <span className="text-slate-500 block text-[8px]">PREDICTED OUTCOME:</span>
                      <strong className={`capitalize text-xs ${
                        sandboxResult.predictedOutcome.category === 'recovered' || sandboxResult.predictedOutcome.category === 'improved'
                          ? 'text-emerald-400'
                          : sandboxResult.predictedOutcome.category === 'deceased'
                            ? 'text-rose-500 font-extrabold'
                            : 'text-amber-400 font-semibold'
                      }`}>
                        {sandboxResult.predictedOutcome.title}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[8px]">FINAL PATIENT STATE:</span>
                      <strong className={`capitalize text-xs ${
                        sandboxResult.finalState === 'deceased' ? 'text-rose-500' : 'text-slate-200'
                      }`}>
                        {sandboxResult.finalState.replace(/-/g, ' ')}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[8px]">INTERVENTION SCORE:</span>
                      <strong className="text-sky-400 text-xs">
                        {(sandboxResult.interventionScore * 100).toFixed(0)}% slowdown
                      </strong>
                    </div>
                  </div>

                  <div>
                    <span className="text-slate-500 block text-[8px] mb-1.5">SIMULATED MINUTE-BY-MINUTE TIMELINE:</span>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-[140px] overflow-y-auto scrollbar-thin text-[9.5px]">
                      {sandboxResult.stateAtMinutes.map((tick, idx) => (
                        <div key={idx} className="flex justify-between p-1 bg-slate-900/60 rounded border border-slate-900 pr-2">
                          <span className="text-slate-500">{tick.minute} min</span>
                          <span className={`capitalize font-bold ${
                            tick.state === 'deceased' ? 'text-rose-500' :
                            tick.state === 'critical' ? 'text-red-400' :
                            tick.state === 'worsening' ? 'text-amber-400' :
                            'text-slate-300'
                          }`}>
                            {tick.state.replace(/-/g, ' ')}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {sandboxResult.predictedOutcome.explanationChain.length > 0 && (
                    <div className="border-t border-slate-900 pt-3">
                      <span className="text-slate-500 block text-[8px] mb-1">OUTCOME RATIONALE CHAIN:</span>
                      <ul className="space-y-1 text-[9px] text-slate-400 list-disc pl-3 leading-normal font-sans">
                        {sandboxResult.predictedOutcome.explanationChain.map((exp, idx) => (
                          <li key={idx}>{exp}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Phase 9 Score Breakdowns & Grades */}
                  {sandboxResult.predictedOutcome.scores && (
                    <div className="border-t border-slate-900 pt-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-slate-500 text-[8px] uppercase">Phase 9 Scoring metrics:</span>
                        <span className={`text-xs font-extrabold px-2 py-0.5 rounded font-mono ${
                          sandboxResult.predictedOutcome.scores.grade === 'F' ? 'bg-red-950/40 text-red-400 border border-red-900/50' :
                          sandboxResult.predictedOutcome.scores.grade.startsWith('A') ? 'bg-emerald-950/40 text-emerald-450 border border-emerald-900/50' :
                          'bg-amber-955/40 text-amber-450 border border-amber-900/50'
                        }`}>
                          Grade: {sandboxResult.predictedOutcome.scores.grade}
                        </span>
                      </div>
                      <div className="grid grid-cols-4 gap-2 text-center text-[9px] font-mono">
                        <div className="p-1.5 border border-slate-900 bg-slate-900/30 rounded">
                          <span className="text-slate-500 block text-[7px] uppercase">Diagnosis</span>
                          <span className="text-slate-200 font-bold">{sandboxResult.predictedOutcome.scores.diagnosisScore}%</span>
                        </div>
                        <div className="p-1.5 border border-slate-900 bg-slate-900/30 rounded">
                          <span className="text-slate-500 block text-[7px] uppercase">Treatment</span>
                          <span className="text-slate-200 font-bold">{sandboxResult.predictedOutcome.scores.treatmentScore}%</span>
                        </div>
                        <div className="p-1.5 border border-slate-900 bg-slate-900/30 rounded">
                          <span className="text-slate-500 block text-[7px] uppercase">Timing</span>
                          <span className="text-slate-200 font-bold">{sandboxResult.predictedOutcome.scores.timingScore}%</span>
                        </div>
                        <div className="p-1.5 border border-slate-900 bg-slate-900/30 rounded">
                          <span className="text-slate-500 block text-[7px] uppercase">Overall</span>
                          <span className="text-sky-400 font-bold">{sandboxResult.predictedOutcome.scores.overallScore}%</span>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Phase 9 Consultant Commentary & Audit Lists */}
                  {sandboxResult.predictedOutcome.consultantReview && (
                    <div className="border-t border-slate-900 pt-3 space-y-2">
                      <div>
                        <span className="text-slate-500 block text-[8px] uppercase">Consultant Feedback:</span>
                        <div className="mt-1 p-2 rounded bg-slate-900/40 border border-slate-900/60 font-sans text-[9.5px] leading-relaxed text-slate-355">
                          <div className="font-bold text-slate-200 text-[10px] mb-0.5">
                            {sandboxResult.predictedOutcome.consultantReview.consultantName}
                            <span className="text-slate-550 font-normal text-[9px] ml-1">({sandboxResult.predictedOutcome.consultantReview.consultantTitle})</span>
                          </div>
                          <p className="italic text-slate-350 font-mono text-[9px]">"{sandboxResult.predictedOutcome.consultantReview.commentary}"</p>
                        </div>
                      </div>

                      {/* Correct / Missed / Errors */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-[9px] font-sans">
                        <div className="p-2 border border-slate-900 bg-slate-900/10 rounded">
                          <span className="font-bold text-emerald-450 block text-[8px] uppercase mb-1">Correct Actions:</span>
                          {sandboxResult.predictedOutcome.consultantReview.correctActions.length === 0 ? (
                            <span className="text-slate-550 italic block text-[8.5px]">None recorded</span>
                          ) : (
                            <ul className="list-disc pl-3.5 space-y-0.5 text-slate-400 text-[8.5px]">
                              {sandboxResult.predictedOutcome.consultantReview.correctActions.map((act, i) => (
                                <li key={i}>{act}</li>
                              ))}
                            </ul>
                          )}
                        </div>

                        <div className="p-2 border border-slate-900 bg-slate-900/10 rounded">
                          <span className="font-bold text-slate-450 block text-[8px] uppercase mb-1">Missed Clues:</span>
                          {sandboxResult.predictedOutcome.consultantReview.missedClues.length === 0 ? (
                            <span className="text-slate-550 italic block text-[8.5px]">None recorded</span>
                          ) : (
                            <ul className="list-disc pl-3.5 space-y-0.5 text-slate-455 text-[8.5px]">
                              {sandboxResult.predictedOutcome.consultantReview.missedClues.map((act, i) => (
                                <li key={i}>{act}</li>
                              ))}
                            </ul>
                          )}
                        </div>

                        <div className="p-2 border border-slate-900 bg-slate-900/10 rounded text-rose-400/90">
                          <span className="font-bold text-rose-455 block text-[8px] uppercase mb-1">Clinical Errors:</span>
                          {sandboxResult.predictedOutcome.consultantReview.errors.length === 0 ? (
                            <span className="text-slate-550 italic block text-[8.5px] font-normal">None recorded</span>
                          ) : (
                            <ul className="list-disc pl-3.5 space-y-0.5 text-rose-400/80 font-normal text-[8.5px]">
                              {sandboxResult.predictedOutcome.consultantReview.errors.map((act, i) => (
                                <li key={i}>{act}</li>
                              ))}
                            </ul>
                          )}
                        </div>
                      </div>

                      {/* Learning points / Clinical Pearls */}
                      {sandboxResult.predictedOutcome.consultantReview.learningPoints.length > 0 && (
                        <div className="p-2 border border-sky-950 bg-sky-950/10 rounded text-[9px] font-sans">
                          <span className="font-bold text-sky-400 block text-[8px] uppercase mb-1">Clinical Pearls:</span>
                          <ul className="list-disc pl-3.5 space-y-1 text-slate-400 text-[8.5px]">
                            {sandboxResult.predictedOutcome.consultantReview.learningPoints.map((pt, i) => (
                              <li key={i}>{pt}</li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

        </div>

        {/* Database connectivity (Right Column) */}
        <div className="lg:col-span-1 space-y-6">
          <Card className="border-slate-200 dark:border-hospital-dark-border">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-hospital-dark-border">
              <CardTitle className="text-sm">Connectivity Panel</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-3.5 text-xs font-semibold">
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Supabase Connection:</span>
                <span className={`font-mono ${isSupabaseConfigured ? 'text-emerald-500' : 'text-amber-500'}`}>
                  {isSupabaseConfigured ? 'ONLINE' : 'LOCAL CACHE'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Registry Version:</span>
                <span className="font-mono text-slate-600 dark:text-slate-350">v1.0.0-Beta</span>
              </div>

              {user.accountType === 'guest' && (
                <div className="border-t border-slate-100 dark:border-hospital-dark-border/40 pt-3.5 space-y-2">
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 leading-normal">
                    Link with Google credentials to backup your rank progression statistics to Supabase.
                  </p>
                  <Button variant="outline" size="sm" fullWidth onClick={handleLinkGoogle} className="text-xs">
                    <LinkIcon className="h-3.5 w-3.5 mr-2" />
                    Link Google Account
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Credits Panel */}
          <Card className="border-slate-200 dark:border-hospital-dark-border bg-gradient-to-b from-indigo-500/5 to-transparent">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-hospital-dark-border">
              <CardTitle className="text-sm">Credits</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-3 text-xs">
              <div>
                <span className="text-[10px] font-bold font-mono text-slate-450 uppercase block mb-1">Idea and designed by:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">Ojass Shah</span>
              </div>
              <div>
                <span className="text-[10px] font-bold font-mono text-slate-450 uppercase block mb-1">Special thanks to:</span>
                <span className="font-semibold text-slate-800 dark:text-slate-200">Antigravity team</span>
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </PageContainer>
  );
}
