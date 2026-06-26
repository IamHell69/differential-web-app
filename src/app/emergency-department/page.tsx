'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { 
  Activity, 
  ArrowLeft, 
  ShieldAlert, 
  HeartPulse, 
  Zap,
  Users,
  FileSpreadsheet,
  CheckCircle,
  AlertCircle,
  FileText,
  ActivitySquare
} from 'lucide-react';
import { PageContainer } from '@/components/ui/PageContainer';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { StatusIndicator } from '@/components/ui/StatusIndicator';
import { useSound } from '@/hooks/useSound';
import { EMERGENCY_CASES, EmergencyCase } from '@/lib/emergencyCases';

// ─── Interfaces ──────────────────────────────────────────────────────────────

interface BayPatientState {
  id: 'bay1' | 'bay2' | 'bay3';
  bed: string;
  patientName: string;
  age: number;
  sex: 'Male' | 'Female';
  case: EmergencyCase;
  
  // Bedside discovery
  historyChecked: boolean;
  examChecked: boolean;
  
  // Investigations
  orderedLabs: 'none' | 'ordered' | 'resulted';
  labsTimer: number; // seconds remaining
  orderedCT: 'none' | 'ordered' | 'resulted';
  ctTimer: number; // seconds remaining
  
  // Interventions
  treatments: string[];
  procedures: string[];
  
  // Specialist Referrals
  consultSpecialty: 'cardiology' | 'surgery' | 'neurosurgery' | 'icu' | 'medicine' | null;
  consultTimer: number; // seconds remaining
  consultArrived: boolean;
  consultAccepted: boolean;
  
  // Clinical trajectory
  isResolved: boolean;
  resolutionOutcome: 'transferred' | 'discharged' | 'deceased';
  currentVitals: {
    hr: number;
    bpSys: number;
    bpDia: number;
    rr: number;
    spo2: number;
    temp: number;
    gcs: number;
  };
  rhythmType: 'normal' | 'tachycardia' | 'st-elevation' | 'st-depression' | 'ventricular-fibrillation' | 'flatline';
  
  // Time keeping
  elapsedSeconds: number;
  hasDeteriorated: boolean;
  hasDied: boolean;
  
  timeline: { time: string; event: string }[];
}

// ─── Telemetry Heart ECG wave drawing ────────────────────────────────────

const ECGCanvas: React.FC<{ hr: number; rhythmType: BayPatientState['rhythmType']; critical: boolean }> = ({
  hr,
  rhythmType,
  critical,
}) => {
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

    ctx.fillStyle = '#05080f';
    ctx.fillRect(0, 0, width, height);

    const beatInterval = (60 / Math.max(30, hr)) * 1000;
    let lastBeatTime = Date.now();

    const draw = () => {
      // Fade trailing effect
      ctx.fillStyle = 'rgba(5, 8, 15, 0.08)';
      ctx.fillRect(0, 0, width, height);

      // ECG grid
      ctx.strokeStyle = critical ? 'rgba(239,68,68,0.03)' : 'rgba(16,185,129,0.03)';
      ctx.lineWidth = 0.5;
      for (let i = 0; i < width; i += 20) {
        ctx.beginPath(); ctx.moveTo(i, 0); ctx.lineTo(i, height); ctx.stroke();
      }
      for (let j = 0; j < height; j += 15) {
        ctx.beginPath(); ctx.moveTo(0, j); ctx.lineTo(width, j); ctx.stroke();
      }

      ctx.beginPath();
      ctx.strokeStyle = rhythmType === 'flatline' ? '#64748b' : critical ? '#ef4444' : '#10b981';
      ctx.lineWidth = 1.8;

      const prevX = x;
      x = (x + 2) % width;

      // Clear cursor
      if (x < prevX) {
        ctx.fillStyle = '#05080f';
        ctx.fillRect(0, 0, 14, height);
      } else {
        ctx.fillStyle = '#05080f';
        ctx.fillRect(x, 0, 18, height);
      }

      const now = Date.now();
      const t = now - lastBeatTime;
      let y = height / 2;

      if (rhythmType === 'flatline') {
        y += (Math.random() - 0.5) * 1.2;
      } else if (rhythmType === 'ventricular-fibrillation') {
        y += (Math.random() - 0.5) * 32;
      } else if (rhythmType === 'tachycardia') {
        if (t < 300) {
          if (t < 35)        y -= Math.sin((t / 35) * Math.PI) * 3;
          else if (t < 60)   {}
          else if (t < 80)   y += ((t - 60) / 20) * 5;
          else if (t < 105)  y -= Math.sin(((t - 80) / 25) * Math.PI) * 22;
          else if (t < 135)  y += Math.sin(((t - 105) / 30) * Math.PI) * 7;
          else if (t < 275)  y -= Math.sin(((t - 195) / 80) * Math.PI) * 4;
        } else if (t >= beatInterval) lastBeatTime = now;
      } else if (rhythmType === 'st-elevation') {
        if (t < 400) {
          if (t < 50)        y -= Math.sin((t / 50) * Math.PI) * 3;
          else if (t < 90)   {}
          else if (t < 110)  y += ((t - 90) / 20) * 6;
          else if (t < 140)  y -= Math.sin(((t - 110) / 30) * Math.PI) * 28;
          else if (t < 170)  y += Math.sin(((t - 140) / 30) * Math.PI) * 2;
          else if (t < 280)  { const p = (t - 170) / 110; y -= 8 - Math.sin(p * Math.PI) * 2; }
          else if (t < 380)  y -= 8 + Math.sin(((t - 280) / 100) * Math.PI) * 6;
        } else if (t >= beatInterval) lastBeatTime = now;
      } else if (rhythmType === 'st-depression') {
        if (t < 400) {
          if (t < 50)        y -= Math.sin((t / 50) * Math.PI) * 3;
          else if (t < 90)   {}
          else if (t < 110)  y += ((t - 90) / 20) * 6;
          else if (t < 140)  y -= Math.sin(((t - 110) / 30) * Math.PI) * 26;
          else if (t < 175)  y += Math.sin(((t - 140) / 35) * Math.PI) * 12;
          else if (t < 280)  y += 5;
          else if (t < 380)  y += 5 + Math.sin(((t - 280) / 100) * Math.PI) * 5;
        } else if (t >= beatInterval) lastBeatTime = now;
      } else {
        // Normal sinus
        if (t < 400) {
          if (t < 50)        y -= Math.sin((t / 50) * Math.PI) * 3;
          else if (t < 90)   {}
          else if (t < 110)  y += ((t - 90) / 20) * 6;
          else if (t < 140)  y -= Math.sin(((t - 110) / 30) * Math.PI) * 26;
          else if (t < 180)  y += Math.sin(((t - 140) / 40) * Math.PI) * 8;
          else if (t < 380)  y -= Math.sin(((t - 280) / 100) * Math.PI) * 5;
        } else if (t >= beatInterval) lastBeatTime = now;
      }

      ctx.moveTo(prevX, height / 2);
      ctx.lineTo(x, y);
      ctx.stroke();

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();
    return () => cancelAnimationFrame(animationFrameId);
  }, [hr, rhythmType, critical]);

  return (
    <div className="relative w-full h-20 bg-[#05080f] rounded-xl border border-slate-850 shadow-inner overflow-hidden">
      <canvas ref={canvasRef} width={520} height={80} className="w-full h-full" />
      <div className="absolute top-1.5 left-2.5 flex items-center space-x-1.5 text-[8px] font-bold font-mono tracking-widest select-none pointer-events-none">
        <Activity className={`h-2.5 w-2.5 ${rhythmType === 'flatline' ? 'text-slate-500' : rhythmType === 'ventricular-fibrillation' ? 'text-red-500 animate-pulse' : 'text-emerald-500 animate-pulse-subtle'}`} />
        <span className={rhythmType === 'flatline' ? 'text-slate-400' : critical ? 'text-red-400' : 'text-emerald-400'}>
          ECG LEAD II — {
            rhythmType === 'flatline' ? 'ASYSTOLE / FLATLINE' :
            rhythmType === 'ventricular-fibrillation' ? 'VENTRICULAR FIBRILLATION (ARREST)' :
            rhythmType === 'tachycardia' ? 'TACHYCARDIA' : 
            rhythmType === 'st-elevation' ? 'STEMI PATTERN' : 
            rhythmType === 'st-depression' ? 'NSTEMI / ISCHAEMIA' : 
            'NORMAL SINUS'
          }
        </span>
      </div>
      <div className="absolute top-1.5 right-2.5 text-[8px] font-mono text-slate-500 select-none pointer-events-none">
        25mm/s · 10mm/mV
      </div>
    </div>
  );
};

// ─── Triage Helpers ───────────────────────────────────────────────────────────

function getTriageStatus(bay: BayPatientState) {
  if (bay.isResolved) {
    if (bay.resolutionOutcome === 'deceased') return { status: 'deceased' as const, label: 'Deceased' };
    return { status: 'recovered' as const, label: bay.resolutionOutcome === 'transferred' ? 'Transferred' : 'Discharged' };
  }
  if (bay.hasDied) return { status: 'deceased' as const, label: 'Deceased' };
  if (bay.rhythmType === 'ventricular-fibrillation' || bay.rhythmType === 'flatline') {
    return { status: 'critical' as const, label: 'Cardiac Arrest' };
  }
  if (bay.currentVitals.spo2 < 88 || bay.currentVitals.hr > 130 || bay.currentVitals.bpSys < 85 || bay.currentVitals.gcs < 10) {
    return { status: 'critical' as const, label: 'Critical Alert' };
  }
  if (bay.hasDeteriorated) {
    return { status: 'critical' as const, label: 'Deteriorating' };
  }
  if (bay.treatments.length > 0 || bay.procedures.length > 0) {
    return { status: 'stable' as const, label: 'Stabilizing' };
  }
  return { status: 'stable' as const, label: 'Stable / Evaluating' };
}

// Drifts vitals smoothly
function driftVital(current: number, target: number, rate = 1): number {
  const diff = target - current;
  if (Math.abs(diff) <= rate) return target;
  return current + Math.sign(diff) * rate;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function EmergencyDepartmentPage() {
  const { playBeep, playCodeBlue, playAlert } = useSound();
  const [selectedBay, setSelectedBay] = useState<'bay1' | 'bay2' | 'bay3'>('bay1');

  // Load standard cases
  const stemiCase = EMERGENCY_CASES.find(c => c.conditionId === 'stemi' && c.variant === 'classic') || EMERGENCY_CASES[0];
  const asthmaCase = EMERGENCY_CASES.find(c => c.conditionId === 'asthma' && c.variant === 'classic') || EMERGENCY_CASES[1];
  const strokeCase = EMERGENCY_CASES.find(c => c.conditionId === 'stroke' && c.variant === 'classic') || EMERGENCY_CASES[2];

  // Initialize Bays
  const [bays, setBays] = useState<BayPatientState[]>(() => [
    {
      id: 'bay1',
      bed: 'ER BAY 1',
      patientName: 'Robert Miller',
      age: 62,
      sex: 'Male',
      case: stemiCase,
      historyChecked: false,
      examChecked: false,
      orderedLabs: 'none',
      labsTimer: 0,
      orderedCT: 'none',
      ctTimer: 0,
      treatments: [],
      procedures: [],
      consultSpecialty: null,
      consultTimer: 0,
      consultArrived: false,
      consultAccepted: false,
      isResolved: false,
      resolutionOutcome: 'transferred',
      currentVitals: { ...stemiCase.initialVitals },
      rhythmType: stemiCase.rhythmType,
      elapsedSeconds: 0,
      hasDeteriorated: false,
      hasDied: false,
      timeline: [
        { time: '00:00', event: 'Patient admitted to ER Bay 1. Chief Complaint: Crushing chest pressure.' }
      ]
    },
    {
      id: 'bay2',
      bed: 'ER BAY 2',
      patientName: 'Elena Rostova',
      age: 28,
      sex: 'Female',
      case: asthmaCase,
      historyChecked: false,
      examChecked: false,
      orderedLabs: 'none',
      labsTimer: 0,
      orderedCT: 'none',
      ctTimer: 0,
      treatments: [],
      procedures: [],
      consultSpecialty: null,
      consultTimer: 0,
      consultArrived: false,
      consultAccepted: false,
      isResolved: false,
      resolutionOutcome: 'transferred',
      currentVitals: { ...asthmaCase.initialVitals },
      rhythmType: asthmaCase.rhythmType,
      elapsedSeconds: 0,
      hasDeteriorated: false,
      hasDied: false,
      timeline: [
        { time: '00:00', event: 'Patient admitted to ER Bay 2. Chief Complaint: Severe shortness of breath.' }
      ]
    },
    {
      id: 'bay3',
      bed: 'ER BAY 3',
      patientName: 'Marcus Vance',
      age: 54,
      sex: 'Male',
      case: strokeCase,
      historyChecked: false,
      examChecked: false,
      orderedLabs: 'none',
      labsTimer: 0,
      orderedCT: 'none',
      ctTimer: 0,
      treatments: [],
      procedures: [],
      consultSpecialty: null,
      consultTimer: 0,
      consultArrived: false,
      consultAccepted: false,
      isResolved: false,
      resolutionOutcome: 'transferred',
      currentVitals: { ...strokeCase.initialVitals },
      rhythmType: strokeCase.rhythmType,
      elapsedSeconds: 0,
      hasDeteriorated: false,
      hasDied: false,
      timeline: [
        { time: '00:00', event: 'Patient admitted to ER Bay 3. Chief Complaint: Sudden left-sided motor weakness.' }
      ]
    }
  ]);

  const [activeAlert, setActiveAlert] = useState<string | null>(null);

  // ─── Simulation Ticking Loop ────────────────────────────────────────────────
  useEffect(() => {
    const timer = setInterval(() => {
      setBays(prevBays => {
        return prevBays.map(bay => {
          if (bay.isResolved) return bay;

          const updated = { ...bay };
          updated.elapsedSeconds += 1;

          // Timer Countdown checks
          if (updated.labsTimer > 0) {
            updated.labsTimer -= 1;
            if (updated.labsTimer === 0) {
              updated.orderedLabs = 'resulted';
              updated.timeline = [...updated.timeline, { time: formatSec(updated.elapsedSeconds), event: 'Stat Biochem/Hematology labs reported.' }];
              setTimeout(playBeep, 50);
            }
          }

          if (updated.ctTimer > 0) {
            updated.ctTimer -= 1;
            if (updated.ctTimer === 0) {
              updated.orderedCT = 'resulted';
              updated.timeline = [...updated.timeline, { time: formatSec(updated.elapsedSeconds), event: 'Stat Chest/Head CT Scan finalized.' }];
              setTimeout(playBeep, 50);
            }
          }

          if (updated.consultTimer > 0) {
            updated.consultTimer -= 1;
            if (updated.consultTimer === 0) {
              updated.consultArrived = true;
              updated.timeline = [...updated.timeline, { time: formatSec(updated.elapsedSeconds), event: `${updated.consultSpecialty?.toUpperCase()} specialist arrived in bay.` }];
              
              // Evaluate Case transfer availability
              const isCorrectConsult = updated.consultSpecialty === updated.case.correctConsult;
              const hasCriticalTx = updated.case.correctTreatments.every(t => updated.treatments.includes(t));
              const hasCriticalPx = updated.case.correctProcedures.every(p => updated.procedures.includes(p));

              if (isCorrectConsult && hasCriticalTx && hasCriticalPx) {
                updated.consultAccepted = true;
                updated.timeline = [...updated.timeline, { time: formatSec(updated.elapsedSeconds), event: `Consultant accepted transfer of ${updated.patientName} to inpatient unit.` }];
              } else if (!isCorrectConsult) {
                updated.timeline = [...updated.timeline, { time: formatSec(updated.elapsedSeconds), event: `Consultant declined: "This is a ${updated.case.correctConsult} case. Refer to correct specialty."` }];
                updated.consultSpecialty = null;
                updated.consultArrived = false;
              } else {
                updated.timeline = [...updated.timeline, { time: formatSec(updated.elapsedSeconds), event: `Consultant: "Stabilize patient first (Aspirin/Oxygen/IV Access as required) before transport."` }];
              }
              setTimeout(playAlert, 50);
            }
          }

          // Check Deterioration & Mortality
          const criticalTx = updated.case.correctTreatments;
          const criticalPx = updated.case.correctProcedures;
          const hasReceivedTx = criticalTx.some(t => updated.treatments.includes(t)) || criticalPx.some(p => updated.procedures.includes(p));
          const hasFullRescue = criticalTx.every(t => updated.treatments.includes(t)) && criticalPx.every(p => updated.procedures.includes(p));

          // 1. Organic Deterioration Check
          if (updated.elapsedSeconds >= updated.case.deteriorationMinutes && !updated.hasDeteriorated && !hasFullRescue) {
            updated.hasDeteriorated = true;
            updated.rhythmType = updated.case.deteriorationRhythm;
            updated.timeline = [...updated.timeline, { time: formatSec(updated.elapsedSeconds), event: `CRITICAL ALERT: Patient deteriorated. ${updated.case.deteriorationAlert}` }];
            setActiveAlert(`${updated.bed}: ${updated.patientName} has deteriorated!`);
            setTimeout(playAlert, 50);
          }

          // 2. Cardiac Arrest / Death Check
          if (updated.elapsedSeconds >= updated.case.mortalityMinutes && !updated.hasDied && !hasFullRescue) {
            updated.hasDied = true;
            updated.rhythmType = 'flatline';
            updated.currentVitals = { hr: 0, bpSys: 0, bpDia: 0, rr: 0, spo2: 0, temp: 37, gcs: 3 };
            updated.isResolved = true;
            updated.resolutionOutcome = 'deceased';
            updated.timeline = [...updated.timeline, { time: formatSec(updated.elapsedSeconds), event: `FATAL CODE BLUE: ${updated.case.mortalityAlert}` }];
            setActiveAlert(`${updated.bed}: ${updated.patientName} has died.`);
            setTimeout(playCodeBlue, 50);
            return updated;
          }

          // Drift Vital Signs towards Target
          let targetVitals = { ...updated.case.initialVitals };
          if (updated.hasDied) {
            targetVitals = { hr: 0, bpSys: 0, bpDia: 0, rr: 0, spo2: 0, temp: 37, gcs: 3 };
          } else if (hasFullRescue) {
            // Stabilized - drift back to normal reference ranges
            targetVitals = { hr: 72, bpSys: 120, bpDia: 80, rr: 14, spo2: 99, temp: 37.0, gcs: 15 };
            if (updated.rhythmType !== 'normal') updated.rhythmType = 'normal';
          } else if (updated.hasDeteriorated) {
            targetVitals = {
              hr: updated.case.deteriorationVitals.hr,
              bpSys: updated.case.deteriorationVitals.bpSys,
              bpDia: updated.case.deteriorationVitals.bpDia,
              rr: updated.case.deteriorationVitals.rr,
              spo2: updated.case.deteriorationVitals.spo2,
              temp: updated.case.deteriorationVitals.temp,
              gcs: updated.case.deteriorationVitals.gcs,
            };
          }

          // Jitter and Drift logic
          const jitterHR = Math.floor(Math.random() * 3) - 1;
          const jitterSpo2 = Math.floor(Math.random() * 3) - 1;
          const jitterSys = Math.floor(Math.random() * 3) - 1;
          const jitterRR = Math.floor(Math.random() * 3) - 1;

          updated.currentVitals = {
            hr: updated.hasDied ? 0 : Math.max(30, Math.min(220, driftVital(updated.currentVitals.hr, targetVitals.hr, 2) + (updated.elapsedSeconds % 3 === 0 ? jitterHR : 0))),
            spo2: updated.hasDied ? 0 : Math.max(50, Math.min(100, driftVital(updated.currentVitals.spo2, targetVitals.spo2, 1) + (updated.elapsedSeconds % 4 === 0 ? jitterSpo2 : 0))),
            bpSys: updated.hasDied ? 0 : Math.max(50, Math.min(220, driftVital(updated.currentVitals.bpSys, targetVitals.bpSys, 2) + (updated.elapsedSeconds % 5 === 0 ? jitterSys : 0))),
            bpDia: updated.hasDied ? 0 : Math.max(30, Math.min(130, driftVital(updated.currentVitals.bpDia, targetVitals.bpDia, 1))),
            rr: updated.hasDied ? 0 : Math.max(4, Math.min(45, driftVital(updated.currentVitals.rr, targetVitals.rr, 1) + (updated.elapsedSeconds % 6 === 0 ? jitterRR : 0))),
            temp: targetVitals.temp,
            gcs: targetVitals.gcs
          };

          return updated;
        });
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const currentPatient = bays.find(b => b.id === selectedBay)!;
  const triage = getTriageStatus(currentPatient);
  const isBayAbnormal = triage.status === 'critical';

  // Format MM:SS for timeline
  function formatSec(seconds: number): string {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  }

  // ─── Actions ────────────────────────────────────────────────────────────────

  const performBedsideCheck = (type: 'history' | 'exam') => {
    playBeep();
    setBays(prev => prev.map(bay => {
      if (bay.id !== selectedBay) return bay;
      const updated = { ...bay };
      if (type === 'history') {
        updated.historyChecked = true;
        updated.timeline = [...updated.timeline, { time: formatSec(updated.elapsedSeconds), event: 'Conducted bedside patient history check.' }];
      } else {
        updated.examChecked = true;
        updated.timeline = [...updated.timeline, { time: formatSec(updated.elapsedSeconds), event: 'Completed physical auscultation & exam checks.' }];
      }
      return updated;
    }));
  };

  const orderDiagnostic = (type: 'labs' | 'ct') => {
    playBeep();
    setBays(prev => prev.map(bay => {
      if (bay.id !== selectedBay) return bay;
      if (type === 'labs' && bay.orderedLabs !== 'none') return bay;
      if (type === 'ct' && bay.orderedCT !== 'none') return bay;

      const updated = { ...bay };
      if (type === 'labs') {
        updated.orderedLabs = 'ordered';
        updated.labsTimer = 20; // 20s countdown
        updated.timeline = [...updated.timeline, { time: formatSec(updated.elapsedSeconds), event: 'Ordered emergency stat laboratory profiles (20s queue).' }];
      } else {
        updated.orderedCT = 'ordered';
        updated.ctTimer = 30; // 30s countdown
        updated.timeline = [...updated.timeline, { time: formatSec(updated.elapsedSeconds), event: 'Ordered emergency stat Chest/Head CT Angiography (30s queue).' }];
      }
      return updated;
    }));
  };

  const administerIntervention = (action: string) => {
    playAlert();
    setBays(prev => prev.map(bay => {
      if (bay.id !== selectedBay) return bay;
      const updated = { ...bay };

      if (action === 'oxygen') {
        if (updated.treatments.includes('oxygen')) return bay;
        updated.treatments = [...updated.treatments, 'oxygen'];
        updated.currentVitals.spo2 = Math.min(100, updated.currentVitals.spo2 + 8);
        updated.timeline = [...updated.timeline, { time: formatSec(updated.elapsedSeconds), event: 'Administered supplemental high-flow Oxygen therapy.' }];
      } else if (action === 'fluids') {
        if (updated.treatments.includes('fluids')) return bay;
        updated.treatments = [...updated.treatments, 'fluids'];
        updated.currentVitals.bpSys = Math.min(140, updated.currentVitals.bpSys + 18);
        updated.currentVitals.bpDia = Math.min(90, updated.currentVitals.bpDia + 10);
        updated.timeline = [...updated.timeline, { time: formatSec(updated.elapsedSeconds), event: 'Initiated active crystalloid fluid resuscitation.' }];
      } else if (action === 'iv-access') {
        if (updated.procedures.includes('iv-access')) return bay;
        updated.procedures = [...updated.procedures, 'iv-access'];
        updated.timeline = [...updated.timeline, { time: formatSec(updated.elapsedSeconds), event: 'Established dual large-bore IV peripheral lines.' }];
      } else if (action === 'intubation') {
        if (updated.procedures.includes('intubation')) return bay;
        updated.procedures = [...updated.procedures, 'intubation'];
        updated.currentVitals.spo2 = Math.max(98, updated.currentVitals.spo2);
        updated.timeline = [...updated.timeline, { time: formatSec(updated.elapsedSeconds), event: 'Endotracheal intubation executed. Mechanical air support active.' }];
      } else if (action === 'defibrillate') {
        updated.procedures = [...updated.procedures, 'defibrillation'];
        if (updated.rhythmType === 'ventricular-fibrillation') {
          updated.rhythmType = 'tachycardia';
          updated.currentVitals = { hr: 110, bpSys: 95, bpDia: 60, rr: 18, spo2: 92, temp: 37, gcs: 9 };
          updated.timeline = [...updated.timeline, { time: formatSec(updated.elapsedSeconds), event: 'Shock delivered: 200J Biphasic. VF resolved. Pulse restored.' }];
        } else {
          updated.timeline = [...updated.timeline, { time: formatSec(updated.elapsedSeconds), event: 'Defibrillator shock delivered. No rhythm change.' }];
        }
      } else if (action === 'aspirin') {
        if (updated.treatments.includes('aspirin')) return bay;
        updated.treatments = [...updated.treatments, 'aspirin'];
        updated.timeline = [...updated.timeline, { time: formatSec(updated.elapsedSeconds), event: 'Administered oral loading dose of Aspirin (300mg).' }];
      } else if (action === 'anticoagulant') {
        if (updated.treatments.includes('anticoagulant')) return bay;
        updated.treatments = [...updated.treatments, 'anticoagulant'];
        updated.timeline = [...updated.timeline, { time: formatSec(updated.elapsedSeconds), event: 'Administered therapeutic low molecular weight Heparin.' }];
      } else if (action === 'chest-tube') {
        if (updated.procedures.includes('chest-tube')) return bay;
        updated.procedures = [...updated.procedures, 'chest-tube'];
        updated.currentVitals.spo2 = Math.min(100, updated.currentVitals.spo2 + 12);
        updated.currentVitals.bpSys = Math.min(140, updated.currentVitals.bpSys + 15);
        updated.timeline = [...updated.timeline, { time: formatSec(updated.elapsedSeconds), event: 'Inserted emergency chest thoracostomy tube. Tension decompressed.' }];
      }

      return updated;
    }));
  };

  const consultSpecialist = (spec: 'cardiology' | 'surgery' | 'neurosurgery' | 'icu' | 'medicine') => {
    playBeep();
    setBays(prev => prev.map(bay => {
      if (bay.id !== selectedBay) return bay;
      if (bay.consultSpecialty !== null) return bay;

      const updated = { ...bay };
      updated.consultSpecialty = spec;
      updated.consultTimer = 40; // 40 seconds countdown
      updated.timeline = [...updated.timeline, { time: formatSec(updated.elapsedSeconds), event: `Requested emergency ${spec.toUpperCase()} consultation (40s queue).` }];
      return updated;
    }));
  };

  const transferPatient = () => {
    playBeep();
    setBays(prev => prev.map(bay => {
      if (bay.id !== selectedBay) return bay;
      const updated = { ...bay };
      updated.isResolved = true;
      updated.resolutionOutcome = 'transferred';
      updated.timeline = [...updated.timeline, { time: formatSec(updated.elapsedSeconds), event: `SUCCESS: Handed over care. Transferred to inpatient ${updated.consultSpecialty} ward.` }];
      return updated;
    }));
  };

  // Switch bay tabs
  const handleBaySwitch = (bayId: 'bay1' | 'bay2' | 'bay3') => {
    playBeep();
    setSelectedBay(bayId);
  };

  const isShiftComplete = bays.every(b => b.isResolved);
  const totalSurvived = bays.filter(b => b.isResolved && b.resolutionOutcome !== 'deceased').length;

  return (
    <PageContainer>
      {/* Triage Alert Header */}
      <SectionHeader
        title="Emergency Triage Station"
        description="Monitor active trauma bays. React to dynamic vital changes and deploy emergency procedures immediately."
        action={
          <div className="flex items-center space-x-2">
            <Link href="/dashboard">
              <Button variant="secondary" size="sm" onClick={playBeep}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Dashboard
              </Button>
            </Link>
          </div>
        }
      />

      {/* Flashing Red Notifications Banner */}
      {activeAlert && (
        <div className="mb-6 p-4 rounded-xl border border-critical-red-200 bg-critical-red-500/10 dark:bg-critical-red-950/20 dark:border-critical-red-900/50 flex items-center justify-between animate-pulse">
          <div className="flex items-center space-x-3 text-red-650 dark:text-red-400">
            <ShieldAlert className="h-5 w-5 text-red-500 shrink-0" />
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wider">ACTIVE EMERGENCY DEPARTMENT WARNING ALERT</h2>
              <p className="text-xs mt-0.5 font-medium leading-tight text-slate-400">{activeAlert}</p>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={() => setActiveAlert(null)} className="border-red-500/20 text-red-400 text-xs">
            Acknowledge
          </Button>
        </div>
      )}

      {/* Main Game complete screen */}
      {isShiftComplete && (
        <Card className="mb-6 border-emerald-500/30 bg-slate-900/70 backdrop-blur text-slate-100 p-6 text-center shadow-xl border relative overflow-hidden">
          <CheckCircle className="h-12 w-12 text-emerald-400 mx-auto animate-bounce-subtle mb-3" />
          <h2 className="text-xl font-bold tracking-tight">Shift Telemetry Report Finalized</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-lg mx-auto leading-relaxed">
            All active bays have been resolved. The emergency duty cycle is complete. Handover logs submitted for career XP telemetry grading.
          </p>
          <div className="mt-4 flex justify-center space-x-4">
            <div className="bg-slate-950 px-4 py-2 rounded-xl border border-slate-850">
              <span className="text-[9px] block text-slate-500 uppercase font-mono font-bold">TOTAL BAY ADMISSIONS</span>
              <span className="text-xl font-bold font-mono text-slate-100">3 / 3</span>
            </div>
            <div className="bg-slate-950 px-4 py-2 rounded-xl border border-slate-850">
              <span className="text-[9px] block text-slate-500 uppercase font-mono font-bold">SURVIVED & TRANSFERRED</span>
              <span className="text-xl font-bold font-mono text-emerald-400">{totalSurvived} / 3</span>
            </div>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

        {/* Multi-patient Triage Bays (Left Column) */}
        <div className="lg:col-span-1 space-y-4">
          <h2 className="text-xs font-bold font-mono text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center">
            <Users className="h-4 w-4 mr-1.5" />
            Admitted Trauma Bays
          </h2>

          {bays.map((bay) => {
            const bayTriage = getTriageStatus(bay);
            const isCritical = bayTriage.status === 'critical';
            const isDeceased = bayTriage.status === 'deceased';
            return (
              <button
                key={bay.id}
                onClick={() => handleBaySwitch(bay.id)}
                className={`w-full text-left transition-all ${selectedBay === bay.id ? 'scale-[1.02]' : 'hover:scale-[1.01]'}`}
              >
                <Card className={`p-4 border transition-all duration-300 ${
                  selectedBay === bay.id
                    ? isCritical
                      ? 'border-critical-red-500 ring-2 ring-critical-red-500/20'
                      : 'border-medical-blue-500 ring-2 ring-medical-blue-500/10'
                    : isCritical
                      ? 'border-critical-red-500/50'
                      : isDeceased
                        ? 'border-slate-300 dark:border-slate-800'
                        : 'border-slate-200/80 dark:border-hospital-dark-border'
                } ${
                  isCritical
                    ? 'bg-critical-red-500/[0.05] dark:bg-critical-red-500/[0.03] animate-pulse'
                    : isDeceased
                      ? 'bg-slate-50 dark:bg-slate-900/60 opacity-60'
                      : 'bg-white dark:bg-hospital-dark-card'
                }`}>
                  <div className="flex justify-between items-center">
                    <span className="text-[9px] font-mono font-bold text-slate-400 uppercase">
                      {bay.bed}
                    </span>
                    <StatusIndicator status={bayTriage.status} label={bayTriage.label} />
                  </div>
                  <h3 className="font-bold text-slate-800 dark:text-slate-200 mt-2">{bay.patientName}</h3>
                  <p className="text-xs text-slate-550 dark:text-slate-450 mt-0.5 font-medium truncate leading-tight">
                    {bay.case.complaint}
                  </p>
                  
                  {bayTriage.status === 'deceased' ? (
                    <div className="text-[10px] font-mono font-bold text-red-500 mt-3 pt-2 border-t border-slate-100 dark:border-hospital-dark-border/40 text-center">
                      CRITICAL FAILURE — DECEASED
                    </div>
                  ) : bay.isResolved ? (
                    <div className="text-[10px] font-mono font-bold text-emerald-500 mt-3 pt-2 border-t border-slate-100 dark:border-hospital-dark-border/40 text-center">
                      CASE RESOLVED — DISPOSITION ACCEPTED
                    </div>
                  ) : (
                    <div className="grid grid-cols-3 gap-1 border-t border-slate-100 dark:border-hospital-dark-border/40 mt-3 pt-2 text-[10px] font-mono">
                      <div>
                        <span className="text-slate-450">SPO2</span>
                        <p className={`font-bold mt-0.5 ${bay.currentVitals.spo2 < 92 ? 'text-critical-red-500 animate-pulse' : 'text-slate-650 dark:text-slate-350'}`}>
                          {bay.currentVitals.spo2}%
                        </p>
                      </div>
                      <div>
                        <span className="text-slate-450">HR</span>
                        <p className={`font-bold mt-0.5 ${bay.currentVitals.hr > 120 || bay.currentVitals.hr < 50 ? 'text-amber-500' : 'text-slate-650 dark:text-slate-350'}`}>
                          {bay.currentVitals.hr}
                        </p>
                      </div>
                      <div>
                        <span className="text-slate-450">BP</span>
                        <p className={`font-bold mt-0.5 ${bay.currentVitals.bpSys < 90 ? 'text-critical-red-500' : 'text-slate-650 dark:text-slate-350'}`}>
                          {bay.currentVitals.bpSys}/{bay.currentVitals.bpDia}
                        </p>
                      </div>
                    </div>
                  )}
                </Card>
              </button>
            );
          })}
        </div>

        {/* Selected Patient vital Monitor Station (Center columns) */}
        <div className="lg:col-span-2 space-y-6">

          {/* Main Triage Monitor Desk */}
          <Card className={`border shadow-sm overflow-hidden transition-all duration-500 bg-[#05080f]/90 ${
            triage.status === 'critical' 
              ? 'border-critical-red-500/40 dark:border-critical-red-600/40 shadow-[0_0_20px_rgba(239,68,68,0.12)]'
              : 'border-slate-200/80 dark:border-hospital-dark-border'
          }`}>
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-hospital-dark-border/40 flex flex-row items-center justify-between space-y-0">
              <div>
                <CardTitle className="text-base flex items-center text-slate-100">
                  <HeartPulse className={`h-5 w-5 mr-1.5 ${triage.status === 'critical' ? 'text-critical-red-500 animate-pulse' : 'text-medical-blue-500 animate-pulse-subtle'}`} />
                  ICU Vital Signs Monitor
                </CardTitle>
                <CardDescription className="text-slate-400 text-xs">
                  Live telemetry feed for <strong>{currentPatient.patientName}</strong> — polling active in real time
                </CardDescription>
              </div>
              <span className="text-[10px] font-mono font-bold bg-slate-800 text-slate-300 px-2 py-0.5 rounded">
                {currentPatient.bed}
              </span>
            </CardHeader>
            <CardContent className="pt-4 space-y-5">

              {/* Live Vitals Dashboard — 4 cards */}
              <div className="grid grid-cols-4 gap-3 text-slate-100">
                <div className="p-3.5 bg-slate-900/60 border border-slate-850 rounded-xl text-center shadow-inner">
                  <span className="text-[8px] font-mono text-emerald-500 block uppercase font-bold">HEART RATE</span>
                  <p className={`text-2xl font-bold font-mono tracking-tight mt-1 ${currentPatient.currentVitals.hr > 120 || currentPatient.currentVitals.hr < 50 ? 'text-amber-400 animate-pulse' : 'text-emerald-400'}`}>
                    {currentPatient.currentVitals.hr}
                  </p>
                  <span className="text-[8px] font-mono text-emerald-600 block">bpm</span>
                </div>

                <div className="p-3.5 bg-slate-900/60 border border-slate-850 rounded-xl text-center shadow-inner">
                  <span className="text-[8px] font-mono text-cyan-400 block uppercase font-bold">OXYGEN SAT</span>
                  <p className={`text-2xl font-bold font-mono tracking-tight mt-1 ${currentPatient.currentVitals.spo2 < 92 ? 'text-critical-red-500 animate-pulse' : 'text-cyan-400'}`}>
                    {currentPatient.currentVitals.spo2}%
                  </p>
                  <span className="text-[8px] font-mono text-cyan-500 block">SpO2</span>
                </div>

                <div className="p-3.5 bg-slate-900/60 border border-slate-850 rounded-xl text-center shadow-inner">
                  <span className="text-[8px] font-mono text-yellow-500 block uppercase font-bold">BLOOD PRESSURE</span>
                  <p className={`text-lg font-bold font-mono tracking-tight mt-1 ${currentPatient.currentVitals.bpSys < 90 ? 'text-critical-red-500 animate-pulse' : 'text-yellow-400'}`}>
                    {currentPatient.currentVitals.bpSys}/{currentPatient.currentVitals.bpDia}
                  </p>
                  <span className="text-[8px] font-mono text-yellow-600 block">mmHg</span>
                </div>

                <div className="p-3.5 bg-slate-900/60 border border-slate-850 rounded-xl text-center shadow-inner">
                  <span className="text-[8px] font-mono text-pink-400 block uppercase font-bold">RESP RATE</span>
                  <p className={`text-2xl font-bold font-mono tracking-tight mt-1 ${currentPatient.currentVitals.rr > 25 ? 'text-critical-red-500 animate-pulse' : 'text-pink-400'}`}>
                    {currentPatient.currentVitals.rr}
                  </p>
                  <span className="text-[8px] font-mono text-pink-600 block">/min</span>
                </div>
              </div>

              {/* Live ECG Canvas */}
              <ECGCanvas
                hr={currentPatient.currentVitals.hr}
                rhythmType={currentPatient.rhythmType}
                critical={triage.status === 'critical'}
              />

              {/* Rapid Response Actions */}
              <div className="space-y-2 border-t border-slate-800/80 pt-4">
                <h3 className="text-xs font-bold text-slate-350">
                  Rapid Response Interventions
                </h3>
                {currentPatient.isResolved ? (
                  <p className="text-xs text-slate-400 italic">No interventions needed — patient resolved.</p>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Button 
                      variant="danger" 
                      size="sm" 
                      onClick={() => administerIntervention('oxygen')} 
                      className="text-xs font-bold"
                      disabled={currentPatient.treatments.includes('oxygen')}
                    >
                      Administer High-Flow O2
                    </Button>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      onClick={() => administerIntervention('defibrillate')} 
                      className="text-xs font-bold border-critical-red-500 text-critical-red-500 hover:bg-critical-red-500/10"
                    >
                      Defibrillate (VF Protocol)
                    </Button>
                    <Button 
                      variant="secondary" 
                      size="sm" 
                      onClick={() => administerIntervention('iv-access')} 
                      className="text-xs font-semibold"
                      disabled={currentPatient.procedures.includes('iv-access')}
                    >
                      Establish Large-Bore IV
                    </Button>
                    <Button 
                      variant="secondary" 
                      size="sm" 
                      onClick={() => administerIntervention('intubation')} 
                      className="text-xs font-semibold"
                      disabled={currentPatient.procedures.includes('intubation')}
                    >
                      Prepare Intubation Kit
                    </Button>
                  </div>
                )}
              </div>

            </CardContent>
          </Card>

          {/* Standard Triage Case Controls */}
          <Card className="border-slate-200/80 dark:border-hospital-dark-border">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-hospital-dark-border flex justify-between flex-row items-center space-y-0">
              <div>
                <CardTitle className="text-base flex items-center">
                  <FileSpreadsheet className="h-5 w-5 mr-1.5 text-medical-blue-500" />
                  Clinical Case Workstation
                </CardTitle>
                <CardDescription className="text-xs text-slate-455">Order tests, ask questions, or review bedside parameters.</CardDescription>
              </div>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              
              {currentPatient.isResolved ? (
                <p className="text-xs text-slate-400 italic">Workstation offline — patient resolved.</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  <Button variant="outline" size="sm" onClick={() => performBedsideCheck('history')} className="text-xs">
                    Ask Patient Questions
                  </Button>
                  <Button variant="outline" size="sm" onClick={() => performBedsideCheck('exam')} className="text-xs">
                    Perform Exam Checks
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => orderDiagnostic('labs')} 
                    className="text-xs" 
                    disabled={currentPatient.orderedLabs !== 'none'}
                  >
                    {currentPatient.orderedLabs === 'ordered' ? `Labs Pending: ${currentPatient.labsTimer}s` : currentPatient.orderedLabs === 'resulted' ? 'Labs Reported ✓' : 'Order Stat Labs'}
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => orderDiagnostic('ct')} 
                    className="text-xs" 
                    disabled={currentPatient.orderedCT !== 'none'}
                  >
                    {currentPatient.orderedCT === 'ordered' ? `CT Pending: ${currentPatient.ctTimer}s` : currentPatient.orderedCT === 'resulted' ? 'CT Report Finalized ✓' : 'Request CT Angiography'}
                  </Button>
                </div>
              )}

              {/* Unique disease actions if chest pain or dyspnea */}
              {!currentPatient.isResolved && currentPatient.case.conditionId === 'stemi' && (
                <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-850 space-y-2">
                  <span className="text-[9px] font-bold font-mono text-slate-500 uppercase tracking-widest block">Stat Cardiac Treatments:</span>
                  <div className="flex gap-2">
                    <Button variant="secondary" size="sm" onClick={() => administerIntervention('aspirin')} disabled={currentPatient.treatments.includes('aspirin')} className="text-[10px] font-mono">
                      Administer Aspirin 300mg
                    </Button>
                    <Button variant="secondary" size="sm" onClick={() => administerIntervention('anticoagulant')} disabled={currentPatient.treatments.includes('anticoagulant')} className="text-[10px] font-mono">
                      Administer LMWH Heparin
                    </Button>
                  </div>
                </div>
              )}

              {!currentPatient.isResolved && currentPatient.case.conditionId === 'pneumothorax' && (
                <div className="p-3.5 bg-slate-950 rounded-xl border border-slate-850 space-y-2">
                  <span className="text-[9px] font-bold font-mono text-slate-500 uppercase tracking-widest block">Stat Chest Procedures:</span>
                  <Button variant="secondary" size="sm" onClick={() => administerIntervention('chest-tube')} disabled={currentPatient.procedures.includes('chest-tube')} className="text-[10px] font-mono">
                    Perform Needle Decompression / Chest Tube
                  </Button>
                </div>
              )}

              {/* Diagnostic results panels */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
                {currentPatient.historyChecked && (
                  <div className="p-3.5 bg-slate-950 border border-slate-850 rounded-xl text-xs text-slate-350 leading-normal">
                    <span className="font-bold text-indigo-400 block border-b border-slate-800 pb-1 uppercase font-mono mb-1 text-[9px]">Patient History:</span>
                    <p className="mt-1">{currentPatient.case.history}</p>
                  </div>
                )}

                {currentPatient.examChecked && (
                  <div className="p-3.5 bg-slate-950 border border-slate-850 rounded-xl text-xs text-slate-355 leading-normal">
                    <span className="font-bold text-teal-400 block border-b border-slate-800 pb-1 uppercase font-mono mb-1 text-[9px]">Physical Exam:</span>
                    <p className="mt-1">{currentPatient.case.physicalExam}</p>
                  </div>
                )}

                {currentPatient.orderedLabs === 'resulted' && (
                  <div className="p-3.5 bg-slate-950 border border-slate-850 rounded-xl font-mono text-[10px] text-slate-350 leading-normal">
                    <span className="font-bold text-sky-400 block border-b border-slate-800 pb-1 uppercase text-[9px] mb-1.5">Stat Labs Report:</span>
                    {currentPatient.case.labsResult.map((res, i) => (
                      <div key={i} className="flex justify-between border-b border-slate-900 py-0.5">
                        <span>{res.split(':')[0]}:</span>
                        <span className="font-bold text-slate-100">{res.split(':')[1]}</span>
                      </div>
                    ))}
                  </div>
                )}

                {currentPatient.orderedCT === 'resulted' && (
                  <div className="p-3.5 bg-slate-950 border border-slate-850 rounded-xl font-mono text-[10px] text-slate-350 leading-normal">
                    <span className="font-bold text-amber-500 block border-b border-slate-800 pb-1 uppercase text-[9px] mb-1.5">CT Diagnostics:</span>
                    <p className="mt-1 leading-relaxed text-slate-100">{currentPatient.case.ctResult}</p>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Laboratory & Referrals Status (Right Column) */}
        <div className="lg:col-span-1 space-y-6">

          {/* Department Status */}
          <Card className="border-slate-200 dark:border-hospital-dark-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Department Status</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 pt-2 text-xs">
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-hospital-dark-border pb-2.5">
                <span className="text-slate-450 dark:text-slate-500">Active Trauma:</span>
                <span className="font-mono text-critical-red-500 font-bold">Red Shift</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-hospital-dark-border pb-2.5">
                <span className="text-slate-450 dark:text-slate-500">Stat Labs Queue:</span>
                <span className="font-mono text-emerald-500 font-bold">20s resulting time</span>
              </div>
              <div className="flex justify-between items-center border-b border-slate-100 dark:border-hospital-dark-border pb-2.5">
                <span className="text-slate-450 dark:text-slate-500">CT Imaging Queue:</span>
                <span className="font-mono text-amber-500 font-bold">30s scanning delay</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-450 dark:text-slate-500">Telemetry Feed:</span>
                <span className="font-mono text-emerald-500 flex items-center gap-1 font-bold">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse inline-block" />
                  Live (1s)
                </span>
              </div>
            </CardContent>
          </Card>

          {/* Emergency Specialty Referrals Cabinet */}
          <Card className="border-slate-200 dark:border-hospital-dark-border bg-gradient-to-b from-teal-500/5 to-transparent">
            <CardHeader className="pb-3">
              <div className="flex items-center space-x-2 text-slate-800 dark:text-slate-200">
                <ShieldAlert className="h-5 w-5 text-teal-500" />
                <CardTitle className="text-base">Specialty Referrals</CardTitle>
              </div>
              <CardDescription className="text-slate-400 text-xs">Request emergency specialist consultations.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <p className="text-xs text-slate-400 leading-relaxed mb-1.5">
                Consult a specialist once you diagnose the case. Stabilize the patient to transfer.
              </p>
              
              {currentPatient.isResolved ? (
                <div className="p-3 bg-emerald-950/20 border border-emerald-500/20 rounded-xl text-center text-xs text-emerald-400 font-bold flex items-center justify-center gap-1.5">
                  <CheckCircle className="h-4 w-4" />
                  Bay Handed Over Successfully
                </div>
              ) : (
                <div className="space-y-2">
                  <Button 
                    variant="outline" 
                    size="sm" 
                    fullWidth 
                    onClick={() => consultSpecialist('cardiology')} 
                    className="text-xs font-semibold justify-start text-left"
                    disabled={currentPatient.consultSpecialty !== null}
                  >
                    {currentPatient.consultSpecialty === 'cardiology' ? (currentPatient.consultArrived ? 'Cardiologist Onsite ✓' : `Cardiology Arriving: ${currentPatient.consultTimer}s`) : 'Request Cardiology Consult'}
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    fullWidth 
                    onClick={() => consultSpecialist('surgery')} 
                    className="text-xs font-semibold justify-start text-left"
                    disabled={currentPatient.consultSpecialty !== null}
                  >
                    {currentPatient.consultSpecialty === 'surgery' ? (currentPatient.consultArrived ? 'Surgeon Onsite ✓' : `Surgery Arriving: ${currentPatient.consultTimer}s`) : 'Request General Surgery Consult'}
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    fullWidth 
                    onClick={() => consultSpecialist('neurosurgery')} 
                    className="text-xs font-semibold justify-start text-left"
                    disabled={currentPatient.consultSpecialty !== null}
                  >
                    {currentPatient.consultSpecialty === 'neurosurgery' ? (currentPatient.consultArrived ? 'Neurosurgeon Onsite ✓' : `Neurosurgery Arriving: ${currentPatient.consultTimer}s`) : 'Request Neurosurgery Consult'}
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    fullWidth 
                    onClick={() => consultSpecialist('icu')} 
                    className="text-xs font-semibold justify-start text-left"
                    disabled={currentPatient.consultSpecialty !== null}
                  >
                    {currentPatient.consultSpecialty === 'icu' ? (currentPatient.consultArrived ? 'Intensivist Onsite ✓' : `ICU Arriving: ${currentPatient.consultTimer}s`) : 'Request ICU/Critical Care Consult'}
                  </Button>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    fullWidth 
                    onClick={() => consultSpecialist('medicine')} 
                    className="text-xs font-semibold justify-start text-left"
                    disabled={currentPatient.consultSpecialty !== null}
                  >
                    {currentPatient.consultSpecialty === 'medicine' ? (currentPatient.consultArrived ? 'Internist Onsite ✓' : `Medicine Arriving: ${currentPatient.consultTimer}s`) : 'Request Internal Medicine Consult'}
                  </Button>

                  {/* Transfer Patient Button */}
                  {currentPatient.consultArrived && currentPatient.consultAccepted && (
                    <Button 
                      variant="primary" 
                      size="sm" 
                      fullWidth 
                      onClick={transferPatient} 
                      className="text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white mt-2 shadow-[0_0_15px_rgba(16,185,129,0.25)] animate-pulse animate-duration-1000"
                    >
                      Transfer Patient to Ward
                    </Button>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Timeline Logs Panel */}
          <Card className="border-slate-200 dark:border-hospital-dark-border">
            <CardHeader className="pb-2">
              <div className="flex items-center space-x-1.5">
                <ActivitySquare className="h-4.5 w-4.5 text-indigo-500" />
                <CardTitle className="text-xs uppercase font-mono tracking-wider">Patient Timeline Log</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-1.5">
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-850 font-mono text-[9px] text-slate-400 space-y-2 max-h-[170px] overflow-y-auto scrollbar-thin">
                {currentPatient.timeline.map((evt, idx) => (
                  <div key={idx} className="flex gap-2 leading-relaxed border-b border-slate-900 pb-1">
                    <span className="text-indigo-400 shrink-0">[{evt.time}]</span>
                    <span className="text-slate-300">{evt.event}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>

      </div>
    </PageContainer>
  );
}
