'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { 
  Moon, 
  ArrowLeft, 
  ShieldAlert, 
  Clock, 
  AlertTriangle, 
  UserX, 
  Database, 
  Volume2, 
  Stethoscope, 
  PhoneCall, 
  Bed, 
  HeartPulse, 
  Shield, 
  Play, 
  Pause, 
  FastForward, 
  CheckCircle, 
  Terminal, 
  HelpCircle, 
  FileText, 
  ChevronRight, 
  UserCheck, 
  Activity,
  Brain,
  Trash2,
  Award
} from 'lucide-react';
import { PageContainer } from '@/components/ui/PageContainer';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { StatusIndicator, StatusType } from '@/components/ui/StatusIndicator';
import { useSound } from '@/hooks/useSound';
import { useAuth } from '@/hooks/useAuth';
import { NIGHT_SHIFT_PATIENTS, NightShiftPatientTemplate } from '@/lib/nightShiftPatients';

// --- Local types for Night Shift Mode ---
interface BedPatient {
  id: string;
  bedLabel: string;
  name: string;
  age: number;
  sex: 'Male' | 'Female';
  complaint: string;
  history: string;
  status: StatusType;
  vitals: {
    hr: number;
    bp: string;
    temp: number;
    spo2: number;
    rr: number;
  };
  telemetry: boolean;
  historyChecked: boolean;
  examChecked: boolean;
  notes: string;
  treatments: string[];
  orderedLabs: string[];
  orderedCT: boolean;
  labsTimer: number; // shift minutes remaining
  ctTimer: number; // shift minutes remaining
  assignedNurse: boolean;
  correctDiagnosis: string;
  specialtyReferral: string | null;
  isICU: boolean;
  isOR: boolean;
  isDead: boolean;

  // Template custom fields
  physicalExamText?: string;
  labsResultList?: string[];
  ctResultText?: string;
  requiredTreatmentsList?: string[];
  badTreatmentsList?: string[];
  dispositionTarget?: string;
  handoverTarget?: string;
  deteriorationMin?: number;
  deteriorationVitalsObj?: BedPatient['vitals'];
  deteriorationAlertMsg?: string;
  mortalityMin?: number;
  mortalityAlertMsg?: string;
}

interface ShiftLog {
  time: string;
  message: string;
  type: 'info' | 'warning' | 'critical' | 'success';
}

// --- Live Heartbeat Canvas Simulator ---
const LiveHeartbeat: React.FC<{ hr: number; status: string; isDead: boolean }> = ({ hr, status, isDead }) => {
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

    const draw = () => {
      // Fade trailing wave effect
      ctx.fillStyle = 'rgba(6, 10, 22, 0.08)';
      ctx.fillRect(0, 0, width, height);

      ctx.beginPath();
      ctx.strokeStyle = isDead ? '#ef4444' : status === 'critical' ? '#f59e0b' : '#10b981';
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

      if (isDead) {
        y += (Math.random() - 0.5) * 0.5; // Flatline with tiny sensor jitter
      } else {
        // Heartbeat pulse frequency matching HR
        const period = (60 / hr) * 1000; 
        const cyclePosition = (now % period) / period; 

        if (cyclePosition < 0.15) {
          // P-wave
          y -= Math.sin((cyclePosition / 0.15) * Math.PI) * 4;
        } else if (cyclePosition >= 0.15 && cyclePosition < 0.22) {
          // PR segment (baseline)
        } else if (cyclePosition >= 0.22 && cyclePosition < 0.28) {
          // QRS Complex
          const qrsPos = (cyclePosition - 0.22) / 0.06;
          if (qrsPos < 0.3) {
            y += qrsPos * 6; // Q wave
          } else if (qrsPos >= 0.3 && qrsPos < 0.75) {
            y -= (qrsPos - 0.3) * 35; // R wave spike
          } else {
            y += (qrsPos - 0.75) * 25; // S wave drop
          }
        } else if (cyclePosition >= 0.28 && cyclePosition < 0.35) {
          // ST segment (baseline)
        } else if (cyclePosition >= 0.35 && cyclePosition < 0.5) {
          // T-wave
          y -= Math.sin(((cyclePosition - 0.35) / 0.15) * Math.PI) * 7;
        }
      }

      ctx.lineTo(x, y);
      ctx.stroke();

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [hr, status, isDead]);

  return (
    <div className="relative border border-slate-800 rounded-xl overflow-hidden shadow-inner">
      <div className="absolute top-2 left-2 z-10 font-mono text-[8px] text-slate-500 uppercase tracking-widest bg-slate-950/80 px-1.5 py-0.5 rounded flex items-center">
        <Activity className={`h-2.5 w-2.5 mr-1 ${isDead ? 'text-red-500' : 'text-emerald-500 animate-pulse'}`} />
        Live EKG Feed
      </div>
      <canvas ref={canvasRef} width={420} height={70} className="w-full h-[70px]" />
    </div>
  );
};

export default function NightShiftPage() {
  const { gainXP } = useAuth();
  const { playBeep, playAlert, playCodeBlue, playAchievement } = useSound();

  const [showIntro, setShowIntro] = useState<boolean>(true);
  const [shiftTime, setShiftTime] = useState<number>(1200); // 20:00 (in minutes)
  const [fatigue, setFatigue] = useState<number>(0);
  const [nursesCount, setNursesCount] = useState<number>(2);
  const [icuBeds, setIcuBeds] = useState<number>(3);
  const [orTheatres, setOrTheatres] = useState<number>(2);
  const [departmentStress, setDepartmentStress] = useState<number>(30);
  const [labOverload, setLabOverload] = useState<boolean>(false);
  const [registrarState, setRegistrarState] = useState<'available' | 'scrubbed'>('available');
  const [logs, setLogs] = useState<ShiftLog[]>([
    { time: '20:00', message: 'Night shift coverage commenced. 6 beds active.', type: 'info' }
  ]);
  const [selectedBed, setSelectedBed] = useState<string>('bed1');
  const [observationDecisions, setObservationDecisions] = useState<Record<string, 'discharge' | 'observe' | 'escalate'>>({});
  const [speed, setSpeed] = useState<'pause' | 'normal' | 'fast'>('pause');
  const [shiftEnded, setShiftEnded] = useState<boolean>(false);
  
  const [nextPatientIdx, setNextPatientIdx] = useState<number>(3); // Start index for next queued patient
  const [outcomeHistory, setOutcomeHistory] = useState<any[]>([]);
  const [finalOutcomes, setFinalOutcomes] = useState<any[]>([]);
  const [scoreReport, setScoreReport] = useState<{
    safety: number;
    efficiency: number;
    decisionQuality: number;
    handoverQuality: number;
    overall: number;
    grade: string;
    commentary: string;
  } | null>(null);

  // --- Active Bed Patients Initialization ---
  const [patients, setPatients] = useState<BedPatient[]>(() => {
    return [0, 1, 2, 3, 4, 5].map(idx => {
      if (idx < 3) {
        const template = NIGHT_SHIFT_PATIENTS[idx];
        return {
          id: `bed${idx + 1}`,
          bedLabel: `Bed ${idx + 1}`,
          name: template.name,
          age: template.age,
          sex: template.sex,
          complaint: template.complaint,
          history: template.history,
          status: template.status,
          vitals: { ...template.vitals },
          telemetry: false,
          historyChecked: false,
          examChecked: false,
          notes: `Day handover: Admitted with ${template.complaint}. Monitor closely.`,
          treatments: [],
          orderedLabs: [],
          orderedCT: false,
          labsTimer: 0,
          ctTimer: 0,
          assignedNurse: false,
          correctDiagnosis: template.correctDiagnosis,
          specialtyReferral: null,
          isICU: false,
          isOR: false,
          isDead: false,

          physicalExamText: template.physicalExam,
          labsResultList: template.labsResult,
          ctResultText: template.ctResult,
          requiredTreatmentsList: template.requiredTreatments,
          badTreatmentsList: template.badTreatments || [],
          dispositionTarget: template.disposition,
          handoverTarget: template.handoverAction,
          deteriorationMin: 1200 + (template.deteriorationMinutes ? (template.deteriorationMinutes - 1200) : 120),
          deteriorationVitalsObj: template.deteriorationVitals,
          deteriorationAlertMsg: template.deteriorationAlert,
          mortalityMin: 1200 + (template.mortalityMinutes ? (template.mortalityMinutes - 1200) : 240),
          mortalityAlertMsg: template.mortalityAlert
        };
      } else {
        return {
          id: `bed${idx + 1}`,
          bedLabel: `Bed ${idx + 1}`,
          name: 'Empty Bed',
          age: 0,
          sex: 'Male',
          complaint: 'Awaiting patient arrival...',
          history: 'No active patient is admitted to this bed.',
          status: 'idle',
          vitals: { hr: 0, bp: '0/0', temp: 37.0, spo2: 0, rr: 0 },
          telemetry: false,
          historyChecked: false,
          examChecked: false,
          notes: 'Bed is empty. Telemetry offline.',
          treatments: [],
          orderedLabs: [],
          orderedCT: false,
          labsTimer: 0,
          ctTimer: 0,
          assignedNurse: false,
          correctDiagnosis: '',
          specialtyReferral: null,
          isICU: false,
          isOR: false,
          isDead: false,
          physicalExamText: '',
          labsResultList: [],
          ctResultText: '',
          requiredTreatmentsList: [],
          badTreatmentsList: [],
          dispositionTarget: '',
          handoverTarget: ''
        };
      }
    });
  });

  const activePatient = patients.find(p => p.id === selectedBed) || patients[0];

  // --- Clock Formatting ---
  const formatTime = (totalMinutes: number) => {
    let mins = totalMinutes % 1440;
    const hrs = Math.floor(mins / 60);
    const m = mins % 60;
    const hrsStr = hrs.toString().padStart(2, '0');
    const mStr = m.toString().padStart(2, '0');
    return `${hrsStr}:${mStr}`;
  };

  // --- Vitals fluctuation logic ---
  const tickVitals = (patient: BedPatient): BedPatient['vitals'] => {
    if (patient.isDead) {
      return { hr: 0, bp: '0/0', temp: 36.0, spo2: 0, rr: 0 };
    }

    let hr = patient.vitals.hr;
    let bp = patient.vitals.bp;
    let temp = patient.vitals.temp;
    let spo2 = patient.vitals.spo2;
    let rr = patient.vitals.rr;

    // Small organic jitter
    hr += Math.floor(Math.random() * 5) - 2;
    temp = Math.round((temp + (Math.random() * 0.2 - 0.1)) * 10) / 10;
    rr += Math.floor(Math.random() * 3) - 1;

    // Oxygen support treatment
    if (patient.treatments.includes('oxygen')) {
      spo2 = Math.min(100, spo2 + 2);
    }

    // IV Fluids treatment (restores BP)
    if (patient.treatments.includes('fluids') && (bp === '84/42' || bp === '88/45' || bp.startsWith('8') || bp.startsWith('7'))) {
      bp = '98/58';
      hr = Math.max(90, hr - 2);
    }

    return { hr, bp, temp, spo2, rr };
  };

  // --- Patient Outcome Evaluation Engine ---
  const evaluatePatientOutcome = (p: BedPatient) => {
    const errorsList: string[] = [];
    const suggestions: string[] = [];

    const reqs = p.requiredTreatmentsList || [];
    const missing = reqs.filter(t => !p.treatments.includes(t));
    const gotAllReqs = missing.length === 0;

    let isDead = p.isDead || (p.status === 'critical' && !gotAllReqs);

    if (isDead) {
      errorsList.push(`Critical failure: Patient demised. Lacked required clinical treatments (${missing.join(', ')}).`);
      suggestions.push(`Administer timely core treatments: ${reqs.join(', ')}.`);
    }

    // Check contraindicated treatments
    const bads = p.badTreatmentsList || [];
    const givenBad = p.treatments.filter(t => bads.includes(t));
    givenBad.forEach(t => {
      errorsList.push(`Contraindicated treatment given: ${t.toUpperCase()}.`);
      suggestions.push(`Avoid prescribing ${t} for patients presenting with signs of ${p.correctDiagnosis.toUpperCase()}.`);
    });

    // Check CT scan check for Stroke anticoagulant administration
    if (p.correctDiagnosis === 'stroke' && p.treatments.includes('anticoagulant') && !p.orderedCT) {
      errorsList.push(`Administered Heparin anticoagulant without obtaining a brain CT to rule out hemorrhagic stroke.`);
      suggestions.push(`Always obtain a non-contrast head CT scan before initiating thrombolytics or heparin in acute stroke.`);
    }

    // Check OR transfer without antibiotics for Appendicitis
    if (p.correctDiagnosis === 'appendicitis' && p.isOR && !p.treatments.includes('antibiotics')) {
      errorsList.push(`Transferred acute appendicitis to OR without prophylactic antibiotics.`);
      suggestions.push(`Administer IV antibiotics immediately upon establishing an appendicitis diagnosis.`);
    }

    // Check disposition correctness
    const targetDisp = p.dispositionTarget || 'ward';
    let chosenDisp = 'ward';
    if (p.isICU) chosenDisp = 'icu';
    else if (p.isOR) chosenDisp = 'or';
    else if (observationDecisions[p.id] === 'discharge') chosenDisp = 'discharge';
    else if (observationDecisions[p.id] === 'observe') chosenDisp = 'ward';

    const isCorrectDisp = chosenDisp === targetDisp;
    if (!isCorrectDisp) {
      errorsList.push(`Disposition error: Placed in ${chosenDisp.toUpperCase()} but protocol requires ${targetDisp.toUpperCase()}.`);
      suggestions.push(`Triage this condition (${p.correctDiagnosis.toUpperCase()}) to a ${targetDisp.toUpperCase()} setting.`);
    }

    return {
      name: p.name,
      diagnosis: p.correctDiagnosis.toUpperCase(),
      status: isDead ? 'deceased' : 'saved',
      treatmentsGiven: p.treatments,
      isCorrectDisposition: isCorrectDisp,
      errorsList,
      suggestions,
      disposition: chosenDisp,
      correctDisposition: targetDisp
    };
  };

  // --- Cycle Patient to Bed ---
  const handleCycleBed = (bedId: string) => {
    playBeep();
    const bedPat = patients.find(p => p.id === bedId);
    if (!bedPat) return;

    // Grade and record history
    const evaluation = evaluatePatientOutcome(bedPat);
    setOutcomeHistory(prev => [...prev, evaluation]);
    addLog('Admissions', `Bed cleared. Outcome for ${bedPat.name}: ${evaluation.status.toUpperCase()}.`, 'info');

    // Fetch and load next patient
    const template = NIGHT_SHIFT_PATIENTS[nextPatientIdx % NIGHT_SHIFT_PATIENTS.length];
    setNextPatientIdx(prev => prev + 1);

    const bedIndex = parseInt(bedId.replace('bed', ''), 10) || 1;
    const newBedPatient: BedPatient = {
      id: bedId,
      bedLabel: `Bed ${bedIndex}`,
      name: template.name,
      age: template.age,
      sex: template.sex,
      complaint: template.complaint,
      history: template.history,
      status: template.status,
      vitals: { ...template.vitals },
      telemetry: false,
      historyChecked: false,
      examChecked: false,
      notes: `Admitted at ${formatTime(shiftTime)}: ${template.complaint}. Check vitals.`,
      treatments: [],
      orderedLabs: [],
      orderedCT: false,
      labsTimer: 0,
      ctTimer: 0,
      assignedNurse: false,
      correctDiagnosis: template.correctDiagnosis,
      specialtyReferral: null,
      isICU: false,
      isOR: false,
      isDead: false,

      physicalExamText: template.physicalExam,
      labsResultList: template.labsResult,
      ctResultText: template.ctResult,
      requiredTreatmentsList: template.requiredTreatments,
      badTreatmentsList: template.badTreatments || [],
      dispositionTarget: template.disposition,
      handoverTarget: template.handoverAction,
      deteriorationMin: shiftTime + (template.deteriorationMinutes ? (template.deteriorationMinutes - 1200) : 120),
      deteriorationVitalsObj: template.deteriorationVitals,
      deteriorationAlertMsg: template.deteriorationAlert,
      mortalityMin: shiftTime + (template.mortalityMinutes ? (template.mortalityMinutes - 1200) : 240),
      mortalityAlertMsg: template.mortalityAlert
    };

    // Clean up observation decision for this bed slot
    setObservationDecisions(prev => {
      const copy = { ...prev };
      delete copy[bedId];
      return copy;
    });

    setPatients(prev => prev.map(p => p.id === bedId ? newBedPatient : p));
    addLog('Admissions', `Admitted to ${newBedPatient.bedLabel}: ${newBedPatient.name}, ${newBedPatient.age}yo ${newBedPatient.sex.toLowerCase()}.`, 'warning');
  };

  // --- Spawn Patient In Bed (Arrival over time) ---
  const spawnPatientInBed = (bedId: string, currentTime: number) => {
    const template = NIGHT_SHIFT_PATIENTS[nextPatientIdx % NIGHT_SHIFT_PATIENTS.length];
    setNextPatientIdx(prev => prev + 1);

    const bedIndex = parseInt(bedId.replace('bed', ''), 10) || 1;
    const newBedPatient: BedPatient = {
      id: bedId,
      bedLabel: `Bed ${bedIndex}`,
      name: template.name,
      age: template.age,
      sex: template.sex,
      complaint: template.complaint,
      history: template.history,
      status: template.status,
      vitals: { ...template.vitals },
      telemetry: false,
      historyChecked: false,
      examChecked: false,
      notes: `Admitted at ${formatTime(currentTime)}: ${template.complaint}. Check vitals.`,
      treatments: [],
      orderedLabs: [],
      orderedCT: false,
      labsTimer: 0,
      ctTimer: 0,
      assignedNurse: false,
      correctDiagnosis: template.correctDiagnosis,
      specialtyReferral: null,
      isICU: false,
      isOR: false,
      isDead: false,

      physicalExamText: template.physicalExam,
      labsResultList: template.labsResult,
      ctResultText: template.ctResult,
      requiredTreatmentsList: template.requiredTreatments,
      badTreatmentsList: template.badTreatments || [],
      dispositionTarget: template.disposition,
      handoverTarget: template.handoverAction,
      deteriorationMin: currentTime + (template.deteriorationMinutes ? (template.deteriorationMinutes - 1200) : 120),
      deteriorationVitalsObj: template.deteriorationVitals,
      deteriorationAlertMsg: template.deteriorationAlert,
      mortalityMin: currentTime + (template.mortalityMinutes ? (template.mortalityMinutes - 1200) : 240),
      mortalityAlertMsg: template.mortalityAlert
    };

    setPatients(prev => prev.map(p => p.id === bedId ? newBedPatient : p));
    addLog('Admissions', `Emergency Arrival to ${newBedPatient.bedLabel}: ${newBedPatient.name}, ${newBedPatient.age}yo ${newBedPatient.sex.toLowerCase()}.`, 'warning');
    playAlert();
  };

  // --- Simulation Game Loop ---
  useEffect(() => {
    if (speed === 'pause' || shiftEnded) return;

    const intervalTime = speed === 'normal' ? 4000 : 1500; // 4s normal, 1.5s fast
    const timeDelta = speed === 'normal' ? 10 : 30; // Minutes advanced per tick

    const timer = setInterval(() => {
      setShiftTime(prevTime => {
        const nextTime = prevTime + timeDelta;

        // Check for periodic empty bed spawning
        if (nextTime % 90 === 0) {
          setPatients(prev => {
            const firstEmpty = prev.find(p => p.status === 'idle');
            if (firstEmpty) {
              setTimeout(() => {
                spawnPatientInBed(firstEmpty.id, nextTime);
              }, 10);
            }
            return prev;
          });
        }

        // End of shift trigger
        if (nextTime >= 1920) { // 08:00
          setSpeed('pause');
          handleEndShift();
          return 1920;
        }

        // 1. Fatigue accumulation (+1.5% per tick)
        setFatigue(prev => Math.min(100, Math.round(prev + (timeDelta / 60) * 8)));

        // 2. Turnaround delays & status timers check
        setPatients(prevPatients => prevPatients.map(p => {
          let updated = { ...p };

          // Labs results check
          if (updated.labsTimer > 0) {
            updated.labsTimer = Math.max(0, updated.labsTimer - timeDelta);
            if (updated.labsTimer === 0) {
              updated.orderedLabs = updated.labsResultList && updated.labsResultList.length > 0 
                ? updated.labsResultList 
                : ['CBC Complete', 'Serum Lytes Normal', 'Lactate Normal'];
              addLog(updated.name, `Stat biochemistry labs finalized.`, 'info');
              playBeep();
            }
          }

          // CT scan check
          if (updated.ctTimer > 0) {
            updated.ctTimer = Math.max(0, updated.ctTimer - timeDelta);
            if (updated.ctTimer === 0) {
              updated.orderedCT = true;
              addLog(updated.name, `Emergency imaging completed: CT report finalized.`, 'info');
              playBeep();
            }
          }

          // Organic deterioration check
          const hasDeterioration = updated.deteriorationMin !== undefined;
          const isPastDeterioration = hasDeterioration && nextTime >= (updated.deteriorationMin || 0);
          const reqs = updated.requiredTreatmentsList || [];
          const missingReqs = reqs.filter(t => !updated.treatments.includes(t));

          if (hasDeterioration && isPastDeterioration && missingReqs.length > 0 && updated.status !== 'critical' && !updated.isDead && !updated.isICU && !updated.isOR) {
            updated.status = 'critical';
            if (updated.deteriorationVitalsObj) {
              updated.vitals = { ...updated.deteriorationVitalsObj };
            } else {
              updated.vitals.hr = Math.min(140, updated.vitals.hr + 20);
              updated.vitals.spo2 = Math.max(85, updated.vitals.spo2 - 8);
              updated.vitals.bp = '88/45';
            }
            addLog(updated.name, `System Alert: Telemetry alarm - ${updated.deteriorationAlertMsg || 'critical vitals drop.'}`, 'critical');
            playAlert();
          }

          // Death check if critical and untreated for too long
          const hasMortality = updated.mortalityMin !== undefined;
          const isPastMortality = hasMortality && nextTime >= (updated.mortalityMin || 0);
          if (hasMortality && isPastMortality && missingReqs.length > 0 && !updated.isDead && !updated.isICU && !updated.isOR) {
            updated.isDead = true;
            updated.status = 'deceased';
            addLog(updated.name, `BED ALARM - FLATTED: ${updated.mortalityAlertMsg || 'Cardiac arrest.'}`, 'critical');
            playCodeBlue();
          }

          // If they got all required treatments, stabilize them
          if (missingReqs.length === 0 && (updated.status === 'critical' || updated.status === 'deteriorating') && !updated.isDead) {
            updated.status = 'stable';
            updated.vitals.hr = Math.max(70, updated.vitals.hr - 15);
            updated.vitals.spo2 = Math.min(99, updated.vitals.spo2 + 6);
            if (updated.vitals.bp === '88/45' || updated.vitals.bp === '84/42') {
              updated.vitals.bp = '118/74';
            }
            addLog(updated.name, `Clinical stabilization: vitals returning to reference ranges.`, 'success');
            playBeep();
          } else {
            updated.vitals = tickVitals(updated);
          }

          return updated;
        }));

        // 3. Dynamic Night Scheduled Events
        // 03:00 - Staff shortage
        if (prevTime < 1620 && nextTime >= 1620) {
          setNursesCount(1);
          addLog('Staff Roster', 'Night Nurse called out sick. Ward staff reduced to 1 Nurse.', 'warning');
          playAlert();
        }

        return nextTime;
      });
    }, intervalTime);

    return () => clearInterval(timer);
  }, [speed, shiftEnded, shiftTime, outcomeHistory, patients, nextPatientIdx]);

  // --- Dynamic Department Stress Calculation ---
  useEffect(() => {
    let activeCount = patients.filter(p => p.status !== 'discharged' && !p.isDead).length;
    let criticalCount = patients.filter(p => p.status === 'critical' && !p.isDead).length;
    let baseStress = activeCount * 12 + criticalCount * 22 + (nursesCount < 2 ? 20 : 0);
    setDepartmentStress(Math.min(100, Math.max(10, baseStress)));
  }, [patients, nursesCount]);

  // --- Log Actions Helper ---
  const addLog = (patientName: string, message: string, type: ShiftLog['type']) => {
    const timeStr = formatTime(shiftTime);
    setLogs(prev => [{ time: timeStr, message: `[${patientName}] ${message}`, type }, ...prev]);
  };

  // --- Patient Workstation Operations ---
  const handleAssignNurse = () => {
    playBeep();
    if (activePatient.assignedNurse) {
      setPatients(prev => prev.map(p => p.id === selectedBed ? { ...p, assignedNurse: false } : p));
      addLog(activePatient.name, 'Nurse unassigned from bed bedside duties.', 'info');
    } else {
      setPatients(prev => prev.map(p => p.id === selectedBed ? { ...p, assignedNurse: true } : p));
      addLog(activePatient.name, 'Nurse assigned to Bed for continuous vitals monitoring.', 'success');
    }
  };

  const handleAskHistory = () => {
    playBeep();
    setPatients(prev => prev.map(p => p.id === selectedBed ? { ...p, historyChecked: true } : p));
    addLog(activePatient.name, `History Interview complete: "${activePatient.complaint}. ${activePatient.history}"`, 'info');
  };

  const handlePhysicalExam = () => {
    playBeep();
    setPatients(prev => prev.map(p => p.id === selectedBed ? { ...p, examChecked: true } : p));
    let examResult = activePatient.physicalExamText || 'Auscultation: cardiopulmonary systems clear.';
    addLog(activePatient.name, `Physical Auscultation complete: ${examResult}`, 'info');
  };

  const handlePageLabTechnician = () => {
    playBeep();
    if (activePatient.labsTimer <= 0) {
      addLog(activePatient.name, `Lab results are already complete.`, 'info');
      return;
    }
    const newTimer = Math.max(0, activePatient.labsTimer - 10);
    setPatients(prev => prev.map(p => p.id === selectedBed ? { ...p, labsTimer: newTimer } : p));
    addLog(activePatient.name, `Lab technician paged. STAT sample processing expedited by 10 mins.`, 'success');
  };

  const handleRequestPortableXRay = () => {
    playBeep();
    if (activePatient.ctTimer > 0) return;
    const delay = 15;
    setPatients(prev => prev.map(p => p.id === selectedBed ? { ...p, ctTimer: delay, orderedCT: true } : p));
    addLog(activePatient.name, `Emergency Portable X-Ray requested. Technician dispatching with mobile machine. Turnaround: ${delay} mins.`, 'warning');
  };

  const handleOrderBloods = () => {
    playBeep();
    if (activePatient.labsTimer > 0) return;
    const delay = labOverload ? 30 : 20; // Turnaround delay
    setPatients(prev => prev.map(p => p.id === selectedBed ? { ...p, labsTimer: delay } : p));
    addLog(activePatient.name, `Priority chemistry and metabolic bloods drawn. Lab queue countdown: ${delay} mins.`, 'warning');
  };

  const handleOrderCT = () => {
    playBeep();
    if (activePatient.ctTimer > 0) return;
    const delay = 40; // Turnaround delay
    setPatients(prev => prev.map(p => p.id === selectedBed ? { ...p, ctTimer: delay } : p));
    addLog(activePatient.name, `CT Angiography scan booked. Transport team dispatch queue: ${delay} mins.`, 'warning');
  };

  const handleApplyTreatment = (treatment: string) => {
    playBeep();
    if (activePatient.treatments.includes(treatment)) return;
    setPatients(prev => prev.map(p => p.id === selectedBed ? { ...p, treatments: [...p.treatments, treatment] } : p));
    
    let msg = `Administered IV Saline Bolus treatment.`;
    if (treatment === 'antibiotics') msg = 'Administered empiric broad-spectrum Ceftriaxone & Metronidazole.';
    if (treatment === 'oxygen') msg = 'High-flow oxygen face-mask applied.';
    if (treatment === 'aspirin') msg = 'Aspirin and sublingual Nitroglycerin protocol administered.';
    if (treatment === 'anticoagulant') msg = 'Intravenous Heparin bolus administered.';

    addLog(activePatient.name, msg, 'success');
  };

  // --- Escalation Workflows ---
  const handleEscalateCall = async (target: 'resident' | 'consultant' | 'icu' | 'or') => {
    playBeep();
    
    if (target === 'resident') {
      if (registrarState !== 'available') {
        addLog(activePatient.name, `Resident escalation failed: Registrar currently scrubbed in emergency theater.`, 'warning');
        return;
      }
      addLog(activePatient.name, `Senior Resident paged. Patient review complete: "Recommend immediate surgical consult."`, 'success');
    }

    if (target === 'consultant') {
      addLog(activePatient.name, `Specialty Consultant paged. Turnaround delay: "Will return page in 30 mins."`, 'warning');
    }

    if (target === 'icu') {
      if (icuBeds <= 0) {
        addLog(activePatient.name, `ICU transfer rejected: 0 beds available. Manage patient in General Telemetry Ward.`, 'critical');
        return;
      }
      setIcuBeds(prev => prev - 1);
      setPatients(prev => prev.map(p => p.id === selectedBed ? { ...p, isICU: true, status: 'stable' } : p));
      addLog(activePatient.name, `Transfer request approved. Patient relocated to ICU Bed. Telemetry synced.`, 'success');
      playAchievement();
    }

    if (target === 'or') {
      if (orTheatres <= 0) {
        addLog(activePatient.name, `Emergency OR transfer rejected: theater currently occupied with trauma cases.`, 'critical');
        return;
      }
      
      // Safety audit: appendicitis/severe abdominal cases need antibiotics first
      if (activePatient.correctDiagnosis === 'appendicitis' && !activePatient.treatments.includes('antibiotics')) {
        addLog(activePatient.name, `Clinical Safety Warning: Direct OR transfer attempted without prior IV antibiotics.`, 'critical');
      }

      setOrTheatres(prev => prev - 1);
      setPatients(prev => prev.map(p => p.id === selectedBed ? { ...p, isOR: true, status: 'discharged' } : p));
      addLog(activePatient.name, `Patient transferred to Emergency Operating Theater. Case resolved.`, 'success');
      playAchievement();
    }
  };

  // --- Observation Decisions ---
  const handleDecision = (patientId: string, choice: 'discharge' | 'observe' | 'escalate') => {
    playBeep();
    setObservationDecisions(prev => ({ ...prev, [patientId]: choice }));
    const bedName = patients.find(p => p.id === patientId)?.bedLabel || 'Bed';
    addLog(bedName, `Observation board updated: ${choice.toUpperCase()}`, 'info');
  };

  // --- End Shift Scoring Calculations ---
  const handleEndShift = () => {
    // 1. Grade the active patients in beds
    const currentOutcomes = patients.map(p => evaluatePatientOutcome(p));
    const allOutcomes = [...outcomeHistory, ...currentOutcomes];

    // 2. Count metrics
    const totalManaged = allOutcomes.length;
    const deadCount = allOutcomes.filter(o => o.status === 'deceased').length;
    const correctDispCount = allOutcomes.filter(o => o.isCorrectDisposition).length;
    const totalErrors = allOutcomes.reduce((acc, o) => acc + o.errorsList.length, 0);

    // 3. Scores
    const safety = Math.max(0, 100 - (deadCount / (totalManaged || 1)) * 100);
    const handover = Math.round((correctDispCount / (totalManaged || 1)) * 100);
    
    let decision = Math.max(0, 100 - totalErrors * 12);
    
    // Efficiency: check if any active patients had pending labs/CT timers
    let pendingTimers = 0;
    patients.forEach(p => {
      if (p.labsTimer > 0) pendingTimers++;
      if (p.ctTimer > 0) pendingTimers++;
    });
    const efficiency = Math.max(40, 100 - pendingTimers * 10);

    const overall = Math.round((safety * 0.4) + (efficiency * 0.2) + (decision * 0.2) + (handover * 0.2));

    let grade = 'F';
    if (overall >= 95) grade = 'A+';
    else if (overall >= 85) grade = 'A';
    else if (overall >= 70) grade = 'B';
    else if (overall >= 55) grade = 'C';
    else if (overall >= 40) grade = 'D';

    let commentary = 'You managed the ward rounds with reasonable safety margins, but watch for delayed labs processing and consultant page follow-ups.';
    if (deadCount > 0) {
      commentary = `Critical safety failure: ${deadCount} patient(s) flatted during the shift. Sepsis and cardiac events require prompt telemetry checks and surgical/ICU escalations.`;
    } else if (overall >= 85) {
      commentary = 'Outstanding clinical performance under fatigue conditions. Excellent escalation timing, appropriate IV administrations, and proper handovers.';
    }

    setScoreReport({
      safety,
      efficiency,
      decisionQuality: decision,
      handoverQuality: handover,
      overall,
      grade,
      commentary
    });

    setFinalOutcomes(allOutcomes);
    setShiftEnded(true);
    setSpeed('pause');

    // Gain career XP
    gainXP(overall * 3);
  };

  // --- Developer Telemetry Injectors ---
  const handleDevTimeSkip = () => {
    playBeep();
    setShiftTime(prev => Math.min(1920, prev + 120)); // Skip 2 hours
    addLog('Mainframe', 'Developer Skip: Clock advanced by +2 Hours.', 'info');
  };

  const handleDevTriggerArrest = () => {
    playCodeBlue();
    setPatients(prev => prev.map(p => p.id === selectedBed ? { ...p, status: 'critical', vitals: { ...p.vitals, hr: 28, bp: '60/30', spo2: 70 } } : p));
    addLog('Mainframe', `Developer Trigger: Inducing acute cardiogenic failure.`, 'critical');
  };

  const handleDevInstantResults = () => {
    playAchievement();
    setPatients(prev => prev.map(p => ({ ...p, labsTimer: 0, ctTimer: 0 })));
    addLog('Mainframe', 'Developer Trigger: All laboratory and radiology queues bypassed.', 'success');
  };

  return (
    <PageContainer className="dark:bg-[#070b19]">
      {/* Intro Modal Handover Briefing */}
      {showIntro && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 font-sans animate-fade-in">
          <Card className="w-full max-w-lg border-indigo-500/30 bg-slate-900 text-slate-100 shadow-2xl">
            <CardHeader className="border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2 text-indigo-400">
                <Moon className="h-5 w-5 animate-pulse" />
                <CardTitle className="text-base uppercase tracking-wider">Day Shift Handover Briefing</CardTitle>
              </div>
              <CardDescription className="text-xs text-slate-400">Review ward status before commencing coverage at 20:00.</CardDescription>
            </CardHeader>
            <CardContent className="pt-4 space-y-4 text-xs leading-relaxed text-slate-300">
              <div className="p-3.5 bg-slate-950 border border-slate-850 rounded-xl space-y-2 max-h-[200px] overflow-y-auto pr-1 scrollbar-thin">
                {patients.filter(p => p.status !== 'idle').map(p => (
                  <p key={p.id}>
                    <strong>{p.bedLabel} ({p.name}, {p.age}yo {p.sex}):</strong> Admitted with {p.complaint.toLowerCase()}. Check vitals.
                  </p>
                ))}
              </div>
              <p className="text-slate-400">
                Support resources are limited overnight. Turnaround times for CT and labs are delayed. Complete coverage rounds before 08:00 handover.
              </p>
              <div className="flex justify-end pt-2 border-t border-slate-800">
                <Button 
                  variant="primary" 
                  onClick={() => { playBeep(); setShowIntro(false); setSpeed('normal'); }}
                  className="font-bold bg-indigo-650 hover:bg-indigo-700 text-white text-xs py-2 px-4"
                >
                  Accept Handover & Commence Shift
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Detailed Outcome Report Dashboard Modal */}
      {scoreReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/85 backdrop-blur-sm p-4 font-sans animate-fade-in">
          <Card className="w-full max-w-3xl border-sky-500/30 bg-slate-900 text-slate-100 shadow-2xl max-h-[90vh] overflow-y-auto pr-1 scrollbar-thin">
            <CardHeader className="border-b border-slate-800 pb-3 text-center">
              <Award className="h-10 w-10 text-sky-400 mx-auto animate-bounce-subtle mb-1" />
              <CardTitle className="text-lg font-bold">Shift Handover Performance Auditing</CardTitle>
              <CardDescription className="text-xs text-slate-400">Official review of overnight clinical decisions.</CardDescription>
            </CardHeader>
            <CardContent className="pt-5 space-y-6">
              
              {/* Overall Grade Card */}
              <div className="p-4 bg-slate-950 rounded-xl border border-slate-850 flex items-center justify-between">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono text-slate-500 block uppercase font-bold">COMPOSITE SCORE</span>
                  <p className="text-3xl font-black text-sky-400 font-mono tracking-tight">{scoreReport.overall}%</p>
                </div>
                <div className="h-14 w-14 rounded-full bg-sky-500/10 border border-sky-500/30 flex items-center justify-center text-2xl font-black font-mono text-sky-400 shadow-[0_0_15px_rgba(14,165,233,0.2)]">
                  {scoreReport.grade}
                </div>
              </div>

              {/* Score Breakdown Bars */}
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div className="space-y-2">
                  <div>
                    <div className="flex justify-between font-mono text-slate-400 mb-1">
                      <span>Clinical Safety:</span>
                      <span>{scoreReport.safety}%</span>
                    </div>
                    <div className="h-2 bg-slate-950 rounded-full overflow-hidden flex border border-slate-800">
                      <div className="bg-emerald-500 h-full transition-all" style={{ width: `${scoreReport.safety}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between font-mono text-slate-400 mb-1">
                      <span>Time & Efficiency:</span>
                      <span>{scoreReport.efficiency}%</span>
                    </div>
                    <div className="h-2 bg-slate-950 rounded-full overflow-hidden flex border border-slate-800">
                      <div className="bg-sky-500 h-full transition-all" style={{ width: `${scoreReport.efficiency}%` }} />
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <div>
                    <div className="flex justify-between font-mono text-slate-400 mb-1">
                      <span>Decision Quality:</span>
                      <span>{scoreReport.decisionQuality}%</span>
                    </div>
                    <div className="h-2 bg-slate-950 rounded-full overflow-hidden flex border border-slate-800">
                      <div className="bg-purple-500 h-full transition-all" style={{ width: `${scoreReport.decisionQuality}%` }} />
                    </div>
                  </div>
                  <div>
                    <div className="flex justify-between font-mono text-slate-400 mb-1">
                      <span>Handover Quality:</span>
                      <span>{scoreReport.handoverQuality}%</span>
                    </div>
                    <div className="h-2 bg-slate-950 rounded-full overflow-hidden flex border border-slate-800">
                      <div className="bg-amber-500 h-full transition-all" style={{ width: `${scoreReport.handoverQuality}%` }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Consultant Comments */}
              <div className="p-3 bg-slate-950 border-l-2 border-sky-500 rounded-r text-xs leading-relaxed text-slate-300">
                <span className="font-bold text-sky-400 block mb-1">Consultant Commentary:</span>
                "{scoreReport.commentary}"
              </div>

              {/* Dynamic patient list review */}
              <div className="space-y-3 border-t border-slate-850 pt-4">
                <h4 className="text-xs font-bold font-mono text-slate-400 uppercase tracking-wider flex items-center">
                  <Brain className="h-4 w-4 mr-1 text-sky-400 animate-pulse" />
                  Overnight Case-by-Case Analysis
                </h4>
                <div className="space-y-3.5 max-h-[300px] overflow-y-auto pr-2 scrollbar-thin">
                  {finalOutcomes.map((out, idx) => (
                    <div key={idx} className="p-3.5 bg-slate-950 border border-slate-850 rounded-xl space-y-2">
                      <div className="flex justify-between items-center">
                        <div>
                          <span className="font-bold text-slate-200">{out.name}</span>
                          <span className="text-[10px] text-slate-500 font-mono ml-2 uppercase">({out.diagnosis})</span>
                        </div>
                        <span className={`text-[9px] font-mono font-bold px-2 py-0.5 rounded border ${
                          out.status === 'saved' 
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' 
                            : 'bg-red-500/10 text-red-400 border-red-500/20'
                        }`}>
                          {out.status.toUpperCase()}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400 font-mono">
                        <div>Handover Decision: <span className={out.isCorrectDisposition ? "text-emerald-400 font-bold" : "text-amber-500 font-bold"}>{out.disposition.toUpperCase()} (Target: {out.correctDisposition.toUpperCase()})</span></div>
                        <div>Treatments Given: <span className="text-slate-300">{out.treatmentsGiven.join(', ') || 'None'}</span></div>
                      </div>

                      {out.errorsList.length > 0 ? (
                        <div className="space-y-1">
                          <span className="text-[9px] font-bold text-rose-500 font-mono block">PROTOCOL DEVIATIONS:</span>
                          {out.errorsList.map((err: string, i: number) => (
                            <p key={i} className="text-[10px] text-rose-300 leading-relaxed pl-2 border-l border-rose-500/30 font-sans">• {err}</p>
                          ))}
                        </div>
                      ) : (
                        <p className="text-[10px] text-emerald-400 font-sans font-semibold">• No diagnostic or treatment deviations noted.</p>
                      )}

                      {out.suggestions && out.suggestions.length > 0 && (
                        <div className="mt-1 pt-1.5 border-t border-slate-900/60">
                          <span className="text-[9px] font-bold text-sky-400 font-mono block">CLINICAL SUGGESTION:</span>
                          {out.suggestions.map((s: string, i: number) => (
                            <p key={i} className="text-[10px] text-sky-300 leading-normal pl-2 font-sans italic">» {s}</p>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="flex justify-end pt-2 border-t border-slate-800">
                <Link href="/dashboard" className="w-full">
                  <Button variant="primary" fullWidth className="font-bold bg-sky-650 hover:bg-sky-700 text-white py-2.5">
                    Submit Handover & Return to Hub
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Main Shift Header */}
      <SectionHeader
        title="Night Shift Ward Operations"
        description="Solve overnight emergencies under fatigue constraints, reduced staffing rosters, and telemetry monitoring delays."
        action={
          <div className="flex items-center space-x-2">
            <Link href="/dashboard">
              <Button variant="secondary" size="sm" onClick={playBeep}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Return to Hub
              </Button>
            </Link>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        
        {/* Left Column: Bed Roster */}
        <div className="lg:col-span-1 space-y-4">
          <h2 className="text-xs font-bold font-mono text-slate-400 dark:text-slate-500 uppercase tracking-wider flex items-center">
            <Bed className="h-4 w-4 mr-1.5" />
            Ward 4B Bed Registry
          </h2>

          <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1.5 scrollbar-thin">
            {patients.map(p => {
              const isSelected = p.id === selectedBed;
              const isBedResolved = p.isDead || p.isOR || p.isICU || p.status === 'discharged';
              return (
                <button 
                  key={p.id}
                  onClick={() => { playBeep(); setSelectedBed(p.id); }}
                  className="w-full text-left transition-all block focus:outline-none"
                >
                  <Card className={`p-4 border transition-all duration-300 ${
                    isSelected 
                      ? 'border-indigo-500 ring-2 ring-indigo-500/10 dark:bg-indigo-950/10' 
                      : 'border-slate-200/80 dark:border-hospital-dark-border bg-white dark:bg-slate-950/40'
                  } ${p.isDead ? 'border-red-500/50 bg-red-500/[0.02]' : ''} ${p.isOR || p.isICU ? 'border-emerald-500/40 opacity-70 bg-emerald-500/[0.01]' : ''}`}>
                    <div className="flex justify-between items-center">
                      <span className="text-[9px] font-mono font-bold text-slate-450 uppercase">{p.bedLabel}</span>
                      <StatusIndicator status={p.status} label={p.status.toUpperCase()} />
                    </div>
                    <h3 className="font-bold text-slate-850 dark:text-slate-200 mt-2">{p.name}</h3>
                    <p className="text-xs text-slate-500 dark:text-slate-450 mt-1 font-semibold truncate">{p.complaint}</p>
                    
                    {p.isDead ? (
                      <span className="text-[9px] font-mono text-red-500 font-bold mt-2 block">DECEASED</span>
                    ) : p.isOR ? (
                      <span className="text-[9px] font-mono text-emerald-500 font-bold mt-2 block">TRANSFERRED TO OR</span>
                    ) : p.isICU ? (
                      <span className="text-[9px] font-mono text-emerald-500 font-bold mt-2 block">TRANSFERRED TO ICU</span>
                    ) : p.status === 'discharged' ? (
                      <span className="text-[9px] font-mono text-emerald-500 font-bold mt-2 block">DISCHARGED</span>
                    ) : (
                      <div className="grid grid-cols-3 gap-1 border-t border-slate-100 dark:border-hospital-dark-border/40 mt-3 pt-2 text-[10px] font-mono text-slate-400">
                        <div>
                          <span>SPO2</span>
                          <p className={`font-bold mt-0.5 ${p.vitals.spo2 < 92 ? 'text-red-500' : 'text-slate-350'}`}>{p.vitals.spo2}%</p>
                        </div>
                        <div>
                          <span>HR</span>
                          <p className="font-bold text-slate-350 mt-0.5">{p.vitals.hr}</p>
                        </div>
                        <div>
                          <span>BP</span>
                          <p className="font-bold text-slate-350 mt-0.5">{p.vitals.bp}</p>
                        </div>
                      </div>
                    )}
                  </Card>
                </button>
              );
            })}
          </div>
        </div>

        {/* Center Column: Workspace Workstation */}
        <div className="lg:col-span-2 space-y-4">

          {/* Eye-catching Flashing Critical Active Alerts Banner */}
          {patients.some(p => p.status === 'critical' && !p.isDead && !p.isICU && !p.isOR) && (
            <div className="bg-red-650 text-white font-mono text-xs p-3 rounded-xl flex items-center justify-between animate-pulse border border-red-500 shadow-[0_0_15px_rgba(239,68,68,0.2)]">
              <div className="flex items-center space-x-2.5">
                <AlertTriangle className="h-4 w-4 text-white animate-bounce shrink-0" />
                <div>
                  <span className="font-bold tracking-wider block uppercase text-[10px]">CRITICAL ACTIVE ALERTS</span>
                  <span className="text-[10px] text-red-200">
                    {patients
                      .filter(p => p.status === 'critical' && !p.isDead && !p.isICU && !p.isOR)
                      .map(p => `${p.bedLabel} (${p.name})`)
                      .join(', ')}
                  </span>
                </div>
              </div>
              <span className="text-[9px] bg-red-800 text-red-200 px-2 py-0.5 rounded font-bold uppercase shrink-0">CRIT</span>
            </div>
          )}
          
          {/* Main Telemetry vital Monitor Card */}
          <Card className="border-slate-200/80 dark:border-hospital-dark-border dark:bg-slate-950/80 relative overflow-hidden">
            <CardHeader className="pb-3 border-b border-slate-100 dark:border-hospital-dark-border flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-base flex items-center">
                  <HeartPulse className="h-5 w-5 mr-1.5 text-indigo-500 animate-pulse-subtle" />
                  Bedside vital Monitor
                </CardTitle>
                <CardDescription>Continuous telemetry feed for {activePatient.name}.</CardDescription>
              </div>
              <span className="text-[10px] font-mono font-bold bg-slate-100 dark:bg-slate-900 px-2 py-0.5 rounded text-slate-450">
                {activePatient.bedLabel.toUpperCase()}
              </span>
            </CardHeader>
            <CardContent className="pt-4 space-y-4">
              {/* Telemetry statistics panel */}
              <div className="grid grid-cols-4 gap-2.5">
                <div className="p-3 bg-slate-900 border border-slate-850 rounded-xl text-center relative overflow-hidden">
                  <span className="text-[8px] font-mono text-emerald-500 block uppercase font-bold">HEART RATE</span>
                  <p className="text-2xl font-bold font-mono text-emerald-450 tracking-tight mt-1">{activePatient.vitals.hr}</p>
                  <span className="text-[8px] font-mono text-emerald-600 block">bpm</span>
                </div>
                <div className="p-3 bg-slate-900 border border-slate-850 rounded-xl text-center relative overflow-hidden">
                  <span className="text-[8px] font-mono text-cyan-400 block uppercase font-bold">OXYGEN SAT</span>
                  <p className={`text-2xl font-bold font-mono tracking-tight mt-1 ${activePatient.vitals.spo2 < 93 ? 'text-red-500 animate-pulse' : 'text-cyan-400'}`}>
                    {activePatient.vitals.spo2}%
                  </p>
                  <span className="text-[8px] font-mono text-cyan-500 block">SPO2</span>
                </div>
                <div className="p-3 bg-slate-900 border border-slate-850 rounded-xl text-center relative overflow-hidden">
                  <span className="text-[8px] font-mono text-yellow-500 block uppercase font-bold">BP READING</span>
                  <p className="text-2xl font-bold font-mono text-yellow-450 tracking-tight mt-1 truncate">{activePatient.vitals.bp}</p>
                  <span className="text-[8px] font-mono text-yellow-600 block">mmHg</span>
                </div>
                <div className="p-3 bg-slate-900 border border-slate-850 rounded-xl text-center relative overflow-hidden">
                  <span className="text-[8px] font-mono text-pink-500 block uppercase font-bold">TEMP</span>
                  <p className="text-2xl font-bold font-mono text-pink-450 tracking-tight mt-1">{activePatient.vitals.temp}°C</p>
                  <span className="text-[8px] font-mono text-pink-600 block">Core</span>
                </div>
              </div>

              {/* Heart Rhythm Waveform Loop */}
               <LiveHeartbeat hr={activePatient.vitals.hr} status={activePatient.status} isDead={activePatient.isDead || activePatient.isOR || activePatient.isICU || activePatient.status === 'discharged' || activePatient.status === 'idle'} />

              {/* Workstation Actions Panel */}
              <div className="border-t border-slate-100 dark:border-hospital-dark-border pt-4 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold text-slate-700 dark:text-slate-350">Workstation Clinical Panel</h3>
                  {activePatient.assignedNurse && (
                    <span className="text-[8px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 px-2 py-0.5 rounded">
                      Nurse Assigned
                    </span>
                  )}
                </div>
                
                {activePatient.status === 'idle' ? (
                  <div className="p-6 bg-slate-100/50 dark:bg-slate-900/30 border border-slate-150 dark:border-slate-850 rounded-xl text-center space-y-3.5">
                    <p className="text-xs text-slate-400 font-mono leading-relaxed animate-pulse">
                      Bed is currently unoccupied. Telemetry offline. Awaiting patient arrival...
                    </p>
                  </div>
                ) : activePatient.isDead || activePatient.isOR || activePatient.isICU || activePatient.status === 'discharged' ? (
                  <div className="p-6 bg-slate-100/50 dark:bg-slate-900/30 border border-slate-150 dark:border-slate-850 rounded-xl text-center space-y-3.5">
                    <p className="text-xs text-slate-400 font-mono leading-relaxed">
                      {activePatient.isDead 
                        ? 'Bed requires clearing following patient demise.' 
                        : 'Bed is empty. Patient transferred or discharged successfully.'}
                    </p>
                    <Button 
                      variant="primary" 
                      onClick={() => handleCycleBed(activePatient.id)}
                      className="mx-auto text-xs font-mono font-bold bg-indigo-600 hover:bg-indigo-700 text-white py-2 px-5"
                    >
                      Admit Next Patient
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-2">
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={handlePageLabTechnician} 
                        className="text-xs justify-start font-semibold text-slate-700 dark:text-slate-200"
                      >
                        <Clock className="h-3.5 w-3.5 mr-1.5 text-indigo-400" />
                        Page Lab Technician
                      </Button>
                      
                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={() => handleEscalateCall('resident')} 
                        className="text-xs justify-start font-semibold text-slate-700 dark:text-slate-200"
                      >
                        <PhoneCall className="h-3.5 w-3.5 mr-1.5 text-indigo-400" />
                        Escalate to On-Call Registrar
                      </Button>

                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={handleRequestPortableXRay} 
                        className="text-xs justify-start font-semibold text-slate-700 dark:text-slate-200"
                        disabled={activePatient.ctTimer > 0}
                      >
                        <Activity className="h-3.5 w-3.5 mr-1.5 text-indigo-400" />
                        {activePatient.ctTimer > 0 ? `X-Ray: ${activePatient.ctTimer}m` : 'Request Emergency Portable X-Ray'}
                      </Button>

                      <Button 
                        variant="outline" 
                        size="sm" 
                        onClick={handleAssignNurse} 
                        className="text-xs justify-start font-semibold text-slate-700 dark:text-slate-200"
                      >
                        <UserCheck className="h-3.5 w-3.5 mr-1.5 text-indigo-400" />
                        {activePatient.assignedNurse ? 'Unassign Nurse' : 'Assign Dedicated Nurse'}
                      </Button>
                    </div>

                    {/* Labs and Imaging Order Buttons */}
                    <div className="grid grid-cols-2 gap-2 border-t border-slate-100 dark:border-hospital-dark-border/40 pt-3">
                      <div>
                        <Button 
                          variant="secondary" 
                          size="sm" 
                          fullWidth 
                          onClick={handleOrderBloods}
                          disabled={activePatient.labsTimer > 0}
                        >
                          <Database className="h-3.5 w-3.5 mr-1.5 text-indigo-400" />
                          {activePatient.labsTimer > 0 ? `Labs: ${activePatient.labsTimer}m` : 'Request Lab Panels'}
                        </Button>
                      </div>

                      <div>
                        <Button 
                          variant="secondary" 
                          size="sm" 
                          fullWidth 
                          onClick={handleOrderCT}
                          disabled={activePatient.ctTimer > 0}
                        >
                          <Terminal className="h-3.5 w-3.5 mr-1.5 text-indigo-400" />
                          {activePatient.ctTimer > 0 ? `CT: ${activePatient.ctTimer}m` : 'Request Brain/Body CT'}
                        </Button>
                      </div>
                    </div>

                    {/* Labs Results display if available */}
                    {activePatient.orderedLabs.length > 0 && (
                      <div className="p-3 bg-slate-900 border border-slate-850 rounded-xl space-y-1 font-mono text-[10px] text-slate-300">
                        <span className="font-bold text-sky-400 block border-b border-slate-800 pb-1 uppercase">Bloods Results:</span>
                        {activePatient.orderedLabs.map((l, i) => <div key={i}>• {l}</div>)}
                      </div>
                    )}

                    {/* CT results check */}
                    {activePatient.orderedCT && (
                      <div className="p-3 bg-slate-900 border border-slate-850 rounded-xl space-y-1 font-mono text-[10px] text-slate-300">
                        <span className="font-bold text-indigo-400 block border-b border-slate-800 pb-1 uppercase">CT Report:</span>
                        <p>{activePatient.ctResultText || 'No acute CT scan findings detected.'}</p>
                      </div>
                    )}

                    {/* Treatment cabinet */}
                    <div className="space-y-2 border-t border-slate-100 dark:border-hospital-dark-border/40 pt-3">
                      <span className="text-[10px] font-bold font-mono text-slate-450 block uppercase">Treatment Administration</span>
                      <div className="flex flex-wrap gap-2">
                        <Button 
                          variant="secondary" 
                          size="sm" 
                          onClick={() => handleApplyTreatment('fluids')}
                          className={`text-xs ${activePatient.treatments.includes('fluids') ? 'bg-indigo-500 text-white' : ''}`}
                        >
                          IV fluids Bolus
                        </Button>
                        <Button 
                          variant="secondary" 
                          size="sm" 
                          onClick={() => handleApplyTreatment('oxygen')}
                          className={`text-xs ${activePatient.treatments.includes('oxygen') ? 'bg-indigo-500 text-white' : ''}`}
                        >
                          Oxygen titrate
                        </Button>
                        <Button 
                          variant="secondary" 
                          size="sm" 
                          onClick={() => handleApplyTreatment('aspirin')}
                          className={`text-xs ${activePatient.treatments.includes('aspirin') ? 'bg-indigo-500 text-white' : ''}`}
                        >
                          Aspirin Protocol
                        </Button>
                        <Button 
                          variant="secondary" 
                          size="sm" 
                          onClick={() => handleApplyTreatment('antibiotics')}
                          className={`text-xs ${activePatient.treatments.includes('antibiotics') ? 'bg-indigo-500 text-white' : ''}`}
                        >
                          IV Antibiotics
                        </Button>
                        <Button 
                          variant="secondary" 
                          size="sm" 
                          onClick={() => handleApplyTreatment('anticoagulant')}
                          className={`text-xs ${activePatient.treatments.includes('anticoagulant') ? 'bg-indigo-500 text-white' : ''}`}
                        >
                          Heparin IV
                        </Button>
                      </div>
                    </div>

                    {/* Clinical Escalations */}
                    <div className="space-y-2 border-t border-slate-100 dark:border-hospital-dark-border/40 pt-3">
                      <span className="text-[10px] font-bold font-mono text-slate-450 block uppercase">Escalation Workflows</span>
                      <div className="grid grid-cols-2 gap-2">
                        <Button variant="outline" size="sm" onClick={() => handleEscalateCall('resident')} className="text-xs font-bold text-amber-500 border-amber-500/20 hover:bg-amber-500/10">
                          <PhoneCall className="h-3 w-3 mr-1" /> Call Senior Resident
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleEscalateCall('consultant')} className="text-xs font-bold text-amber-500 border-amber-500/20 hover:bg-amber-500/10">
                          <PhoneCall className="h-3 w-3 mr-1" /> Page Consultant
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleEscalateCall('icu')} className="text-xs font-bold text-sky-500 border-sky-500/20 hover:bg-sky-500/10" disabled={icuBeds === 0}>
                          Transfer to ICU ({icuBeds} bed avail)
                        </Button>
                        <Button variant="outline" size="sm" onClick={() => handleEscalateCall('or')} className="text-xs font-bold text-rose-500 border-rose-500/20 hover:bg-rose-500/10" disabled={orTheatres === 0}>
                          Refer to Surgery ({orTheatres} OR avail)
                        </Button>
                      </div>
                    </div>

                    {/* Ward Handovers Observation Board */}
                    <div className="space-y-2 border-t border-slate-100 dark:border-hospital-dark-border/40 pt-3">
                      <span className="text-[10px] font-bold font-mono text-slate-455 block uppercase">Observation Handover decisions</span>
                      <div className="flex items-center space-x-2">
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleDecision(activePatient.id, 'discharge')}
                          className={`text-xs ${observationDecisions[activePatient.id] === 'discharge' ? 'border-indigo-500 text-indigo-400 font-bold' : ''}`}
                        >
                          Discharge Patient
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleDecision(activePatient.id, 'observe')}
                          className={`text-xs ${observationDecisions[activePatient.id] === 'observe' ? 'border-indigo-500 text-indigo-400 font-bold' : ''}`}
                        >
                          Observe overnight
                        </Button>
                        <Button 
                          variant="outline" 
                          size="sm" 
                          onClick={() => handleDecision(activePatient.id, 'escalate')}
                          className={`text-xs ${observationDecisions[activePatient.id] === 'escalate' ? 'border-indigo-500 text-indigo-400 font-bold' : ''}`}
                        >
                          Escalate to morning round
                        </Button>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Interactive telemetry action log stream */}
          <Card className="border-slate-200/80 dark:border-hospital-dark-border bg-slate-900/10 shadow-inner">
            <CardHeader className="pb-2 flex flex-row items-center justify-between">
              <div>
                <CardTitle className="text-xs font-bold flex items-center">
                  <Database className="h-4 w-4 mr-1 text-indigo-500" />
                  Night Shift Ward Telemetry Logs
                </CardTitle>
              </div>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setLogs([{ time: formatTime(shiftTime), message: 'Ward logs cleared.', type: 'info' }])}
                className="text-[10px] text-slate-500 hover:text-slate-350"
              >
                Clear Screen
              </Button>
            </CardHeader>
            <CardContent className="pt-2">
              <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1 font-mono text-[10px] scrollbar-thin">
                {logs.map((l, i) => (
                  <div key={i} className={`flex space-x-2 leading-relaxed ${
                    l.type === 'critical' ? 'text-red-500 font-bold' :
                    l.type === 'warning' ? 'text-amber-500' :
                    l.type === 'success' ? 'text-emerald-500' : 'text-slate-300'
                  }`}>
                    <span className="text-slate-500 shrink-0 select-none">[{l.time}]</span>
                    <span>{l.message}</span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

        </div>

        {/* Right Column: Ward Telemetry Clock, Resources & Observation board */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Shift telemetry board clock */}
          <Card className="border-slate-200 dark:border-hospital-dark-border bg-gradient-to-b from-indigo-500/5 to-transparent relative overflow-hidden">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm">Ward Operations Clock</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center py-2.5 bg-slate-950 rounded-xl border border-slate-800">
                <span className="text-[10px] font-mono text-slate-500 block tracking-wider font-bold">CURRENT SHIFT HOUR</span>
                <p className="text-3xl font-black text-indigo-400 font-mono tracking-tight mt-1">{formatTime(shiftTime)}</p>
                <span className="text-[9px] font-mono text-slate-500 block mt-1">Shift Ends: 08:00 handover</span>
              </div>

              {/* Speed Controllers */}
              <div className="flex justify-center items-center space-x-1.5">
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => { playBeep(); setSpeed('pause'); }}
                  className={`p-1.5 ${speed === 'pause' ? 'bg-slate-100 dark:bg-slate-900 text-indigo-500' : ''}`}
                >
                  <Pause className="h-4 w-4" />
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => { playBeep(); setSpeed('normal'); }}
                  className={`p-1.5 ${speed === 'normal' ? 'bg-slate-100 dark:bg-slate-900 text-indigo-500' : ''}`}
                >
                  <Play className="h-4 w-4" />
                </Button>
                <Button 
                  variant="outline" 
                  size="sm" 
                  onClick={() => { playBeep(); setSpeed('fast'); }}
                  className={`p-1.5 ${speed === 'fast' ? 'bg-slate-100 dark:bg-slate-900 text-indigo-500' : ''}`}
                >
                  <FastForward className="h-4 w-4" />
                </Button>
              </div>

              {/* Fatigue scales */}
              <div className="space-y-1 text-xs">
                <div className="flex justify-between items-center text-[10px] font-mono text-slate-400">
                  <span>Fatigue Levels:</span>
                  <span className={fatigue > 60 ? 'text-red-500 font-bold' : ''}>{fatigue}%</span>
                </div>
                <div className="w-full h-2.5 bg-slate-950 rounded-full overflow-hidden border border-slate-900 flex p-0.5">
                  <div 
                    className={`h-full rounded-full transition-all duration-350 ${
                      fatigue > 75 ? 'bg-gradient-to-r from-red-500 to-rose-600' :
                      fatigue > 50 ? 'bg-gradient-to-r from-amber-500 to-orange-500' :
                      'bg-gradient-to-r from-emerald-500 to-indigo-500'
                    }`} 
                    style={{ width: `${fatigue}%` }}
                  />
                </div>
                {fatigue > 60 && (
                  <span className="text-[8px] font-mono text-red-500 block leading-tight font-semibold mt-1 animate-pulse">
                    WARNING: High Fatigue. Diagnostics processing turnarounds increased by 10 mins.
                  </span>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Department stress and resource counters */}
          <Card className="border-slate-200 dark:border-hospital-dark-border">
            <CardHeader className="pb-3 border-b border-slate-150 dark:border-hospital-dark-border">
              <CardTitle className="text-sm">Resource Telemetry Board</CardTitle>
            </CardHeader>
            <CardContent className="pt-4 space-y-3.5 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Active Nurse Staff:</span>
                <span className="font-mono text-slate-800 dark:text-slate-200 font-bold">{nursesCount} available</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">ICU beds allocation:</span>
                <span className="font-mono text-slate-800 dark:text-slate-200 font-bold">{icuBeds} bed remaining</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-500">Emergency OR capacity:</span>
                <span className="font-mono text-slate-800 dark:text-slate-200 font-bold">{orTheatres} OR remaining</span>
              </div>
              <div className="flex justify-between items-center border-t border-slate-150 dark:border-slate-900 pt-3">
                <span className="text-slate-550">Dept Stress Indicator:</span>
                <span className={`font-mono font-bold ${
                  departmentStress > 70 ? 'text-red-500 animate-pulse' :
                  departmentStress > 40 ? 'text-amber-500' : 'text-emerald-500'
                }`}>{departmentStress}%</span>
              </div>
            </CardContent>
          </Card>

          {/* Ward Rounds Observation Checklist */}
          <Card className="border-slate-200 dark:border-hospital-dark-border">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs uppercase tracking-wider font-mono">End Shift Handover Board</CardTitle>
            </CardHeader>
            <CardContent className="text-xs space-y-4 pt-2">
              <p className="text-[10px] text-slate-450 dark:text-slate-400 leading-normal">
                Observe or escalate all ward round patients to handover care to the day shift.
              </p>
              
              <Button 
                variant="primary" 
                onClick={handleEndShift}
                disabled={shiftTime < 1920}
                className="w-full font-bold bg-indigo-650 hover:bg-indigo-700 text-white text-xs py-2"
              >
                {shiftTime < 1920 ? `Shift active (Ends 08:00)` : 'Complete Shift Handover'}
              </Button>
            </CardContent>
          </Card>

          {/* Dev main controls */}
          <Card className="border-red-500/20 bg-red-500/[0.01]">
            <CardHeader className="pb-2">
              <CardTitle className="text-xs font-mono text-red-500 flex items-center">
                <Terminal className="h-3 w-3 mr-1" /> Dev utilities
              </CardTitle>
            </CardHeader>
            <CardContent className="text-[10px] space-y-2 pt-1 font-mono">
              <Button variant="outline" size="sm" onClick={handleDevTimeSkip} className="w-full text-red-500 border-red-500/20 hover:bg-red-500/10 text-[10px] justify-start py-1">
                Advance Time +2 Hours
              </Button>
              <Button variant="outline" size="sm" onClick={handleDevTriggerArrest} className="w-full text-red-500 border-red-500/20 hover:bg-red-500/10 text-[10px] justify-start py-1">
                Trigger Cardiac Arrest
              </Button>
              <Button variant="outline" size="sm" onClick={handleDevInstantResults} className="w-full text-red-500 border-red-500/20 hover:bg-red-500/10 text-[10px] justify-start py-1">
                Instant Labs results
              </Button>
            </CardContent>
          </Card>
        </div>

      </div>
    </PageContainer>
  );
}
