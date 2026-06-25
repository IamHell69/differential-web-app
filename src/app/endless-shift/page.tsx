'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Infinity as InfinityIcon,
  ArrowLeft,
  Flame,
  Trophy,
  Clock,
  Award,
  TrendingUp,
  ShieldAlert,
  CheckCircle,
  Play,
  Pause,
  FastForward,
  Activity,
  HeartPulse,
  Plus,
  Send,
  Volume2,
  ChevronRight,
  UserCheck,
  Stethoscope,
  Terminal,
  Brain,
  Trash2,
  AlertTriangle,
  FileText,
  Users,
  Settings,
  HelpCircle,
  FolderSync
} from 'lucide-react';
import { PageContainer } from '@/components/ui/PageContainer';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { StatusIndicator, StatusType } from '@/components/ui/StatusIndicator';
import { useSound } from '@/hooks/useSound';
import { useAuth } from '@/hooks/useAuth';
import { endlessShiftManager, EndlessRun, BedState } from '@/services/endlessShiftManager';
import { ChatMessage, ExamSubSection } from '@/types/clinical';
import { INVESTIGATIONS } from '@/lib/investigations';
import { MEDICATIONS } from '@/lib/medications';
import { PROCEDURES } from '@/lib/procedures';
import { DISEASES } from '@/lib/clinicalData';

// --- Live Telemetry Heartbeat Component ---
const LiveHeartbeat: React.FC<{ hr: number; currentState: string; isDead: boolean }> = ({ hr, currentState, isDead }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let x = 0;
    const width = canvas.width;
    const height = canvas.height;

    ctx.fillStyle = '#060a16';
    ctx.fillRect(0, 0, width, height);

    let rhythmType = 'normal';
    if (isDead || currentState === 'deceased') rhythmType = 'flatline';
    else if (currentState === 'cardiac-arrest') rhythmType = 'v-fib';
    else if (currentState === 'respiratory-arrest') rhythmType = 'flatline';
    else if (hr > 110) rhythmType = 'tachycardia';
    else if (hr < 50) rhythmType = 'bradycardia';

    const draw = () => {
      ctx.fillStyle = 'rgba(6, 10, 22, 0.08)';
      ctx.fillRect(0, 0, width, height);

      ctx.beginPath();
      ctx.strokeStyle = rhythmType === 'flatline' ? '#ef4444' : rhythmType === 'v-fib' ? '#f59e0b' : '#10b981';
      ctx.lineWidth = 1.5;

      const prevX = x;
      x = (x + 1.5) % width;

      if (x < prevX) {
        ctx.fillStyle = '#060a16';
        ctx.fillRect(0, 0, 10, height);
      } else {
        ctx.fillStyle = '#060a16';
        ctx.fillRect(x, 0, 15, height);
      }

      let y = height / 2;
      const now = Date.now();

      if (rhythmType === 'flatline') {
        y += (Math.random() - 0.5) * 0.5;
      } else if (rhythmType === 'v-fib') {
        y += (Math.random() - 0.5) * 16;
      } else {
        // Generate a QRS wave periodic heartbeat
        const cycle = Math.floor(60000 / hr);
        const pos = now % cycle;
        if (pos < 40) {
          y -= (pos / 40) * 4; // P wave
        } else if (pos < 60) {
          // flat
        } else if (pos < 80) {
          y += ((pos - 60) / 20) * 6; // Q wave
        } else if (pos < 100) {
          y -= ((pos - 80) / 20) * 22; // R peak
        } else if (pos < 120) {
          y += ((pos - 100) / 20) * 26; // S wave
        } else if (pos < 150) {
          y -= ((pos - 120) / 30) * 8; // T wave
        }
      }

      ctx.moveTo(prevX, y);
      ctx.lineTo(x, y);
      ctx.stroke();

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [hr, currentState, isDead]);

  return <canvas ref={canvasRef} width={280} height={50} className="w-full h-12 bg-slate-950 border border-slate-900 rounded-lg" />;
};

export default function EndlessShiftPage() {
  const { playBeep, playCodeBlue, playAlert } = useSound();
  const { user, gainXP, refreshUser } = useAuth();
  const router = useRouter();

  // Run state
  const [run, setRun] = useState<EndlessRun | null>(null);
  const [selectedBedId, setSelectedBedId] = useState<string>('bed1');
  const [activeTab, setActiveTab] = useState<'intake' | 'interview' | 'exam' | 'labs' | 'differential' | 'treatment'>('intake');
  const [customQuestion, setCustomQuestion] = useState<string>('');
  const [isTickActive, setIsTickActive] = useState<boolean>(true);
  const [tickSpeed, setTickSpeed] = useState<number>(1); // 1 = 1x, 2 = 2x, 3 = 3x
  const [isClient, setIsClient] = useState<boolean>(false);

  // Search queries for selectors
  const [searchLab, setSearchLab] = useState<string>('');
  const [searchMed, setSearchMed] = useState<string>('');

  useEffect(() => {
    setIsClient(true);
    const existing = endlessShiftManager.loadRun();
    if (existing && existing.runStatus === 'active') {
      setRun(existing);
    }
  }, []);

  // Time progression interval
  useEffect(() => {
    if (!run || run.runStatus !== 'active' || !isTickActive) return;

    const interval = setInterval(() => {
      setRun(prev => {
        if (!prev) return null;
        const copy = { ...prev };
        endlessShiftManager.tick(copy, tickSpeed);
        return copy;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [run, isTickActive, tickSpeed]);

  const handleStartRun = () => {
    playBeep();
    const newRun = endlessShiftManager.createNewRun();
    setRun(newRun);
    setSelectedBedId('bed1');
    setActiveTab('intake');
  };

  const handleSelectBed = (bedId: string) => {
    playBeep();
    setSelectedBedId(bedId);
  };

  const focusedBed: BedState | undefined = run?.beds[selectedBedId];
  const focusedPatient = focusedBed?.patient;
  const focusedCase = focusedBed?.caseData;

  const handleAskQuestion = (intentKey: string, questionLabel: string) => {
    if (!run || !focusedBed || !focusedPatient || !focusedCase) return;

    playBeep();
    const timeStr = endlessShiftManager.formatSimTime(run.currentShiftTime);
    
    // Select answer from caseData.historyDetails
    let answer = "I'm not sure how to answer that question, Doctor.";
    if (intentKey === 'history_onset') answer = focusedCase.historyDetails.presentIllness;
    else if (intentKey === 'past_medical') answer = focusedCase.historyDetails.pastHistory;
    else if (intentKey === 'medication_review') answer = focusedCase.historyDetails.medications;
    else if (intentKey === 'family_history') answer = focusedCase.historyDetails.familyHistory;
    else if (intentKey === 'social_history') answer = focusedCase.historyDetails.socialHistory;
    else if (intentKey === 'lifestyle_drugs') answer = focusedCase.historyDetails.lifestyle;
    else if (intentKey === 'history_character') answer = focusedCase.historyDetails.symptomsDetail;

    const updatedLog: ChatMessage[] = [
      ...focusedBed.chatLog,
      { id: `q-${Date.now()}`, sender: 'player', text: questionLabel, timestamp: timeStr },
      { id: `a-${Date.now()}`, sender: 'patient', text: answer, timestamp: timeStr }
    ];

    setRun(prev => {
      if (!prev) return null;
      const copy = { ...prev };
      copy.beds[selectedBedId].chatLog = updatedLog;
      copy.beds[selectedBedId].simTimeElapsed += 20; // 20s time jump
      endlessShiftManager.saveRun(copy);
      return copy;
    });
  };

  const handleAskCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customQuestion.trim()) return;

    // Simple intent matcher
    const q = customQuestion.toLowerCase();
    let matchedIntent = 'history_onset';
    let label = 'Tell me what happened.';

    if (q.includes('past') || q.includes('history') || q.includes('before')) {
      matchedIntent = 'past_medical';
      label = 'Do you have any past medical history?';
    } else if (q.includes('med') || q.includes('pill') || q.includes('drug')) {
      matchedIntent = 'medication_review';
      label = 'What medications do you take?';
    } else if (q.includes('family') || q.includes('parent') || q.includes('father')) {
      matchedIntent = 'family_history';
      label = 'Does heart disease run in your family?';
    } else if (q.includes('job') || q.includes('work') || q.includes('smoke') || q.includes('drink')) {
      matchedIntent = 'social_history';
      label = 'Can you share details about your lifestyle?';
    }

    handleAskQuestion(matchedIntent, label);
    setCustomQuestion('');
  };

  const handlePerformExam = (category: string, section: string) => {
    if (!run || !focusedBed || !focusedPatient || !focusedCase) return;

    playBeep();
    const key = `${category}_${section}`;
    if (focusedBed.performedExams[key]) return; // already done

    setRun(prev => {
      if (!prev) return null;
      const copy = { ...prev };
      copy.beds[selectedBedId].performedExams[key] = true;
      copy.beds[selectedBedId].simTimeElapsed += 30; // 30s time jump
      endlessShiftManager.saveRun(copy);
      return copy;
    });
  };

  const handleOrderLab = (labId: string) => {
    if (!run || !focusedBed || !focusedPatient || !focusedCase) return;

    const labDef = INVESTIGATIONS.find(i => i.id === labId);
    if (!labDef || focusedBed.orderedInvestigations[labId]) return;

    playBeep();
    setRun(prev => {
      if (!prev) return null;
      const copy = { ...prev };
      
      // Deduct credits
      copy.resourcesUsed.credits = Math.max(0, copy.resourcesUsed.credits - labDef.cost);
      
      // Add to ordered investigations
      copy.beds[selectedBedId].orderedInvestigations[labId] = {
        id: labId,
        status: 'pending',
        orderedAtEpoch: copy.currentShiftTime,
        completedAtEpoch: 0,
        reviewed: false
      };
      
      copy.logs.push(`[${endlessShiftManager.formatSimTime(copy.currentShiftTime)}] Ordered ${labDef.name} for ${focusedPatient.name}.`);
      endlessShiftManager.saveRun(copy);
      return copy;
    });
  };

  const handleToggleMedication = (medId: string) => {
    if (!run || !focusedBed || !focusedPatient || !focusedCase) return;

    const isPrescribed = focusedBed.managementPlan.medications.some(m => m.medicationId === medId);
    playBeep();

    setRun(prev => {
      if (!prev) return null;
      const copy = { ...prev };
      const bed = copy.beds[selectedBedId];
      
      if (isPrescribed) {
        bed.managementPlan.medications = bed.managementPlan.medications.filter(m => m.medicationId !== medId);
      } else {
        const medDef = MEDICATIONS.find(m => m.id === medId);
        if (medDef) {
          bed.managementPlan.medications.push({
            medicationId: medId,
            name: medDef.name,
            dosage: 'Standard dose',
            route: 'IV',
            frequency: 'Once',
            prescribedAtEpoch: copy.currentShiftTime
          });
        }
      }
      
      endlessShiftManager.saveRun(copy);
      return copy;
    });
  };

  const handlePerformProcedure = (procId: string) => {
    if (!run || !focusedBed || !focusedPatient || !focusedCase) return;

    playAlert();
    const procDef = PROCEDURES.find(p => p.id === procId);
    if (!procDef) return;

    setRun(prev => {
      if (!prev) return null;
      const copy = { ...prev };
      const bed = copy.beds[selectedBedId];

      // Perform procedure
      bed.managementPlan.procedures.push({
        procedureId: procId,
        name: procDef.name,
        status: 'completed',
        orderedAtEpoch: copy.currentShiftTime,
        completedAtEpoch: copy.currentShiftTime
      });

      // Check if this procedure resolves active arrest/emergencies
      if (procId === 'defibrillation' && focusedPatient.currentState === 'cardiac-arrest') {
        focusedPatient.currentState = 'stable';
        focusedPatient.vitalSigns = { ...focusedCase.vitalSigns };
        bed.activeEmergencies = bed.activeEmergencies.map(e => e.type === 'cardiac-arrest' ? { ...e, wasResolved: true, resolvedAtSimSeconds: copy.currentShiftTime } : e);
        copy.logs.push(`[${endlessShiftManager.formatSimTime(copy.currentShiftTime)}] CPR / Defibrillation SUCCESS. Vitals restored for ${focusedPatient.name}.`);
      } else if (procId === 'intubation' && focusedPatient.currentState === 'respiratory-arrest') {
        focusedPatient.currentState = 'stable';
        focusedPatient.vitalSigns = { ...focusedCase.vitalSigns };
        bed.activeEmergencies = bed.activeEmergencies.map(e => e.type === 'respiratory-arrest' ? { ...e, wasResolved: true, resolvedAtSimSeconds: copy.currentShiftTime } : e);
        copy.logs.push(`[${endlessShiftManager.formatSimTime(copy.currentShiftTime)}] Intubation SUCCESS. Ventilation restored for ${focusedPatient.name}.`);
      } else {
        copy.logs.push(`[${endlessShiftManager.formatSimTime(copy.currentShiftTime)}] Administered ${procDef.name} to ${focusedPatient.name}.`);
      }

      endlessShiftManager.saveRun(copy);
      return copy;
    });
  };

  const handleToggleMonitoring = () => {
    if (!run || !focusedBed || !focusedPatient || !focusedCase) return;

    playBeep();
    setRun(prev => {
      if (!prev) return null;
      const copy = { ...prev };
      const bed = copy.beds[selectedBedId];
      const active = bed.managementPlan.monitoringOrders.includes('continuous');
      
      if (active) {
        bed.managementPlan.monitoringOrders = [];
      } else {
        bed.managementPlan.monitoringOrders = ['continuous'];
      }
      
      endlessShiftManager.saveRun(copy);
      return copy;
    });
  };

  const handleSelectWorkingDiagnosis = (diseaseId: string) => {
    if (!run || !focusedBed) return;
    playBeep();

    setRun(prev => {
      if (!prev) return null;
      const copy = { ...prev };
      copy.beds[selectedBedId].differentialBoard.workingDiagnosisId = diseaseId;
      endlessShiftManager.saveRun(copy);
      return copy;
    });
  };

  const handleSubmitDiagnosis = async () => {
    if (!run || !focusedBed || !focusedPatient || !focusedCase) return;

    const diseaseId = focusedBed.differentialBoard.workingDiagnosisId;
    if (!diseaseId) return;

    playAlert();
    
    // Evaluate via manager
    const isCorrect = diseaseId === focusedCase.correctDiagnosisId;
    const isSaved = isCorrect && focusedPatient.currentState !== 'deceased';

    // Update main career XP if correct
    if (isSaved) {
      const earned = 200 + (run.currentDifficulty * 50);
      await gainXP(earned);
      await refreshUser();
    }

    setRun(prev => {
      if (!prev) return null;
      const copy = { ...prev };
      endlessShiftManager.submitBedDiagnosis(copy, selectedBedId, diseaseId);
      return copy;
    });
    
    alert(`Diagnosis Report Submitted!\n\nPatient Name: ${focusedPatient.name}\nSubmitted: ${diseaseId}\nOutcome: ${isSaved ? 'SUCCESSFULLY SAVED & DISCHARGED (+150 XP)' : 'CRITICAL OUTCOME ENCOUNTERED / FAULTY DISCHARGE'}`);
  };

  // --- Developer debug actions ---
  const handleForceDeteriorate = () => {
    if (!run || !focusedBed || !focusedPatient) return;
    playAlert();
    setRun(prev => {
      if (!prev) return null;
      const copy = { ...prev };
      const pat = copy.beds[selectedBedId].patient!;
      pat.currentState = 'cardiac-arrest';
      pat.vitalSigns.hr = 188;
      pat.vitalSigns.spo2 = 72;
      copy.logs.push(`[DEBUG] Forced cardiac arrest in ${selectedBedId}.`);
      endlessShiftManager.saveRun(copy);
      return copy;
    });
  };

  const handleAddBacklog = () => {
    if (!run) return;
    playBeep();
    setRun(prev => {
      if (!prev) return null;
      const copy = { ...prev };
      const nextBatch = endlessShiftManager.generateNextCases(copy.seenCaseIds, 1, copy.currentDifficulty);
      if (nextBatch[0]) {
        copy.backlog.push(nextBatch[0]);
        copy.logs.push(`[DEBUG] Added 1 patient to backlog.`);
      }
      endlessShiftManager.saveRun(copy);
      return copy;
    });
  };

  const handleForceCollapse = () => {
    if (!run) return;
    playAlert();
    setRun(prev => {
      if (!prev) return null;
      const copy = { ...prev };
      copy.stability = 0;
      copy.runStatus = 'failed';
      endlessShiftManager.saveRun(copy);
      return copy;
    });
  };

  const handleSimulateWin = () => {
    if (!run) return;
    playBeep();
    setRun(prev => {
      if (!prev) return null;
      const copy = { ...prev };
      copy.patientsSaved += 1;
      copy.patientsManaged += 1;
      copy.streak += 1;
      copy.currentDifficulty = Math.min(10, Math.floor(copy.streak / 2) + 1);
      copy.stability = Math.min(100, copy.stability + 10);
      copy.resourcesUsed.credits += 200;
      copy.logs.push(`[DEBUG] Simulated case success (+1 streak).`);
      endlessShiftManager.saveRun(copy);
      return copy;
    });
  };

  if (!isClient) return null;

  return (
    <PageContainer>
      {/* Shift Command Center Header */}
      <SectionHeader
        title="Endless Diagnostic Shift"
        description="Continuous trauma bay scheduler. Solve consecutive admissions as department pressure scales. Recoverable on crash or interruption."
        action={
          <div className="flex items-center space-x-2">
            <Link href="/dashboard">
              <Button variant="secondary" size="sm" onClick={() => { playBeep(); setIsTickActive(false); }}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Return to Hub
              </Button>
            </Link>
          </div>
        }
      />

      {!run ? (
        /* Start Shift Portal Screen */
        <div className="max-w-xl mx-auto py-12">
          <Card className="glass-panel border-purple-500/20 bg-slate-900/40 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <InfinityIcon className="h-32 w-32 text-purple-500" />
            </div>
            <CardHeader className="text-center">
              <div className="inline-flex p-3 bg-purple-500/10 text-purple-500 rounded-xl mb-3">
                <HeartPulse className="h-8 w-8 animate-pulse" />
              </div>
              <CardTitle className="text-2xl font-bold text-slate-100">Endurance Shift Portal</CardTitle>
              <CardDescription>Test your clinical diagnostic accuracy and response timing under absolute pressure.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 pt-2">
              <div className="space-y-3.5 text-xs leading-relaxed text-slate-400">
                <div className="flex items-start space-x-2">
                  <Flame className="h-4.5 w-4.5 text-purple-500 shrink-0 mt-0.5" />
                  <p><strong className="text-slate-350">Continuous Admissions</strong>: Solve cases in sequence. As your streak grows, cases scale from Easy to Expert with atypical presentations and multiple comorbidities.</p>
                </div>
                <div className="flex items-start space-x-2">
                  <ShieldAlert className="h-4.5 w-4.5 text-purple-500 shrink-0 mt-0.5" />
                  <p><strong className="text-slate-350">Earned Failures</strong>: Runs terminate if 3 patients die, stability drops to 0%, or the EMS queue backlog exceeds 5 patients.</p>
                </div>
                <div className="flex items-start space-x-2">
                  <FolderSync className="h-4.5 w-4.5 text-purple-500 shrink-0 mt-0.5" />
                  <p><strong className="text-slate-350">Save & Resume</strong>: Close the app at any point; active telemetry, lab results, and patient states recover immediately on reload.</p>
                </div>
              </div>

              <div className="flex justify-center pt-4">
                <Button variant="primary" onClick={handleStartRun} className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2.5 px-8 text-sm flex items-center shadow-lg">
                  <Play className="h-4 w-4 mr-2 fill-current" />
                  Commence Endless Shift
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      ) : run.runStatus === 'failed' ? (
        /* Failure post-shift review */
        <div className="max-w-2xl mx-auto py-6">
          <Card className="glass-panel border-critical-red-500/20 bg-slate-900/60 relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5">
              <ShieldAlert className="h-48 w-48 text-critical-red-500" />
            </div>
            <CardHeader className="text-center pb-2 border-b border-slate-800">
              <div className="inline-flex p-3 bg-critical-red-500/10 text-critical-red-500 rounded-xl mb-3 animate-pulse">
                <ShieldAlert className="h-8 w-8" />
              </div>
              <CardTitle className="text-2xl font-bold text-critical-red-400">Department Shut Down</CardTitle>
              <CardDescription>Shift terminated. Review the clinical telemetry post-action audit.</CardDescription>
            </CardHeader>
            <CardContent className="pt-6 space-y-6">
              
              {/* Telemetry statistics grids */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-3 bg-slate-950 border border-slate-900 rounded-xl text-center">
                  <span className="text-[9px] font-mono text-purple-400 block font-bold">STREAK</span>
                  <p className="text-xl font-bold font-mono text-slate-100 mt-1">{run.streak} Cases</p>
                </div>
                <div className="p-3 bg-slate-950 border border-slate-900 rounded-xl text-center">
                  <span className="text-[9px] font-mono text-emerald-500 block font-bold">SAVED</span>
                  <p className="text-xl font-bold font-mono text-slate-100 mt-1">{run.patientsSaved} Patients</p>
                </div>
                <div className="p-3 bg-slate-950 border border-slate-900 rounded-xl text-center">
                  <span className="text-[9px] font-mono text-critical-red-500 block font-bold">MORTALITIES</span>
                  <p className="text-xl font-bold font-mono text-slate-100 mt-1">{run.deaths} Deaths</p>
                </div>
                <div className="p-3 bg-slate-950 border border-slate-900 rounded-xl text-center">
                  <span className="text-[9px] font-mono text-sky-400 block font-bold">DURATION</span>
                  <p className="text-xl font-bold font-mono text-slate-100 mt-1">{endlessShiftManager.formatSimTime(run.currentShiftTime)}</p>
                </div>
              </div>

              {/* Lessons Learned feedback panel */}
              <div className="p-4 rounded-xl border border-slate-800 bg-slate-950/40 text-xs text-slate-400 space-y-2.5">
                <h4 className="font-bold text-slate-350 flex items-center">
                  <Brain className="h-4 w-4 mr-1.5 text-purple-500" />
                  Clinical Post-Shift Review commentary
                </h4>
                <p>
                  Your diagnostic endurance shift reached difficulty <strong className="text-slate-200">Level {run.currentDifficulty}</strong> before the department collapsed. 
                  {run.deaths >= 3 ? ' Shift terminated due to exceeding the maximum legal mortality limits.' : ' Shift terminated due to total collapse of department stability.'}
                </p>
                <p className="text-slate-500 leading-normal">
                  Proactive continuous monitoring slows deterioration down significantly, and early administration of airway/fluid support resolves status checks before cardiac arrest.
                </p>
              </div>

              {/* Run highlights timeline */}
              <div className="space-y-2 border-t border-slate-850 pt-4">
                <h4 className="text-xs font-bold font-mono text-slate-450 uppercase tracking-wider">Shift Highlights</h4>
                <div className="max-h-40 overflow-y-auto space-y-2 pr-2">
                  {run.timeline.map((event, idx) => (
                    <div key={idx} className="flex justify-between items-start text-[10px] py-1 border-b border-slate-900/30">
                      <span className="font-mono text-slate-550 shrink-0 mr-3">{event.time}</span>
                      <span className="text-slate-400 text-left flex-1">{event.text}</span>
                      <span className={`text-[9px] uppercase font-bold font-mono ml-2 ${
                        event.type === 'critical' ? 'text-critical-red-500' :
                        event.type === 'warning' ? 'text-alert-amber-500' :
                        event.type === 'success' ? 'text-emerald-500' : 'text-slate-500'
                      }`}>{event.type}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-center pt-2 gap-4">
                <Button variant="secondary" onClick={() => { playBeep(); endlessShiftManager.clearRun(); setRun(null); }} className="text-xs">
                  Close Portal
                </Button>
                <Button variant="primary" onClick={handleStartRun} className="bg-purple-600 hover:bg-purple-700 text-white text-xs font-bold">
                  Retry Shift
                </Button>
              </div>

            </CardContent>
          </Card>
        </div>
      ) : (
        /* Active game board console */
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          
          {/* LEFT: Beds Selector & Time panel */}
          <div className="lg:col-span-1 space-y-4">
            
            {/* Clock & Status monitor */}
            <Card className="glass-panel border-slate-800 bg-slate-900/20">
              <CardContent className="p-4 space-y-3.5">
                <div className="flex justify-between items-center">
                  <div className="flex items-center space-x-1.5 text-purple-400">
                    <InfinityIcon className="h-4.5 w-4.5 animate-pulse" />
                    <span className="font-mono text-xs font-bold uppercase tracking-wider">ENDLESS SHIFT</span>
                  </div>
                  <div className="flex items-center space-x-1 bg-slate-950/80 px-2 py-0.5 rounded border border-slate-900 font-mono text-xs text-slate-100">
                    <Clock className="h-3.5 w-3.5 text-slate-400 mr-1" />
                    {endlessShiftManager.formatSimTime(run.currentShiftTime)}
                  </div>
                </div>

                {/* Clock Speed Controls */}
                <div className="flex justify-center items-center space-x-2.5 bg-slate-950 p-2 rounded-xl border border-slate-900">
                  <button onClick={() => { playBeep(); setIsTickActive(!isTickActive); }} className={`p-1.5 rounded-lg transition-colors ${!isTickActive ? 'bg-purple-500 text-white' : 'text-slate-450 hover:bg-slate-900'}`}>
                    <Pause className="h-4 w-4" />
                  </button>
                  <button onClick={() => { playBeep(); setIsTickActive(true); setTickSpeed(1); }} className={`p-1.5 rounded-lg transition-colors ${isTickActive && tickSpeed === 1 ? 'bg-purple-500 text-white' : 'text-slate-450 hover:bg-slate-900'}`}>
                    <Play className="h-4 w-4" />
                  </button>
                  <button onClick={() => { playBeep(); setIsTickActive(true); setTickSpeed(5); }} className={`p-1.5 rounded-lg transition-colors ${isTickActive && tickSpeed === 5 ? 'bg-purple-500 text-white' : 'text-slate-450 hover:bg-slate-900'}`}>
                    <FastForward className="h-4 w-4" />
                  </button>
                </div>

                {/* Department Health Telemetry */}
                <div className="space-y-2 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-450">STABILITY:</span>
                    <span className={`font-bold font-mono ${run.stability > 60 ? 'text-emerald-500' : run.stability > 30 ? 'text-alert-amber-500' : 'text-critical-red-500 animate-pulse'}`}>{run.stability}%</span>
                  </div>
                  <div className="w-full h-1 bg-slate-950 rounded-full overflow-hidden">
                    <div className={`h-full transition-all duration-500 ${run.stability > 60 ? 'bg-emerald-500' : run.stability > 30 ? 'bg-alert-amber-500' : 'bg-critical-red-500'}`} style={{ width: `${run.stability}%` }} />
                  </div>
                  <div className="flex justify-between items-center pt-1 border-t border-slate-900">
                    <span className="text-slate-450">STREAK:</span>
                    <span className="font-mono text-purple-400 font-bold">{run.streak} Cases</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-450">DIFFICULTY:</span>
                    <span className="font-mono text-slate-200 font-bold">LVL {run.currentDifficulty}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-450">EMS QUEUE BACKLOG:</span>
                    <span className={`font-mono font-bold ${run.backlog.length > 3 ? 'text-critical-red-500 animate-pulse' : 'text-slate-200'}`}>{run.backlog.length} patients</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-450">MORTALITIES:</span>
                    <span className={`font-mono font-bold ${run.deaths > 0 ? 'text-critical-red-500' : 'text-slate-400'}`}>{run.deaths} / 3</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Beds Navigation Board */}
            <h3 className="text-xs font-bold font-mono text-slate-500 uppercase tracking-wider flex items-center">
              <Users className="h-4 w-4 mr-1.5" />
              Trauma Bay Ward
            </h3>
            
            <div className="space-y-2.5">
              {Object.keys(run.beds).map(bedKey => {
                const bed = run.beds[bedKey];
                const active = bedIdToSelected(bed.bedId);
                const hasEmergency = bed.patient && ['cardiac-arrest', 'respiratory-arrest', 'septic-shock'].includes(bed.patient.currentState);

                return (
                  <button key={bed.bedId} onClick={() => handleSelectBed(bed.bedId)} className={`w-full text-left transition-all ${
                    active ? 'scale-102' : 'hover:scale-101'
                  }`}>
                    <Card className={`p-3 relative overflow-hidden transition-all ${
                      active ? 'border-purple-500/80 bg-purple-500/5 ring-1 ring-purple-500/30' : 'border-slate-800 bg-slate-900/10'
                    } ${hasEmergency ? 'border-critical-red-500/60 bg-critical-red-500/5 animate-pulse' : ''}`}>
                      <div className="flex justify-between items-start">
                        <span className="text-[9px] font-mono font-bold text-slate-450 uppercase">{bed.bedLabel}</span>
                        {bed.patient ? (
                          <StatusIndicator status={bed.patient.currentState as StatusType} label={bed.patient.currentState.replace(/-/g, ' ')} />
                        ) : (
                          <span className="text-[9px] font-mono text-slate-550 italic">EMPTY</span>
                        )}
                      </div>

                      {bed.patient ? (
                        <div className="mt-1.5">
                          <h4 className="font-bold text-slate-200 text-xs truncate">{bed.patient.name}</h4>
                          <div className="flex space-x-2 mt-1 text-[10px] font-mono text-slate-450">
                            <span>O2: <strong className={bed.patient.vitalSigns.spo2 < 92 ? 'text-critical-red-500' : 'text-slate-350'}>{bed.patient.vitalSigns.spo2}%</strong></span>
                            <span>HR: <strong className={bed.patient.vitalSigns.hr > 110 ? 'text-alert-amber-500' : 'text-slate-350'}>{bed.patient.vitalSigns.hr}</strong></span>
                            <span>Wait: <strong className="text-slate-350">{Math.round(bed.waitingTime)}m</strong></span>
                          </div>
                        </div>
                      ) : (
                        <div className="mt-3 text-center py-1">
                          <Button variant="outline" size="sm" onClick={(e) => { e.stopPropagation(); endlessShiftManager.admitPatient(run, bed.bedId); setRun({ ...run }); }} className="text-[10px] py-0.5 border-dashed border-slate-700 text-slate-400">
                            Admit Patient
                          </Button>
                        </div>
                      )}
                    </Card>
                  </button>
                );
              })}
            </div>

          </div>

          {/* CENTER/RIGHT: Active Patient Chart Workstation */}
          <div className="lg:col-span-3 space-y-6">
            
            {focusedPatient && focusedCase ? (
              <Card className="glass-panel border-slate-800 bg-slate-900/10">
                <CardHeader className="pb-3 border-b border-slate-850 flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0">
                  <div>
                    <CardTitle className="text-lg flex items-center text-slate-100">
                      <HeartPulse className="h-5.5 w-5.5 mr-2 text-critical-red-500 animate-pulse" />
                      {focusedPatient.name}
                    </CardTitle>
                    <CardDescription className="text-xs text-slate-400 mt-0.5">
                      {focusedPatient.age} Year Old {focusedPatient.sex} — {focusedPatient.occupation}
                    </CardDescription>
                  </div>
                  
                  {/* Realtime Telemetry Heart Wave */}
                  <div className="w-56 shrink-0">
                    <LiveHeartbeat hr={focusedPatient.vitalSigns.hr} currentState={focusedPatient.currentState} isDead={focusedPatient.currentState === 'deceased'} />
                  </div>
                </CardHeader>
                
                <CardContent className="pt-4 space-y-5">
                  
                  {/* Current Active Vitals Dashboard */}
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    <div className="p-2.5 bg-slate-950/80 border border-slate-900 rounded-xl text-center">
                      <span className="text-[8px] font-mono text-emerald-450 block font-bold">HEART RATE</span>
                      <p className="text-xl font-bold font-mono text-emerald-400 mt-0.5">{focusedPatient.vitalSigns.hr} <span className="text-[9px] font-normal text-emerald-600">bpm</span></p>
                    </div>
                    <div className="p-2.5 bg-slate-950/80 border border-slate-900 rounded-xl text-center">
                      <span className="text-[8px] font-mono text-cyan-450 block font-bold">OXYGEN SAT</span>
                      <p className={`text-xl font-bold font-mono mt-0.5 ${focusedPatient.vitalSigns.spo2 < 92 ? 'text-critical-red-500 animate-pulse' : 'text-cyan-400'}`}>{focusedPatient.vitalSigns.spo2}% <span className="text-[9px] font-normal text-cyan-600">O2</span></p>
                    </div>
                    <div className="p-2.5 bg-slate-950/80 border border-slate-900 rounded-xl text-center">
                      <span className="text-[8px] font-mono text-yellow-500 block font-bold">BP (SYS/DIA)</span>
                      <p className="text-xl font-bold font-mono text-yellow-400 mt-0.5">{focusedPatient.vitalSigns.bp} <span className="text-[9px] font-normal text-yellow-600">mmHg</span></p>
                    </div>
                    <div className="p-2.5 bg-slate-950/80 border border-slate-900 rounded-xl text-center">
                      <span className="text-[8px] font-mono text-orange-450 block font-bold">RESP RATE</span>
                      <p className="text-xl font-bold font-mono text-orange-450 mt-0.5">{focusedPatient.vitalSigns.rr} <span className="text-[9px] font-normal text-orange-600">/m</span></p>
                    </div>
                    <div className="p-2.5 bg-slate-950/80 border border-slate-900 rounded-xl text-center">
                      <span className="text-[8px] font-mono text-rose-450 block font-bold">BODY TEMP</span>
                      <p className="text-xl font-bold font-mono text-rose-450 mt-0.5">{focusedPatient.vitalSigns.temp} <span className="text-[9px] font-normal text-rose-600">°C</span></p>
                    </div>
                  </div>

                  {/* Active emergency procedures triggers (Visible if patient in arrest/shock) */}
                  {['cardiac-arrest', 'respiratory-arrest', 'septic-shock'].includes(focusedPatient.currentState) && (
                    <div className="p-3.5 border border-critical-red-500 bg-critical-red-500/5 rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 animate-pulse">
                      <div>
                        <span className="text-[9px] font-bold font-mono bg-critical-red-500 text-white px-1.5 py-0.5 rounded tracking-wide uppercase">
                          CRITICAL CODE ALERT
                        </span>
                        <p className="text-xs text-slate-200 mt-1 font-semibold">
                          Patient is in {focusedPatient.currentState.replace(/-/g, ' ').toUpperCase()}. Administer emergency resolvers.
                        </p>
                      </div>
                      <div className="flex gap-2">
                        {focusedPatient.currentState === 'cardiac-arrest' && (
                          <Button variant="danger" size="sm" onClick={() => handlePerformProcedure('defibrillation')} className="text-xs font-bold">
                            Defibrillate (Shock)
                          </Button>
                        )}
                        {focusedPatient.currentState === 'respiratory-arrest' && (
                          <Button variant="danger" size="sm" onClick={() => handlePerformProcedure('intubation')} className="text-xs font-bold">
                            Secure Airway (Intubate)
                          </Button>
                        )}
                        {['septic-shock'].includes(focusedPatient.currentState) && (
                          <Button variant="danger" size="sm" onClick={() => handlePerformProcedure('iv-access')} className="text-xs font-bold">
                            Establish IV Bolus
                          </Button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Workstation Navigation Tabs */}
                  <div className="flex flex-wrap gap-1.5 border-b border-slate-850 pb-2">
                    <button onClick={() => { playBeep(); setActiveTab('intake'); }} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${activeTab === 'intake' ? 'bg-purple-500 text-white' : 'text-slate-400 hover:bg-slate-900'}`}>
                      Intake Summary
                    </button>
                    <button onClick={() => { playBeep(); setActiveTab('interview'); }} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${activeTab === 'interview' ? 'bg-purple-500 text-white' : 'text-slate-400 hover:bg-slate-900'}`}>
                      Interview
                    </button>
                    <button onClick={() => { playBeep(); setActiveTab('exam'); }} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${activeTab === 'exam' ? 'bg-purple-500 text-white' : 'text-slate-400 hover:bg-slate-900'}`}>
                      Exam
                    </button>
                    <button onClick={() => { playBeep(); setActiveTab('labs'); }} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${activeTab === 'labs' ? 'bg-purple-500 text-white' : 'text-slate-400 hover:bg-slate-900'}`}>
                      Labs & Imaging
                    </button>
                    <button onClick={() => { playBeep(); setActiveTab('differential'); }} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${activeTab === 'differential' ? 'bg-purple-500 text-white' : 'text-slate-400 hover:bg-slate-900'}`}>
                      Differential
                    </button>
                    <button onClick={() => { playBeep(); setActiveTab('treatment'); }} className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${activeTab === 'treatment' ? 'bg-purple-500 text-white' : 'text-slate-400 hover:bg-slate-900'}`}>
                      Management
                    </button>
                  </div>

                  {/* Tab Panels */}
                  <div className="min-h-64">
                    
                    {/* INTAKE PANEL */}
                    {activeTab === 'intake' && (
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          <Card className="border-slate-850 bg-slate-950/20">
                            <CardHeader className="pb-1.5"><CardTitle className="text-xs uppercase text-purple-400">Chief Complaint</CardTitle></CardHeader>
                            <CardContent className="text-xs text-slate-300 font-medium leading-relaxed">{focusedCase.chiefComplaint}</CardContent>
                          </Card>
                          <Card className="border-slate-850 bg-slate-950/20">
                            <CardHeader className="pb-1.5"><CardTitle className="text-xs uppercase text-purple-400">Past History Details</CardTitle></CardHeader>
                            <CardContent className="text-xs text-slate-300 leading-relaxed">{focusedCase.historyDetails.pastHistory}</CardContent>
                          </Card>
                        </div>
                        <div className="p-3 border border-slate-850 bg-slate-950/40 rounded-xl text-xs space-y-2">
                          <span className="text-[9px] font-bold font-mono text-slate-450 uppercase block tracking-wider">Comorbidities & Risk Factors</span>
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {focusedCase.comorbidities.length > 0 ? (
                              focusedCase.comorbidities.map((c, i) => (
                                <span key={i} className="px-2 py-0.5 bg-rose-500/10 text-rose-400 border border-rose-500/25 rounded-md font-medium text-[10px]">{c}</span>
                              ))
                            ) : (
                              <span className="text-[10px] text-slate-500 italic">No comorbidities registered.</span>
                            )}
                            {focusedCase.riskFactors.map((r, i) => (
                              <span key={i} className="px-2 py-0.5 bg-slate-800 text-slate-400 rounded-md text-[10px]">{r}</span>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* INTERVIEW PANEL */}
                    {activeTab === 'interview' && (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {/* Suggested question categories */}
                        <div className="md:col-span-1 border border-slate-850 rounded-xl p-3 bg-slate-950/30 space-y-2">
                          <span className="text-[9px] font-bold font-mono text-slate-500 block uppercase tracking-wider mb-2">History Categories</span>
                          <button onClick={() => handleAskQuestion('history_onset', 'Tell me about the onset of your symptoms.')} className="w-full text-left px-3 py-1.5 bg-slate-900 border border-slate-850 hover:bg-slate-850 text-slate-300 rounded-lg text-[11px] truncate block">Onset Timeline</button>
                          <button onClick={() => handleAskQuestion('history_character', 'What does the pain or symptom feel like?')} className="w-full text-left px-3 py-1.5 bg-slate-900 border border-slate-850 hover:bg-slate-850 text-slate-300 rounded-lg text-[11px] truncate block">Symptom Character</button>
                          <button onClick={() => handleAskQuestion('past_medical', 'Do you have any past medical history?')} className="w-full text-left px-3 py-1.5 bg-slate-900 border border-slate-850 hover:bg-slate-850 text-slate-300 rounded-lg text-[11px] truncate block">Past Medical History</button>
                          <button onClick={() => handleAskQuestion('medication_review', 'What medications do you take?')} className="w-full text-left px-3 py-1.5 bg-slate-900 border border-slate-850 hover:bg-slate-850 text-slate-300 rounded-lg text-[11px] truncate block">Medication Review</button>
                          <button onClick={() => handleAskQuestion('family_history', 'Does this run in your family?')} className="w-full text-left px-3 py-1.5 bg-slate-900 border border-slate-850 hover:bg-slate-850 text-slate-300 rounded-lg text-[11px] truncate block">Family History</button>
                          <button onClick={() => handleAskQuestion('social_history', 'Tell me about your lifestyle or social habits.')} className="w-full text-left px-3 py-1.5 bg-slate-900 border border-slate-850 hover:bg-slate-850 text-slate-300 rounded-lg text-[11px] truncate block">Social History</button>
                        </div>

                        {/* Interactive Chat Log */}
                        <div className="md:col-span-2 flex flex-col h-64 border border-slate-850 bg-slate-950/20 rounded-xl relative overflow-hidden">
                          <div className="flex-1 p-3 overflow-y-auto space-y-3">
                            {focusedBed.chatLog.length === 0 ? (
                              <p className="text-xs text-slate-500 italic text-center pt-12">No history logs recorded. Ask a question to commence evaluation.</p>
                            ) : (
                              focusedBed.chatLog.map((msg, i) => (
                                <div key={i} className={`flex flex-col ${msg.sender === 'player' ? 'items-end' : 'items-start'}`}>
                                  <div className={`p-2.5 rounded-xl max-w-[85%] text-xs leading-relaxed ${
                                    msg.sender === 'player' ? 'bg-purple-600 text-white rounded-tr-none' : 'bg-slate-900 text-slate-300 rounded-tl-none border border-slate-850'
                                  }`}>
                                    {msg.text}
                                  </div>
                                  <span className="text-[8px] font-mono text-slate-550 mt-1">{msg.sender === 'player' ? 'Physician' : 'Patient'} • {msg.timestamp}</span>
                                </div>
                              ))
                            )}
                          </div>
                          <form onSubmit={handleAskCustom} className="p-2 border-t border-slate-850 bg-slate-950 flex gap-2">
                            <input value={customQuestion} onChange={(e) => setCustomQuestion(e.target.value)} type="text" placeholder="Type custom question..." className="flex-1 bg-slate-900 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-purple-500" />
                            <Button type="submit" variant="primary" size="sm" className="bg-purple-600 text-white font-bold px-3 py-1">
                              <Send className="h-3.5 w-3.5" />
                            </Button>
                          </form>
                        </div>
                      </div>
                    )}

                    {/* PHYSICAL EXAM PANEL */}
                    {activeTab === 'exam' && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                        {['general', 'cardiovascular', 'respiratory', 'gastrointestinal', 'neurological'].map((cat) => {
                          const examSec = focusedCase.examination[cat as keyof typeof focusedCase.examination] as any;
                          return (
                            <Card key={cat} className="border-slate-850 bg-slate-950/20 p-3.5">
                              <span className="text-[9px] font-bold font-mono text-purple-400 block uppercase tracking-wider mb-2">{cat} examination</span>
                              <div className="space-y-2 text-xs">
                                {Object.keys(examSec).map((secKey) => {
                                  const key = `${cat}_${secKey}`;
                                  const done = focusedBed.performedExams[key];
                                  const details = examSec[secKey] as ExamSubSection;

                                  return (
                                    <div key={secKey} className="border-b border-slate-900 pb-1.5">
                                      <div className="flex justify-between items-center">
                                        <span className="text-slate-400 capitalize">{secKey.replace(/([A-Z])/g, ' $1')}</span>
                                        {!done ? (
                                          <Button variant="outline" size="sm" onClick={() => handlePerformExam(cat, secKey)} className="text-[9px] py-0 px-2 h-5 border-slate-700 text-slate-350">
                                            Examine
                                          </Button>
                                        ) : (
                                          <span className={`text-[9px] font-bold font-mono px-1 rounded ${details.abnormal ? 'bg-critical-red-500/10 text-critical-red-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                                            {details.abnormal ? 'ABNORMAL' : 'NORMAL'}
                                          </span>
                                        )}
                                      </div>
                                      {done && (
                                        <p className="text-[10px] text-slate-300 mt-1 leading-relaxed">{details.finding}</p>
                                      )}
                                    </div>
                                  );
                                })}
                              </div>
                            </Card>
                          );
                        })}
                      </div>
                    )}

                    {/* LABS AND IMAGING PANEL */}
                    {activeTab === 'labs' && (
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                        
                        {/* Order Labs Selector */}
                        <div className="md:col-span-1 border border-slate-850 rounded-xl p-3 bg-slate-950/30 space-y-3.5">
                          <div className="relative">
                            <input value={searchLab} onChange={(e) => setSearchLab(e.target.value)} type="text" placeholder="Search investigations..." className="w-full bg-slate-900 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-purple-500" />
                          </div>
                          
                          <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
                            {INVESTIGATIONS.filter(i => i.name.toLowerCase().includes(searchLab.toLowerCase())).map((i) => {
                              const ordered = focusedBed.orderedInvestigations[i.id];
                              return (
                                <button key={i.id} onClick={() => handleOrderLab(i.id)} disabled={!!ordered} className={`w-full text-left px-2.5 py-1.5 bg-slate-900 border border-slate-850 hover:bg-slate-850 rounded-lg text-[10px] flex justify-between items-center ${ordered ? 'opacity-50 cursor-not-allowed' : ''}`}>
                                  <span className="text-slate-300 font-medium truncate pr-2">{i.name}</span>
                                  <span className="font-mono text-purple-400 font-bold shrink-0">{i.cost}c</span>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Completed / Pending Labs Results list */}
                        <div className="md:col-span-2 space-y-4">
                          <span className="text-[9px] font-bold font-mono text-slate-450 block uppercase tracking-wider">Ordered Telemetry Records</span>
                          
                          {Object.keys(focusedBed.orderedInvestigations).length === 0 ? (
                            <p className="text-xs text-slate-500 italic text-center pt-12">No investigations ordered. Pick tests from the side registry.</p>
                          ) : (
                            <div className="space-y-3">
                              {Object.keys(focusedBed.orderedInvestigations).map((labKey) => {
                                const lab = focusedBed.orderedInvestigations[labKey];
                                const details = INVESTIGATIONS.find(i => i.id === labKey);
                                const result = focusedCase.investigations[labKey] || focusedCase.investigations[details?.name || ''];

                                return (
                                  <Card key={labKey} className="border-slate-850 bg-slate-950/20 p-3 flex flex-col space-y-2">
                                    <div className="flex justify-between items-center">
                                      <h4 className="font-bold text-xs text-slate-200">{details?.name}</h4>
                                      <span className={`text-[9px] font-bold font-mono px-1.5 py-0.5 rounded ${
                                        lab.status === 'completed' ? 'bg-emerald-500/10 text-emerald-400' : 'bg-alert-amber-500/10 text-alert-amber-400 animate-pulse'
                                      }`}>
                                        {lab.status.toUpperCase()}
                                      </span>
                                    </div>
                                    {lab.status === 'completed' && result ? (
                                      <div className="text-xs space-y-1 bg-slate-950 p-2 rounded-lg border border-slate-900 font-mono">
                                        <div className="flex justify-between">
                                          <span className="text-slate-450">Value:</span>
                                          <span className={result.abnormal ? 'text-critical-red-500 font-bold' : 'text-slate-300'}>{result.value || 'Report ready'}</span>
                                        </div>
                                        {result.report && (
                                          <div className="text-[10px] text-slate-400 pt-1.5 border-t border-slate-900 mt-1.5 leading-relaxed font-sans">{result.report}</div>
                                        )}
                                      </div>
                                    ) : (
                                      <p className="text-[10px] text-slate-500 italic font-mono">Analyzing biological specimens... Turnaround timer counting down.</p>
                                    )}
                                  </Card>
                                );
                              })}
                            </div>
                          )}
                        </div>

                      </div>
                    )}

                    {/* DIFFERENTIAL BOARD PANEL */}
                    {activeTab === 'differential' && (
                      <div className="space-y-4">
                        <div className="p-3 border border-slate-850 bg-slate-950/30 rounded-xl text-xs space-y-1">
                          <span className="text-[9px] font-bold font-mono text-slate-450 uppercase block tracking-wider">Working Diagnosis selection</span>
                          <p className="text-slate-500">Pick a primary diagnosis from the expanded database entries to unlock treatment plans.</p>
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 max-h-64 overflow-y-auto pr-1">
                          {DISEASES.map((d) => {
                            const selected = focusedBed.differentialBoard.workingDiagnosisId === d.id;
                            return (
                              <button key={d.id} onClick={() => handleSelectWorkingDiagnosis(d.id)} className={`px-2.5 py-2 text-left rounded-lg text-[10px] font-bold border transition-colors ${
                                selected ? 'bg-purple-600 text-white border-purple-500' : 'bg-slate-900 border-slate-850 hover:bg-slate-850 text-slate-300'
                              }`}>
                                <span className="block truncate">{d.name}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    {/* MANAGEMENT DASHBOARD PANEL */}
                    {activeTab === 'treatment' && (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        
                        {/* Medications and Monitoring */}
                        <div className="space-y-4">
                          <span className="text-[9px] font-bold font-mono text-slate-450 block uppercase tracking-wider">Prescribe Therapeutics</span>
                          <div className="relative">
                            <input value={searchMed} onChange={(e) => setSearchMed(e.target.value)} type="text" placeholder="Search pharmacy database..." className="w-full bg-slate-900 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none focus:border-purple-500" />
                          </div>

                          <div className="grid grid-cols-2 gap-2 max-h-40 overflow-y-auto pr-1">
                            {MEDICATIONS.filter(m => m.name.toLowerCase().includes(searchMed.toLowerCase())).map((m) => {
                              const prescribed = focusedBed.managementPlan.medications.some(pm => pm.medicationId === m.id);
                              return (
                                <button key={m.id} onClick={() => handleToggleMedication(m.id)} className={`px-2 py-1.5 text-left border rounded-lg text-[10px] font-medium transition-all ${
                                  prescribed ? 'bg-purple-600 text-white border-purple-500' : 'bg-slate-900 border-slate-850 hover:bg-slate-850 text-slate-400'
                                }`}>
                                  <span className="block truncate">{m.name}</span>
                                </button>
                              );
                            })}
                          </div>

                          {/* Monitoring continuous ticker */}
                          <div className="p-3 border border-slate-850 bg-slate-950/20 rounded-xl flex items-center justify-between">
                            <div>
                              <h4 className="font-bold text-xs text-slate-200">Continuous Telemetry Monitor</h4>
                              <p className="text-[10px] text-slate-500">Slows patient deterioration speed by 30%.</p>
                            </div>
                            <Button variant={focusedBed.managementPlan.monitoringOrders.includes('continuous') ? 'primary' : 'outline'} size="sm" onClick={handleToggleMonitoring} className="text-xs">
                              {focusedBed.managementPlan.monitoringOrders.includes('continuous') ? 'Active' : 'Start'}
                            </Button>
                          </div>
                        </div>

                        {/* Submission panel */}
                        <div className="space-y-4">
                          <span className="text-[9px] font-bold font-mono text-slate-450 block uppercase tracking-wider">Submit Case Diagnostic Report</span>
                          <Card className="border-slate-850 bg-slate-950/40 p-4 space-y-4">
                            <div className="text-xs">
                              <span className="text-slate-450">Working Diagnosis:</span>
                              <p className="font-bold text-purple-400 mt-1 font-mono text-sm">
                                {focusedBed.differentialBoard.workingDiagnosisId 
                                  ? DISEASES.find(d => d.id === focusedBed.differentialBoard.workingDiagnosisId)?.name 
                                  : 'None Selected (Must select in Differential tab)'}
                              </p>
                            </div>

                            <Button variant="primary" fullWidth disabled={!focusedBed.differentialBoard.workingDiagnosisId} onClick={handleSubmitDiagnosis} className="bg-purple-600 hover:bg-purple-700 text-white font-bold py-2.5 text-xs shadow-md">
                              Discharge & Submit Diagnostics
                            </Button>
                          </Card>

                          {/* Emergency Procedures Drawer */}
                          <div className="space-y-2 border-t border-slate-850 pt-3">
                            <span className="text-[9px] font-bold font-mono text-slate-550 block uppercase tracking-wider">Bedside Procedures</span>
                            <div className="grid grid-cols-2 gap-2">
                              <Button variant="secondary" size="sm" onClick={() => handlePerformProcedure('iv-access')} className="text-xs text-[10px] py-1 justify-start">
                                IV Cannulation
                              </Button>
                              <Button variant="secondary" size="sm" onClick={() => handlePerformProcedure('intubation')} className="text-xs text-[10px] py-1 justify-start">
                                Prep Intubation
                              </Button>
                            </div>
                          </div>
                        </div>

                      </div>
                    )}

                  </div>

                </CardContent>
              </Card>
            ) : (
              <div className="p-12 text-center text-slate-450 italic glass-panel border-slate-850 bg-slate-900/10 rounded-xl">
                No active patient in selected trauma bay. Choose another bay or admit a patient from the EMS backlog queue.
              </div>
            )}

            {/* Shift Audit Logs Drawer */}
            <Card className="border-slate-850 bg-slate-900/10">
              <CardHeader className="pb-2 border-b border-slate-850 flex flex-row items-center space-y-0">
                <Terminal className="h-4.5 w-4.5 text-purple-400 mr-2" />
                <CardTitle className="text-xs font-mono font-bold uppercase tracking-wider">Shift Console Logs</CardTitle>
              </CardHeader>
              <CardContent className="pt-3 max-h-36 overflow-y-auto space-y-1 font-mono text-[10px] text-slate-450 leading-relaxed">
                {run.logs.map((log, index) => (
                  <div key={index} className="border-b border-slate-950/20 pb-0.5">{log}</div>
                ))}
              </CardContent>
            </Card>

            {/* Developer utilities removed from production UI */}

          </div>

        </div>
      )}
    </PageContainer>
  );

  function bedIdToSelected(id: string): boolean {
    return selectedBedId === id;
  }
}
