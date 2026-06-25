'use client';

import React, { useEffect, useState, useRef } from 'react';
import Link from 'next/link';
import { 
  GraduationCap, 
  ArrowLeft, 
  BookOpen, 
  Search, 
  UserCheck, 
  Stethoscope, 
  Clipboard, 
  Award, 
  MessageSquare,
  RefreshCw,
  Sliders,
  AlertCircle,
  Send,
  Sparkles,
  Key,
  CheckCircle2,
  Activity,
  Heart,
  ChevronRight,
  PlusCircle,
  Eye,
  Play,
  FlaskConical,
  Trash2,
  ArrowUp,
  ArrowDown,
  Plus,
  X,
  Clock
} from 'lucide-react';
import { useClinical } from '@/hooks/useClinical';
import { useSound } from '@/hooks/useSound';
import { EmergencyAlertSystem } from '@/components/simulation/EmergencyAlertSystem';
import { formatClinicalTime, formatElapsedTime } from '@/services/timeEngine';
import { getVitalTrend } from '@/types/simulation';
import { PageContainer } from '@/components/ui/PageContainer';
import { SectionHeader } from '@/components/ui/SectionHeader';
import { Button } from '@/components/ui/Button';
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from '@/components/ui/Card';
import { StatusIndicator } from '@/components/ui/StatusIndicator';
import { PatientPortrait } from '@/components/ui/PatientPortrait';
import { SkeletonCard } from '@/components/ui/SkeletonLoader';
import { ClinicalDifficulty, ChatMessage, ClinicalCase, InvestigationCategory } from '@/types/clinical';
import { getSuggestedQuestions, INTENTS } from '@/services/interview';
import { INVESTIGATIONS, getSuggestedListByComplaint } from '@/lib/investigations';
import { DISEASES } from '@/lib/clinicalData';
import { MEDICATIONS } from '@/lib/medications';
import { PROCEDURES } from '@/lib/procedures';
import { PROGRESSION_RULES } from '@/lib/progression';

// --- Canvas-Based ECG Waveform Simulator Component ---
const VitalsECG: React.FC<{ hr: number; currentState: string; diseaseId: string; critical: boolean }> = ({ hr, currentState, diseaseId, critical }) => {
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
    
    ctx.fillStyle = '#0b0f19'; // Matches dark medical console bg
    ctx.fillRect(0, 0, width, height);

    let rhythmType: string = 'normal';
    if (currentState === 'deceased') {
      rhythmType = 'flatline';
    } else if (currentState === 'cardiac-arrest') {
      rhythmType = 'v-fib';
    } else if (currentState === 'respiratory-arrest') {
      rhythmType = 'flatline';
    } else if (diseaseId === 'mi') {
      if (currentState === 'worsening') rhythmType = 'st-depression';
      else if (['critical', 'unstable'].includes(currentState)) rhythmType = 'st-elevation';
    } else if (diseaseId === 'stroke') {
      if (currentState === 'critical') rhythmType = 'lbbb';
    } else if (hr > 100) {
      rhythmType = 'tachycardia';
    }

    const beatInterval = (60 / hr) * 1000;
    let lastBeatTime = Date.now();
    let currentBeatInterval = beatInterval;

    const draw = () => {
      ctx.fillStyle = 'rgba(11, 15, 25, 0.08)';
      ctx.fillRect(0, 0, width, height);

      ctx.strokeStyle = critical ? 'rgba(239, 68, 68, 0.04)' : 'rgba(16, 185, 129, 0.04)';
      ctx.lineWidth = 0.5;
      for (let i = 0; i < width; i += 20) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, height);
        ctx.stroke();
      }
      for (let j = 0; j < height; j += 15) {
        ctx.beginPath();
        ctx.moveTo(0, j);
        ctx.lineTo(width, j);
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.strokeStyle = critical ? '#ef4444' : '#10b981';
      ctx.lineWidth = 2;
      
      const prevX = x;
      x = (x + 2) % width;
      
      if (x < prevX) {
        ctx.fillStyle = '#0b0f19';
        ctx.fillRect(0, 0, 15, height);
      } else {
        ctx.fillStyle = '#0b0f19';
        ctx.fillRect(x, 0, 20, height);
      }

      const now = Date.now();
      const timeSinceBeat = now - lastBeatTime;
      let y = height / 2;

      if (rhythmType === 'afib') {
        y += (Math.random() - 0.5) * 3;
      } else if (rhythmType === 'v-fib') {
        y += (Math.random() - 0.5) * 20;
      } else if (rhythmType === 'flatline') {
        y += (Math.random() - 0.5) * 0.5;
      }

      if (rhythmType === 'v-fib' || rhythmType === 'flatline') {
        // No distinct QRS
      } else if (rhythmType === 'tachycardia') {
        if (timeSinceBeat < 300) {
          const t = timeSinceBeat;
          if (t < 35) {
            y -= Math.sin((t / 35) * Math.PI) * 3;
          } else if (t < 60) {
          } else if (t < 80) {
            y += ((t - 60) / 20) * 5;
          } else if (t < 105) {
            const peakT = (t - 80) / 25;
            y -= Math.sin(peakT * Math.PI) * 24;
          } else if (t < 135) {
            const dipT = (t - 105) / 30;
            y += Math.sin(dipT * Math.PI) * 6;
          } else if (t < 195) {
          } else if (t < 275) {
            const tWaveT = (t - 195) / 80;
            y -= Math.sin(tWaveT * Math.PI) * 4;
          }
        } else if (timeSinceBeat >= beatInterval) {
          lastBeatTime = now;
        }
      } else if (rhythmType === 'st-elevation') {
        if (timeSinceBeat < 400) {
          const t = timeSinceBeat;
          if (t < 50) {
            y -= Math.sin((t / 50) * Math.PI) * 3;
          } else if (t < 90) {
          } else if (t < 110) {
            y += ((t - 90) / 20) * 6;
          } else if (t < 140) {
            const peakT = (t - 110) / 30;
            y -= Math.sin(peakT * Math.PI) * 28;
          } else if (t < 170) {
            const dipT = (t - 140) / 30;
            y += Math.sin(dipT * Math.PI) * 2;
          } else if (t < 280) {
            const stPercent = (t - 170) / 110;
            y -= 8 - Math.sin(stPercent * Math.PI) * 2;
          } else if (t < 380) {
            const tWaveT = (t - 280) / 100;
            y -= 8 + Math.sin(tWaveT * Math.PI) * 6;
          }
        } else if (timeSinceBeat >= beatInterval) {
          lastBeatTime = now;
        }
      } else if (rhythmType === 'st-depression') {
        if (timeSinceBeat < 400) {
          const t = timeSinceBeat;
          if (t < 50) {
            y -= Math.sin((t / 50) * Math.PI) * 3;
          } else if (t < 90) {
          } else if (t < 110) {
            y += ((t - 90) / 20) * 6;
          } else if (t < 140) {
            const peakT = (t - 110) / 30;
            y -= Math.sin(peakT * Math.PI) * 26;
          } else if (t < 175) {
            const dipT = (t - 140) / 35;
            y += Math.sin(dipT * Math.PI) * 12;
          } else if (t < 280) {
            y += 5;
          } else if (t < 380) {
            const tWaveT = (t - 280) / 100;
            y += 5 + Math.sin(tWaveT * Math.PI) * 5;
          }
        } else if (timeSinceBeat >= beatInterval) {
          lastBeatTime = now;
        }
      } else if (rhythmType === 'lbbb') {
        if (timeSinceBeat < 500) {
          const t = timeSinceBeat;
          if (t < 50) {
            y -= Math.sin((t / 50) * Math.PI) * 2;
          } else if (t < 90) {
          } else if (t < 115) {
            y += ((t - 90) / 25) * 3;
          } else if (t < 160) {
            const peakT = (t - 115) / 45;
            y -= Math.sin(peakT * Math.PI) * 16;
          } else if (t < 190) {
            const notchT = (t - 160) / 30;
            y -= 16 - Math.sin(notchT * Math.PI) * 4;
          } else if (t < 235) {
            const peakT2 = (t - 190) / 45;
            y -= 12 + Math.sin(peakT2 * Math.PI) * 6;
          } else if (t < 280) {
            const dipT = (t - 235) / 45;
            y += -18 + Math.sin(dipT * Math.PI) * 24;
          } else if (t < 360) {
            y += 4;
          } else if (t < 460) {
            const tWaveT = (t - 360) / 100;
            y += 4 + Math.sin(tWaveT * Math.PI) * 4;
          }
        } else if (timeSinceBeat >= beatInterval) {
          lastBeatTime = now;
        }
      } else if (rhythmType === 'afib') {
        if (timeSinceBeat < 300) {
          const t = timeSinceBeat;
          if (t < 30) {
          } else if (t < 50) {
            y += ((t - 30) / 20) * 6;
          } else if (t < 80) {
            const peakT = (t - 50) / 30;
            y -= Math.sin(peakT * Math.PI) * 26;
          } else if (t < 115) {
            const dipT = (t - 80) / 35;
            y += Math.sin(dipT * Math.PI) * 9;
          } else if (t < 185) {
          } else if (t < 285) {
            const tWaveT = (t - 185) / 100;
            y -= Math.sin(tWaveT * Math.PI) * 4;
          }
        } else if (timeSinceBeat >= currentBeatInterval) {
          lastBeatTime = now;
          currentBeatInterval = 400 + Math.random() * 750;
        }
      } else {
        // Normal Sinus Rhythm
        if (timeSinceBeat < 400) {
          const t = timeSinceBeat;
          if (t < 50) {
            y -= Math.sin((t / 50) * Math.PI) * 3;
          } else if (t < 90) {
          } else if (t < 110) {
            y += ((t - 90) / 20) * 6;
          } else if (t < 140) {
            const peakT = (t - 110) / 30;
            y -= Math.sin(peakT * Math.PI) * 28;
          } else if (t < 180) {
            const dipT = (t - 140) / 40;
            y += Math.sin(dipT * Math.PI) * 8;
          } else if (t < 280) {
          } else if (t < 380) {
            const tWaveT = (t - 280) / 100;
            y -= Math.sin(tWaveT * Math.PI) * 5;
          }
        } else if (timeSinceBeat >= beatInterval) {
          lastBeatTime = now;
        }
      }

      ctx.moveTo(prevX, height / 2);
      ctx.lineTo(x, y);
      ctx.stroke();

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [hr, currentState, diseaseId, critical]);

  return (
    <div className="relative w-full h-14 bg-slate-950 rounded-lg border border-slate-800 shadow-inner overflow-hidden flex items-center justify-center">
      <canvas 
        ref={canvasRef} 
        width={400} 
        height={56} 
        className="w-full h-full" 
      />
      <div className="absolute top-1 left-2 flex items-center space-x-1.5 text-[8px] font-bold font-mono tracking-widest text-slate-400 select-none">
        <Activity className={`h-2.5 w-2.5 ${critical ? 'text-red-500 animate-pulse' : 'text-emerald-500 animate-pulse-subtle'}`} />
        <span>TELEMETRY FEED (LEAD II) - {currentState === 'deceased' ? 'FLATLINE' : (currentState === 'cardiac-arrest' ? 'V-FIB' : (hr > 100 ? 'TACHYCARDIA' : 'NORMAL SINUS'))}</span>
      </div>
    </div>
  );
};

// --- Dynamic Canvas-Based ECG Waveform Simulator for Diagnostics ---
const ResultEcgWaveform: React.FC<{
  rhythmType: 'normal' | 'st-elevation' | 'afib' | 'tachycardia' | 'lbbb' | 'st-depression';
  abnormal: boolean;
}> = ({ rhythmType, abnormal }) => {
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

    ctx.fillStyle = '#090d16'; // Dark medical bg
    ctx.fillRect(0, 0, width, height);

    // Heart rate configuration per rhythm
    let hr = 75;
    if (rhythmType === 'tachycardia') hr = 130;
    else if (rhythmType === 'afib') hr = 110;
    else if (rhythmType === 'lbbb') hr = 80;

    let beatInterval = (60 / hr) * 1000;
    let lastBeatTime = Date.now();
    let currentBeatInterval = beatInterval;

    const draw = () => {
      // Shimmer overlay tail effect
      ctx.fillStyle = 'rgba(9, 13, 22, 0.08)';
      ctx.fillRect(0, 0, width, height);

      // Grid lines
      ctx.strokeStyle = abnormal ? 'rgba(245, 158, 11, 0.03)' : 'rgba(16, 185, 129, 0.03)';
      ctx.lineWidth = 0.5;
      for (let i = 0; i < width; i += 15) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, height);
        ctx.stroke();
      }
      for (let j = 0; j < height; j += 12) {
        ctx.beginPath();
        ctx.moveTo(0, j);
        ctx.lineTo(width, j);
        ctx.stroke();
      }

      ctx.beginPath();
      ctx.strokeStyle = abnormal ? '#f59e0b' : '#10b981'; // Amber if abnormal, emerald if normal
      ctx.lineWidth = 1.5;

      const prevX = x;
      x = (x + 2) % width;

      // Clear cursor lead
      if (x < prevX) {
        ctx.fillStyle = '#090d16';
        ctx.fillRect(0, 0, 15, height);
      } else {
        ctx.fillStyle = '#090d16';
        ctx.fillRect(x, 0, 20, height);
      }

      const now = Date.now();
      const timeSinceBeat = now - lastBeatTime;
      let y = height / 2;

      // Base chaotic baseline oscillations for Afib
      if (rhythmType === 'afib') {
        y += (Math.random() - 0.5) * 2;
      }

      if (rhythmType === 'tachycardia') {
        // Faster heartbeat cycles
        if (timeSinceBeat < 300) {
          const t = timeSinceBeat;
          if (t < 35) {
            y -= Math.sin((t / 35) * Math.PI) * 3; // P wave
          } else if (t < 60) {
            // PR
          } else if (t < 80) {
            y += ((t - 60) / 20) * 5; // Q wave
          } else if (t < 105) {
            const peakT = (t - 80) / 25;
            y -= Math.sin(peakT * Math.PI) * 20; // R wave
          } else if (t < 135) {
            const dipT = (t - 105) / 30;
            y += Math.sin(dipT * Math.PI) * 6; // S wave
          } else if (t < 195) {
            // ST
          } else if (t < 275) {
            const tWaveT = (t - 195) / 80;
            y -= Math.sin(tWaveT * Math.PI) * 4; // T wave
          }
        } else if (timeSinceBeat >= currentBeatInterval) {
          lastBeatTime = now;
        }
      } else if (rhythmType === 'st-elevation') {
        // STEMI Tombstone elevation
        if (timeSinceBeat < 400) {
          const t = timeSinceBeat;
          if (t < 50) {
            y -= Math.sin((t / 50) * Math.PI) * 3; // P
          } else if (t < 90) {
            // PR
          } else if (t < 110) {
            y += ((t - 90) / 20) * 6; // Q
          } else if (t < 140) {
            const peakT = (t - 110) / 30;
            y -= Math.sin(peakT * Math.PI) * 24; // R
          } else if (t < 170) {
            const dipT = (t - 140) / 30;
            // Elevates back, doesn't dip fully
            y += Math.sin(dipT * Math.PI) * 2;
          } else if (t < 280) {
            // Elevated ST segment (tombstone)
            const stPercent = (t - 170) / 110;
            y -= 8 - Math.sin(stPercent * Math.PI) * 2;
          } else if (t < 380) {
            // Merges into massive T-wave
            const tWaveT = (t - 280) / 100;
            y -= 8 + Math.sin(tWaveT * Math.PI) * 6;
          }
        } else if (timeSinceBeat >= currentBeatInterval) {
          lastBeatTime = now;
        }
      } else if (rhythmType === 'st-depression') {
        // NSTEMI ST depression & T inversion
        if (timeSinceBeat < 400) {
          const t = timeSinceBeat;
          if (t < 50) {
            y -= Math.sin((t / 50) * Math.PI) * 3;
          } else if (t < 90) {
            // PR
          } else if (t < 110) {
            y += ((t - 90) / 20) * 6; // Q
          } else if (t < 140) {
            const peakT = (t - 110) / 30;
            y -= Math.sin(peakT * Math.PI) * 26; // R
          } else if (t < 175) {
            const dipT = (t - 140) / 35;
            y += Math.sin(dipT * Math.PI) * 12; // deep S dip
          } else if (t < 280) {
            // Depressed ST segment
            y += 4;
          } else if (t < 380) {
            // Inverted T-wave (downward)
            const tWaveT = (t - 280) / 100;
            y += 4 + Math.sin(tWaveT * Math.PI) * 5;
          }
        } else if (timeSinceBeat >= currentBeatInterval) {
          lastBeatTime = now;
        }
      } else if (rhythmType === 'lbbb') {
        // Wide slurred QRS, discordant T
        if (timeSinceBeat < 500) {
          const t = timeSinceBeat;
          if (t < 50) {
            y -= Math.sin((t / 50) * Math.PI) * 2; // small P
          } else if (t < 90) {
            // PR
          } else if (t < 115) {
            y += ((t - 90) / 25) * 3; // small Q
          } else if (t < 160) {
            const peakT = (t - 115) / 45;
            y -= Math.sin(peakT * Math.PI) * 16; // Peak R1
          } else if (t < 190) {
            const notchT = (t - 160) / 30;
            y -= 16 - Math.sin(notchT * Math.PI) * 4; // Notched dip
          } else if (t < 235) {
            const peakT2 = (t - 190) / 45;
            y -= 12 + Math.sin(peakT2 * Math.PI) * 6; // Peak R2
          } else if (t < 280) {
            const dipT = (t - 235) / 45;
            y += -18 + Math.sin(dipT * Math.PI) * 24; // wide slurred S
          } else if (t < 360) {
            y += 4; // discordant ST
          } else if (t < 460) {
            const tWaveT = (t - 360) / 100;
            y += 4 + Math.sin(tWaveT * Math.PI) * 4; // inverted T
          }
        } else if (timeSinceBeat >= currentBeatInterval) {
          lastBeatTime = now;
        }
      } else if (rhythmType === 'afib') {
        // Irregular rhythms, absent P wave
        if (timeSinceBeat < 300) {
          const t = timeSinceBeat;
          // No P wave!
          if (t < 30) {
            // PR flat (oscillating)
          } else if (t < 50) {
            y += ((t - 30) / 20) * 6; // Q
          } else if (t < 80) {
            const peakT = (t - 50) / 30;
            y -= Math.sin(peakT * Math.PI) * 26; // R
          } else if (t < 115) {
            const dipT = (t - 80) / 35;
            y += Math.sin(dipT * Math.PI) * 9; // S
          } else if (t < 185) {
            // ST
          } else if (t < 285) {
            const tWaveT = (t - 185) / 100;
            y -= Math.sin(tWaveT * Math.PI) * 4; // T
          }
        } else if (timeSinceBeat >= currentBeatInterval) {
          lastBeatTime = now;
          // AFib is irregularly irregular - randomize next interval
          currentBeatInterval = 400 + Math.random() * 750;
        }
      } else {
        // Normal Sinus Rhythm
        if (timeSinceBeat < 400) {
          const t = timeSinceBeat;
          if (t < 50) {
            y -= Math.sin((t / 50) * Math.PI) * 3; // P
          } else if (t < 90) {
            // PR
          } else if (t < 110) {
            y += ((t - 90) / 20) * 6; // Q
          } else if (t < 140) {
            const peakT = (t - 110) / 30;
            y -= Math.sin(peakT * Math.PI) * 26; // R
          } else if (t < 180) {
            const dipT = (t - 140) / 40;
            y += Math.sin(dipT * Math.PI) * 8; // S
          } else if (t < 280) {
            // ST
          } else if (t < 380) {
            const tWaveT = (t - 280) / 100;
            y -= Math.sin(tWaveT * Math.PI) * 5; // T
          }
        } else if (timeSinceBeat >= currentBeatInterval) {
          lastBeatTime = now;
        }
      }

      ctx.moveTo(prevX, height / 2);
      ctx.lineTo(x, y);
      ctx.stroke();

      animationFrameId = requestAnimationFrame(draw);
    };

    draw();

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [rhythmType, abnormal]);

  return (
    <div className="relative w-full h-12 bg-slate-950 rounded-lg border border-slate-900 shadow-inner overflow-hidden flex items-center justify-center">
      <canvas
        ref={canvasRef}
        width={350}
        height={48}
        className="w-full h-full"
      />
      <div className="absolute top-1 left-2 flex items-center space-x-1 text-[7px] font-bold font-mono tracking-widest text-slate-500 select-none">
        <Activity className={`h-2.5 w-2.5 ${abnormal ? 'text-amber-500 animate-pulse' : 'text-emerald-500 animate-pulse-subtle'}`} />
        <span>RHYTHM FEED ({rhythmType.toUpperCase()})</span>
      </div>
    </div>
  );
};

// --- Interactive Auscultation Chest Map Component ---
const AuscultationTorso: React.FC<{
  signs: {
    cardiovascular?: string;
    respiratory?: string;
    gastrointestinal?: string;
  };
  examination?: ClinicalCase['examination'];
  performedExams: Record<string, boolean>;
  onPlayBeep: () => void;
}> = ({ signs, examination, performedExams, onPlayBeep }) => {
  const [selectedZone, setSelectedZone] = useState<string | null>(null);

  const isExamPerformed = (id: string) => {
    if (id === 'heart') return performedExams['cardiovascular.auscultation'];
    if (id === 'lung_left' || id === 'lung_right') return performedExams['respiratory.auscultation'];
    if (id === 'abdomen') return performedExams['gastrointestinal.auscultation'];
    return false;
  };

  const zones = [
    { 
      id: 'heart', 
      label: 'Cardiac Auscultation', 
      cx: 95, 
      cy: 135, 
      r: 6, 
      desc: isExamPerformed('heart')
        ? (examination?.cardiovascular.auscultation.finding || signs.cardiovascular || 'Normal S1/S2 heard. Regular rate, no murmur.')
        : 'Locked: Perform cardiovascular auscultation in the Bedside Exam tab first.'
    },
    { 
      id: 'lung_left', 
      label: 'Left Upper Lung Field', 
      cx: 120, 
      cy: 125, 
      r: 6.5, 
      desc: isExamPerformed('lung_left')
        ? (examination?.respiratory.auscultation.finding || signs.respiratory || 'Breath sounds clear bilaterally, normal chest rise.')
        : 'Locked: Perform lung auscultation in the Bedside Exam tab first.'
    },
    { 
      id: 'lung_right', 
      label: 'Right Upper Lung Field', 
      cx: 80, 
      cy: 125, 
      r: 6.5, 
      desc: isExamPerformed('lung_right')
        ? (examination?.respiratory.auscultation.finding || signs.respiratory || 'Breath sounds clear bilaterally, normal chest rise.')
        : 'Locked: Perform lung auscultation in the Bedside Exam tab first.'
    },
    { 
      id: 'abdomen', 
      label: 'Abdomen Bowel Check', 
      cx: 100, 
      cy: 170, 
      r: 7, 
      desc: isExamPerformed('abdomen')
        ? (examination?.gastrointestinal.auscultation.finding || signs.gastrointestinal || 'Soft, non-distended. Bowel sounds active.')
        : 'Locked: Perform abdominal auscultation in the Bedside Exam tab first.'
    }
  ];

  const handleZoneClick = (id: string) => {
    onPlayBeep();
    setSelectedZone(id);
  };

  const selectedZoneObj = zones.find(z => z.id === selectedZone);
  const displayResult = selectedZoneObj ? selectedZoneObj.desc : "Click a stethoscope node to auscultate patient zones.";

  return (
    <Card className="border-slate-200 dark:border-hospital-dark-border shadow-sm">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm">Bedside Anatomy Auscultator</CardTitle>
        <CardDescription className="text-[10px]">Interact with the chest mapping nodes.</CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="relative border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/40 rounded-xl p-3 flex items-center justify-center overflow-hidden">
          
          <svg viewBox="0 0 200 200" className="w-36 h-36 text-slate-350 dark:text-slate-700">
            <path 
              d="M 60 200 L 60 160 Q 60 115 85 110 L 85 90 Q 75 90 75 55 C 75 25 125 25 125 55 Q 125 90 115 90 L 115 110 Q 140 115 140 160 L 140 200 Z" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="2" 
            />
            <path d="M 80 120 Q 95 124 110 120 M 75 135 Q 95 139 115 135 M 70 150 Q 95 154 120 150" stroke="currentColor" strokeWidth="1" strokeOpacity="0.35" fill="none" />
            
            {zones.map((z) => (
              <g key={z.id} className="cursor-pointer group" onClick={() => handleZoneClick(z.id)}>
                <circle
                  cx={z.cx}
                  cy={z.cy}
                  r={z.r + 3.5}
                  fill="transparent"
                  className="group-hover:fill-medical-blue-500/10"
                />
                <circle
                  cx={z.cx}
                  cy={z.cy}
                  r={z.r}
                  fill={selectedZone === z.id ? '#10b981' : '#0284c7'}
                  className="transition-all duration-300 animate-pulse"
                  opacity={selectedZone === z.id ? 0.9 : 0.6}
                />
                <circle
                  cx={z.cx}
                  cy={z.cy}
                  r={z.r - 2.5}
                  fill="white"
                />
              </g>
            ))}
          </svg>

          <div className="absolute top-2 right-2 text-[8px] font-mono font-bold text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded shadow-sm">
            Chest Map
          </div>
        </div>

        <div className="bg-slate-900 border border-slate-800 p-2.5 rounded-lg text-[11px] leading-normal font-mono">
          <span className="text-[8px] text-slate-400 font-bold block uppercase tracking-wider mb-1">
            {selectedZone ? `ZONE: ${zones.find(z => z.id === selectedZone)?.label}` : 'STETHOSCOPE OUTFLOW'}
          </span>
          <p className="text-emerald-400 leading-relaxed">
            {displayResult}
          </p>
        </div>
      </CardContent>
    </Card>
  );
};

export default function StudentWardPage() {
  const { 
    activeCase, 
    activePatient, 
    activeDisease, 
    loading, 
    error, 
    chatLog,
    analytics,
    performedExams,
    examAnalytics,
    orderedInvestigations,
    investigationAnalytics,
    differentialBoard,
    reasoningAnalytics,
    loadRandomCase, 
    clearActiveSession,
    askPatient,
    exploreCategory,
    performExamination,
    orderInvestigation,
    reviewInvestigation,
    addDifferential,
    removeDifferential,
    updateConfidence,
    updateRank,
    linkEvidence,
    unlinkEvidence,
    setWorkingDiagnosis,
    updateClinicalNotes,
    managementPlan,
    managementAnalytics,
    prescribeMedication,
    deprescribeMedication,
    performProcedure,
    cancelProcedure,
    submitSurgicalReferral,
    cancelSurgicalReferral,
    toggleMonitoringOrder,
    updateManagementNotes,
    submitFinalDiagnosis,
    simTimeElapsed,
    isPaused,
    setIsPaused,
    emergencies,
    simulationAnalytics,
    triggerEmergencyIntervention,
    resetSimulation,
    activeEmergencies,
    clinicalTimeline,
    vitalsHistory,
    effectiveSimTimeElapsed,
    caseSeverity,
    outcomeResult
  } = useClinical();

  const { playBeep, playAlert, playLabNotification } = useSound();
  
  const renderTrendIcon = (direction: 'up' | 'down' | 'stable') => {
    if (direction === 'up') return <ArrowUp className="h-3 w-3 text-emerald-500 inline ml-0.5" />;
    if (direction === 'down') return <ArrowDown className="h-3 w-3 text-rose-500 inline ml-0.5" />;
    return null;
  };

  const getOutcomeTheme = (category: string) => {
    switch (category) {
      case 'recovered':
      case 'improved':
        return {
          bg: 'bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-950/80 dark:to-teal-950/80',
          border: 'border-emerald-500/30',
          text: 'text-emerald-450 dark:text-emerald-400',
          lightBg: 'bg-emerald-50/10 dark:bg-emerald-950/20',
          bullet: '✓'
        };
      case 'stable':
        return {
          bg: 'bg-gradient-to-r from-cyan-600 to-blue-600 dark:from-cyan-950/80 dark:to-blue-950/80',
          border: 'border-cyan-500/30',
          text: 'text-cyan-455 dark:text-cyan-400',
          lightBg: 'bg-cyan-50/10 dark:bg-cyan-950/20',
          bullet: '•'
        };
      case 'complicated-recovery':
      case 'critical-survival':
        return {
          bg: 'bg-gradient-to-r from-amber-600 to-orange-600 dark:from-amber-950/80 dark:to-orange-950/80',
          border: 'border-amber-500/30',
          text: 'text-amber-500 dark:text-amber-400',
          lightBg: 'bg-amber-50/10 dark:bg-amber-950/20',
          bullet: '⚠'
        };
      case 'deceased':
      default:
        return {
          bg: 'bg-gradient-to-r from-red-750 to-rose-800 dark:from-red-950/80 dark:to-rose-950/80',
          border: 'border-red-500/30',
          text: 'text-red-500 dark:text-red-400',
          lightBg: 'bg-red-50/10 dark:bg-red-950/20',
          bullet: '🚨'
        };
    }
  };

  const [selectedDifficulty, setSelectedDifficulty] = useState<ClinicalDifficulty>('easy');
  const [submitConfidence, setSubmitConfidence] = useState<number>(85);
  const [activeTab, setActiveTab] = useState<'intake' | 'interview' | 'exam' | 'diagnostics' | 'differential' | 'treatment'>('intake');
  
  // Tab states for exam panel
  const [selectedExamCat, setSelectedExamCat] = useState<string>('general');
  const [selectedExamSec, setSelectedExamSec] = useState<string>('appearance');
  const [examLoading, setExamLoading] = useState<boolean>(false);

  // Tab states for diagnostics panel
  const [diagSearchQuery, setDiagSearchQuery] = useState<string>('');
  const [selectedDiagCat, setSelectedDiagCat] = useState<string>('all');
  const [selectedQueueId, setSelectedQueueId] = useState<string | null>(null);

  // Tab states for Differential Board
  const [diffSearchQuery, setDiffSearchQuery] = useState<string>('');
  const [selectedDiffId, setSelectedDiffId] = useState<string | null>(null);

  // Tab states for Treatment & Management Tab
  const [medSearchQuery, setMedSearchQuery] = useState<string>('');
  const [medFilterCat, setMedFilterCat] = useState<string>('all');
  const [selectedMedId, setSelectedMedId] = useState<string | null>(null);
  const [dosageInput, setDosageInput] = useState<string>('');
  const [routeInput, setRouteInput] = useState<string>('Oral');
  const [freqInput, setFreqInput] = useState<string>('Once');

  const [refSpecialty, setRefSpecialty] = useState<'cardiology' | 'general-surgery' | 'neurosurgery' | 'cardiothoracic'>('cardiology');
  const [refPriority, setRefPriority] = useState<'routine' | 'urgent' | 'emergent'>('routine');
  const [refReason, setRefReason] = useState<string>('');

  const filteredMedications = MEDICATIONS.filter(med => {
    const matchesSearch = med.name.toLowerCase().includes(medSearchQuery.toLowerCase()) ||
                          med.description.toLowerCase().includes(medSearchQuery.toLowerCase()) ||
                          med.id.toLowerCase().includes(medSearchQuery.toLowerCase());
    const matchesCat = medFilterCat === 'all' || med.category === medFilterCat;
    return matchesSearch && matchesCat;
  });

  const [questionInput, setQuestionInput] = useState<string>('');
  const [geminiKeyInput, setGeminiKeyInput] = useState<string>('');
  const [showKeyModal, setShowKeyModal] = useState<boolean>(false);
  const [isAiConfigured, setIsAiConfigured] = useState<boolean>(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Sync selected differential ID with entries
  useEffect(() => {
    if (!differentialBoard || !differentialBoard.entries) return;
    const entryIds = Object.keys(differentialBoard.entries);
    if (entryIds.length > 0 && (!selectedDiffId || !entryIds.includes(selectedDiffId))) {
      setSelectedDiffId(entryIds[0]);
    } else if (entryIds.length === 0) {
      setSelectedDiffId(null);
    }
  }, [differentialBoard, selectedDiffId]);

  // Reusable Categories definition for physical exams
  const examCategories = [
    {
      id: 'general',
      label: 'General Examination',
      sections: [
        { id: 'appearance', label: 'Appearance & Distress' },
        { id: 'skin', label: 'Skin Color & Turgor' },
        { id: 'extremities', label: 'Extremities (Edema/Club)' },
        { id: 'hydration', label: 'Hydration State' }
      ]
    },
    {
      id: 'cardiovascular',
      label: 'Cardiovascular Examination',
      sections: [
        { id: 'inspection', label: 'Inspection (Chest Scars)' },
        { id: 'palpation', label: 'Palpation (Apex Beat)' },
        { id: 'auscultation', label: 'Cardiac Auscultation' },
        { id: 'perfusion', label: 'JVP & Pulses' }
      ]
    },
    {
      id: 'respiratory',
      label: 'Respiratory Examination',
      sections: [
        { id: 'inspection', label: 'Inspection (Accessory Muscle)' },
        { id: 'palpation', label: 'Palpation (Chest Expansion)' },
        { id: 'percussion', label: 'Lung Percussion' },
        { id: 'auscultation', label: 'Lung Auscultation' }
      ]
    },
    {
      id: 'gastrointestinal',
      label: 'Gastrointestinal Examination',
      sections: [
        { id: 'inspection', label: 'Abdominal Inspection' },
        { id: 'palpation', label: 'Abdominal Palpation' },
        { id: 'percussion', label: 'Abdominal Percussion' },
        { id: 'auscultation', label: 'Abdominal Auscultation' }
      ]
    },
    {
      id: 'neurological',
      label: 'Neurological Examination',
      sections: [
        { id: 'mentalStatus', label: 'Mental Status (GCS)' },
        { id: 'cranialNerves', label: 'Cranial Nerves (CN II-XII)' },
        { id: 'motor', label: 'Motor Power & Reflexes' },
        { id: 'sensory', label: 'Sensory Assessment' },
        { id: 'coordination', label: 'Coordination & Gait' }
      ]
    }
  ];

  // Sync with localStorage Gemini Key on mount
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const key = localStorage.getItem('differential_gemini_api_key');
      setIsAiConfigured(!!key);
      if (key) setGeminiKeyInput(key);
    }
  }, []);

  const handleSaveApiKey = () => {
    playBeep();
    if (geminiKeyInput.trim()) {
      localStorage.setItem('differential_gemini_api_key', geminiKeyInput.trim());
      setIsAiConfigured(true);
    } else {
      localStorage.removeItem('differential_gemini_api_key');
      setIsAiConfigured(false);
    }
    setShowKeyModal(false);
  };

  // Load a random easy case on mount if no active case exists
  useEffect(() => {
    if (!activeCase && !loading) {
      loadRandomCase('easy');
    }
  }, [activeCase, loading, loadRandomCase]);

  // Vitals Monitor alerts play on load/change
  useEffect(() => {
    if (activePatient) {
      const v = activePatient.vitalSigns;
      const hasAbnormal = v.spo2 < 94 || v.temp > 38 || v.temp < 36 || v.hr > 100 || v.hr < 60 || v.rr > 20 || v.rr < 12;
      
      if (hasAbnormal) {
        const t = setTimeout(() => playAlert(), 600);
        return () => clearTimeout(t);
      } else {
        const t = setTimeout(() => playLabNotification(), 300);
        return () => clearTimeout(t);
      }
    }
  }, [activePatient]);

  // Sound notification trigger when tests complete
  const prevCompletedCountRef = useRef<number>(0);
  useEffect(() => {
    if (!activePatient) {
      prevCompletedCountRef.current = 0;
      return;
    }
    const completedCount = Object.values(orderedInvestigations).filter(
      item => item.status === 'completed' || item.status === 'reported'
    ).length;

    if (completedCount > prevCompletedCountRef.current) {
      playLabNotification();
    }
    prevCompletedCountRef.current = completedCount;
  }, [orderedInvestigations, activePatient, playLabNotification]);

  // Auto-scroll chat log to bottom
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatLog]);

  const handleNextPatient = async () => {
    playBeep();
    const success = await loadRandomCase(selectedDifficulty);
    if (success) {
      setActiveTab('intake');
      setSelectedExamCat('general');
      setSelectedExamSec('appearance');
    }
  };

  const handleClearSession = () => {
    playBeep();
    clearActiveSession();
  };

  const handleSendQuestion = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!questionInput.trim()) return;

    playBeep();
    const qText = questionInput;
    setQuestionInput('');
    await askPatient(qText);
  };

  const handleCategoryClick = async (intent: string, label: string) => {
    playBeep();
    await exploreCategory(intent, label);
  };

  const handlePerformExam = (cat: string, sec: string) => {
    playBeep();
    setExamLoading(true);
    // Simulate minor loading delay for progressive discovery realism
    setTimeout(() => {
      performExamination(cat, sec);
      setExamLoading(false);
      playLabNotification();
    }, 400);
  };

  // Vital Signs alarm checker
  const isVitalAbnormal = (key: 'temp' | 'hr' | 'bp' | 'spo2' | 'rr', value: any) => {
    if (!activePatient) return false;
    switch (key) {
      case 'temp':
        return value > 38.0 || value < 36.0;
      case 'hr':
        return value > 100 || value < 60;
      case 'spo2':
        return value < 94;
      case 'rr':
        return value > 20 || value < 12;
      case 'bp':
        try {
          const sys = parseInt(value.split('/')[0], 10);
          const dia = parseInt(value.split('/')[1], 10);
          return sys > 120 || sys < 100 || dia > 90 || dia < 70;
        } catch {
          return false;
        }
      default:
        return false;
    }
  };

  const getOverallAlertSeverity = () => {
    if (!activePatient) return 'normal';
    const v = activePatient.vitalSigns;
    if (v.spo2 < 92 || v.rr > 25 || v.hr > 120 || v.hr < 50) return 'critical';
    if (v.spo2 < 94 || v.temp > 38 || v.temp < 36 || v.hr > 100 || v.hr < 60 || v.rr > 20 || v.rr < 12) return 'warning';
    return 'normal';
  };

  const alertSeverity = getOverallAlertSeverity();

  const getAuraClass = (personality: string) => {
    switch (personality) {
      case 'Anxious': return 'aura-anxious border-amber-500';
      case 'Angry': return 'aura-angry border-red-500';
      case 'Confused': return 'aura-confused border-indigo-500';
      case 'Cooperative': return 'aura-cooperative border-emerald-500';
      case 'Reserved': return 'aura-reserved border-slate-350 dark:border-slate-800';
      default: return '';
    }
  };

  const guidedCategories = [
    { intent: INTENTS.CHIEF_COMPLAINT, label: 'Chief Complaint' },
    { intent: INTENTS.TIMELINE, label: 'Onset & Timeline' },
    { intent: INTENTS.SYMPTOMS, label: 'Symptom Details' },
    { intent: INTENTS.PAST_HISTORY, label: 'Past Medical History' },
    { intent: INTENTS.MEDICATIONS, label: 'Medications & Allergies' },
    { intent: INTENTS.FAMILY_HISTORY, label: 'Family History' },
    { intent: INTENTS.SOCIAL_HISTORY, label: 'Social & Occupation' },
    { intent: INTENTS.LIFESTYLE, label: 'Lifestyle Factors' },
  ];

  const exploredIntents = chatLog.map(m => m.intent || '').filter(Boolean);
  const suggestionQuestions = activeCase ? getSuggestedQuestions(activeCase, exploredIntents) : [];

  // Helper to extract specific subsection from active case findings
  const getExamSubSection = (catId: string, secId: string) => {
    if (!activeCase || !activeCase.examination) return null;
    const cat = activeCase.examination[catId as keyof typeof activeCase.examination] as any;
    if (!cat) return null;
    return cat[secId] || null;
  };

  const activeSubSection = getExamSubSection(selectedExamCat, selectedExamSec);
  const totalExamSectionsCount = examCategories.reduce((acc, cat) => acc + cat.sections.length, 0);

  // Helper to resolve investigation results (dynamic normal fallback)
  const getInvestigationResult = (id: string) => {
    if (!activeCase) return null;
    if (activeCase.investigations && activeCase.investigations[id]) {
      return activeCase.investigations[id];
    }
    const definition = INVESTIGATIONS.find(t => t.id === id);
    if (!definition) return null;
    if (definition.resultType === 'imaging' || definition.resultType === 'text') {
      return {
        abnormal: false,
        report: `${definition.name} Report:\nNormal study. No acute pathological findings.\nFindings are within standard physiological reference limits.`
      };
    }
    return {
      abnormal: false,
      value: definition.referenceRange ? `Normal (${definition.referenceRange.split(';')[0]})` : 'Normal'
    };
  };

  const diagCategories: { id: 'all' | InvestigationCategory; label: string }[] = [
    { id: 'all', label: 'All Diagnostics' },
    { id: 'blood', label: 'Blood Tests' },
    { id: 'urine', label: 'Urine Tests' },
    { id: 'cardiology', label: 'Cardiology' },
    { id: 'respiratory', label: 'Respiratory' },
    { id: 'gastrointestinal', label: 'Gastrointestinal' },
    { id: 'neurology', label: 'Neurology' },
    { id: 'infectious', label: 'Infectious' },
  ];

  const filteredInvestigations = INVESTIGATIONS.filter(inv => {
    const matchesSearch = inv.name.toLowerCase().includes(diagSearchQuery.toLowerCase()) ||
                          inv.description.toLowerCase().includes(diagSearchQuery.toLowerCase()) ||
                          inv.id.toLowerCase().includes(diagSearchQuery.toLowerCase());
    const matchesCat = selectedDiagCat === 'all' || inv.category === selectedDiagCat;
    return matchesSearch && matchesCat;
  });

  const suggestedIds = activeCase ? getSuggestedListByComplaint(activeCase.chiefComplaint) : [];
  const suggestedInvestigations = INVESTIGATIONS.filter(inv => suggestedIds.includes(inv.id));
  const orderedList = Object.values(orderedInvestigations).sort((a, b) => b.orderedAtEpoch - a.orderedAtEpoch);

  return (
    <PageContainer>
      {/* Settings Modal for Gemini Configuration */}
      {showKeyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-sm px-4">
          <Card className="max-w-md w-full border-slate-200 dark:border-slate-800 animate-slide-in shadow-xl bg-white dark:bg-slate-950">
            <CardHeader>
              <div className="flex items-center space-x-2 text-medical-blue-500">
                <Sparkles className="h-5 w-5 animate-pulse" />
                <CardTitle className="text-base">Gemini Simulation Settings</CardTitle>
              </div>
              <CardDescription className="text-xs">
                Enhance your free-text interviews with Google Gemini 1.5 Flash. Leaving this blank falls back to our robust keyword-intent engine.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-500 block">Gemini API Key</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-slate-400">
                    <Key className="h-4 w-4" />
                  </span>
                  <input 
                    type="password"
                    value={geminiKeyInput}
                    onChange={(e) => setGeminiKeyInput(e.target.value)}
                    placeholder="AIzaSy..."
                    className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-4 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <Button variant="ghost" size="sm" onClick={() => setShowKeyModal(false)}>
                  Cancel
                </Button>
                <Button variant="primary" size="sm" onClick={handleSaveApiKey}>
                  Save Settings
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Ward rounds Title Bar */}
      <SectionHeader
        title="Student Ward Rounds"
        description="Master the fundamentals of history taking and physical examination in a self-paced, stable hospital environment."
        action={
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-2.5 bg-slate-900 border border-slate-800 rounded-lg p-1.5 px-3 text-xs font-mono font-bold text-slate-200">
              <Activity className="h-3.5 w-3.5 text-emerald-500 animate-pulse shrink-0" />
              <div className="flex items-center space-x-1.5">
                <span className="text-emerald-450 font-mono">
                  {(() => {
                    const limit = (activeCase?.difficulty === 'hard' || activeCase?.difficulty === 'expert') ? 1800 : 1200;
                    const rem = Math.max(0, limit - simTimeElapsed);
                    const m = Math.floor(rem / 60);
                    const s = rem % 60;
                    return `Time Remaining: ${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
                  })()}
                </span>
              </div>
              <span className="text-slate-700">|</span>
              <button 
                onClick={() => { playBeep(); setIsPaused(!isPaused); }} 
                className={`hover:text-white transition-all flex items-center space-x-1 ${isPaused ? 'text-amber-500 animate-pulse' : 'text-slate-400'}`}
              >
                <span>{isPaused ? '▶️ RESUME' : '⏸️ PAUSE'}</span>
              </button>
            </div>
            
            <Link href="/dashboard">
              <Button variant="secondary" size="sm" onClick={playBeep}>
                <ArrowLeft className="h-4 w-4 mr-2" />
                Return to Hub
              </Button>
            </Link>
          </div>
        }
      />

      {/* EMERGENCY ALERT SYSTEM */}
      {activePatient && activeEmergencies && activeEmergencies.length > 0 && (
        <EmergencyAlertSystem
          activeEmergencies={activeEmergencies}
          patientState={activePatient.currentState}
          simTimeElapsed={simTimeElapsed}
          onPerformProcedure={(procId) => {
            playAlert();
            performProcedure(procId, procId.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase()));
          }}
        />
      )}

      {error && (
        <div className="mb-6 p-4 rounded-xl border border-critical-red-200 bg-critical-red-50/40 text-critical-red-600 flex items-center space-x-2 text-sm">
          <AlertCircle className="h-5 w-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <SkeletonCard />
            <SkeletonCard />
          </div>
          <div className="space-y-6">
            <SkeletonCard />
          </div>
        </div>
      ) : activeCase && activePatient ? (
        <div className={`grid grid-cols-1 lg:grid-cols-6 gap-6 animate-slide-in rounded-xl p-1 transition-all ${
          emergencies.length > 0 ? 'border-2 border-red-500/80 shadow-[0_0_15px_rgba(239,68,68,0.5)] animate-pulse' : ''
        }`} key={activePatient.id}>
          
          {/* Workstation Controls & Portrait (Left Column) */}
          <div className="lg:col-span-1 space-y-4">
            <h2 className="text-xs font-bold font-mono text-slate-400 dark:text-slate-550 uppercase tracking-wider">
              Workstation Panel
            </h2>
            
            {/* Patient Admitting Profile */}
            <Card className={`border overflow-hidden transition-all duration-300 bg-white dark:bg-slate-950 ${getAuraClass(activeCase.personality)}`}>
              <CardContent className="p-4 flex flex-col items-center text-center space-y-3">
                <div className="relative">
                  <PatientPortrait 
                    id={activePatient.portrait} 
                    className="h-20 w-20 shrink-0" 
                  />
                  <span className="absolute -bottom-1 -right-1.5 text-[8px] font-bold font-mono px-1.5 py-0.5 rounded shadow bg-slate-100 dark:bg-slate-800 text-slate-500">
                    {activePatient.age}yo {activePatient.sex === 'Male' ? 'M' : 'F'}
                  </span>
                </div>

                <div className="space-y-1">
                  <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">{activePatient.name}</h3>
                  <p className="text-[10px] text-slate-550 dark:text-slate-400 font-mono tracking-tight capitalize">
                    {activePatient.occupation}
                  </p>
                </div>

                {/* Historian & Personality Indicators */}
                <div className="flex flex-col gap-1 w-full pt-1">
                  <div className="flex justify-between items-center text-[10px] border-b border-slate-100 dark:border-slate-900 pb-1">
                    <span className="text-slate-450 font-mono uppercase tracking-wider">BEHAVIOR:</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">{activeCase.personality}</span>
                  </div>
                  <div className="flex justify-between items-center text-[10px] border-b border-slate-100 dark:border-slate-900 pb-1">
                    <span className="text-slate-450 font-mono uppercase tracking-wider">RELIABILITY:</span>
                    <span className={`font-semibold ${
                      activeCase.historianQuality === 'Excellent Historian' ? 'text-emerald-500' :
                      activeCase.historianQuality === 'Average Historian' ? 'text-slate-500' :
                      'text-amber-500'
                    }`}>{activeCase.historianQuality.split(' ')[0]}</span>
                  </div>
                </div>

                <div className="pt-1 flex items-center justify-center">
                  <StatusIndicator status={activePatient.currentState} label="Stable Intake" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-slate-200/80 dark:border-hospital-dark-border shadow-sm">
              <CardContent className="p-3.5 space-y-3.5">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold font-mono text-slate-450 dark:text-slate-550 uppercase tracking-wider block">
                    Ward Admissions
                  </label>
                  <select 
                    value={selectedDifficulty} 
                    onChange={(e) => setSelectedDifficulty(e.target.value as ClinicalDifficulty)}
                    className="w-full rounded-lg border border-slate-200 bg-white p-2 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                  >
                    <option value="easy">Easy (Classic Textbook)</option>
                    <option value="medium">Medium (Missing Clues)</option>
                    <option value="hard">Hard (Confounding Factors)</option>
                    <option value="expert">Expert (Complex cases)</option>
                  </select>
                </div>

                <Button 
                  variant="primary" 
                  fullWidth 
                  size="sm" 
                  onClick={handleNextPatient}
                  className="text-xs font-bold py-2 flex items-center justify-center"
                >
                  <RefreshCw className="h-3.5 w-3.5 mr-1.5" />
                  Load Next Patient
                </Button>

                {/* Gemini Engine Toggle */}
                <div className="border-t border-slate-100 dark:border-slate-900 pt-2.5 flex items-center justify-between text-[10px]">
                  <div className="flex items-center space-x-1.5 text-slate-500 dark:text-slate-400">
                    <Sparkles className={`h-3.5 w-3.5 ${isAiConfigured ? 'text-medical-blue-500' : 'text-slate-400'}`} />
                    <span className="font-semibold">AI Interaction Mode</span>
                  </div>
                  <button 
                    onClick={() => { playBeep(); setShowKeyModal(true); }}
                    className={`font-mono px-2 py-0.5 rounded font-bold transition-all border ${
                      isAiConfigured 
                        ? 'bg-medical-blue-50 border-medical-blue-200 text-medical-blue-600 dark:bg-medical-blue-950/20 dark:text-blue-300 dark:border-blue-900/40' 
                        : 'bg-slate-100 border-slate-200 text-slate-500 dark:bg-slate-900 dark:border-slate-800'
                    }`}
                  >
                    {isAiConfigured ? 'Enhanced' : 'Standard'}
                  </button>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Vitals Telemetry Desk and Consultation Room (Center Columns) */}
          <div className="lg:col-span-4 space-y-5">
            
            {/* BEDSIDE TELEMETRY MONITOR */}
            <Card className={`border shadow-sm dark:bg-slate-950/90 overflow-hidden ${
              alertSeverity === 'critical' ? 'animate-pulse-red-bg' :
              alertSeverity === 'warning' ? 'animate-pulse-yellow-bg' :
              'border-slate-200 dark:border-hospital-dark-border'
            }`}>
              <CardContent className="p-4 space-y-3">
                <VitalsECG 
                  hr={activePatient.vitalSigns.hr} 
                  currentState={activePatient.currentState} 
                  diseaseId={activeCase.diseaseId} 
                  critical={alertSeverity === 'critical'} 
                />

                {/* Grid of Vitals Boxes */}
                <div className="grid grid-cols-5 gap-2 text-center select-none pt-0.5">
                  <div className={`p-2 rounded-lg border transition-all ${
                    isVitalAbnormal('temp', activePatient.vitalSigns.temp)
                      ? 'border-amber-400/50 bg-amber-50/20 dark:bg-amber-950/10 text-amber-500 animate-pulse'
                      : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                  }`}>
                    <span className="text-[7.5px] font-bold font-mono text-slate-450 dark:text-slate-550 block">TEMP</span>
                    <span className="text-xs font-bold font-mono flex items-center justify-center">
                      {activePatient.vitalSigns.temp} °C
                      {renderTrendIcon(getVitalTrend(vitalsHistory.temp))}
                    </span>
                  </div>
                  <div className={`p-2 rounded-lg border transition-all ${
                    isVitalAbnormal('hr', activePatient.vitalSigns.hr)
                      ? 'border-red-400/50 bg-red-50/20 dark:bg-red-950/10 text-red-500 animate-pulse'
                      : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                  }`}>
                    <span className="text-[7.5px] font-bold font-mono text-slate-450 dark:text-slate-550 block">HR</span>
                    <span className="text-xs font-bold font-mono flex items-center justify-center">
                      {activePatient.vitalSigns.hr} bpm
                      {renderTrendIcon(getVitalTrend(vitalsHistory.hr))}
                    </span>
                  </div>
                  <div className={`p-2 rounded-lg border transition-all ${
                    isVitalAbnormal('bp', activePatient.vitalSigns.bp)
                      ? 'border-amber-400/50 bg-amber-50/20 dark:bg-amber-950/10 text-amber-500 animate-pulse'
                      : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                  }`}>
                    <span className="text-[7.5px] font-bold font-mono text-slate-450 dark:text-slate-550 block">BP</span>
                    <span className="text-xs font-bold font-mono flex items-center justify-center">
                      {activePatient.vitalSigns.bp}
                      {renderTrendIcon(getVitalTrend(vitalsHistory.bpSys))}
                    </span>
                  </div>
                  <div className={`p-2 rounded-lg border transition-all ${
                    isVitalAbnormal('spo2', activePatient.vitalSigns.spo2)
                      ? 'border-red-400/50 bg-red-50/20 dark:bg-red-950/10 text-red-500 animate-pulse'
                      : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900 text-emerald-500'
                  }`}>
                    <span className="text-[7.5px] font-bold font-mono text-slate-450 dark:text-slate-550 block">SPO2</span>
                    <span className="text-xs font-bold font-mono flex items-center justify-center">
                      {activePatient.vitalSigns.spo2} %
                      {renderTrendIcon(getVitalTrend(vitalsHistory.spo2))}
                    </span>
                  </div>
                  <div className={`p-2 rounded-lg border transition-all ${
                    isVitalAbnormal('rr', activePatient.vitalSigns.rr)
                      ? 'border-red-400/50 bg-red-50/20 dark:bg-red-950/10 text-red-500 animate-pulse'
                      : 'border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                  }`}>
                    <span className="text-[7.5px] font-bold font-mono text-slate-450 dark:text-slate-550 block">RR</span>
                    <span className="text-xs font-bold font-mono flex items-center justify-center">
                      {activePatient.vitalSigns.rr} rpm
                      {renderTrendIcon(getVitalTrend(vitalsHistory.rr))}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* TAB SELECTOR FOR CONSULTATION ROOM */}
            <Card className="border-slate-200 dark:border-hospital-dark-border overflow-hidden shadow-sm flex flex-col min-h-[400px] bg-white dark:bg-slate-950">
              {managementPlan.submittedDiagnosisId !== null ? (
                <>
                  <div className="flex items-center justify-between p-3 border-b border-slate-150 bg-slate-50/50 dark:border-slate-850 dark:bg-slate-900/30">
                    <div className="flex items-center space-x-2 text-slate-800 dark:text-slate-200">
                      <GraduationCap className="h-4.5 w-4.5 text-sky-500" />
                      <span className="text-[10px] font-bold font-mono uppercase tracking-wider">Clinical Case Debrief & Review</span>
                    </div>
                    <Button 
                      variant="secondary" 
                      size="sm" 
                      onClick={() => { playBeep(); resetSimulation(); }}
                      className="font-mono text-[9px] py-1"
                    >
                      <RefreshCw className="h-3 w-3 mr-1" />
                      Restart Case
                    </Button>
                  </div>
                  <CardContent className="p-4 md:p-5 flex-1 space-y-4 overflow-y-auto max-h-[450px] scrollbar-thin">
                    {outcomeResult ? (
                      <>
                        {/* Outcome Category Alert & Grade */}
                        <div className={`p-3.5 rounded-xl border flex justify-between items-center ${getOutcomeTheme(outcomeResult.category).bg} text-white shadow-sm`}>
                          <div className="flex items-start space-x-3">
                            <span className="text-xl mt-0.5">{getOutcomeTheme(outcomeResult.category).bullet}</span>
                            <div>
                              <h3 className="font-bold text-xs md:text-sm tracking-tight capitalize">
                                Outcome: {outcomeResult.title}
                              </h3>
                              <p className="text-[10px] text-white/90 mt-0.5 leading-normal">{outcomeResult.subtitle}</p>
                            </div>
                          </div>
                          {outcomeResult.scores && (
                            <div className="flex flex-col items-center justify-center bg-white/10 border border-white/20 rounded-lg p-1.5 px-3 min-w-[60px] shadow-inner shrink-0">
                              <span className="text-[7px] font-mono tracking-widest text-white/70 block leading-none">GRADE</span>
                              <span className="text-lg md:text-xl font-black font-sans leading-none mt-1.5 tracking-tight drop-shadow">
                                {outcomeResult.scores.grade}
                              </span>
                            </div>
                          )}
                        </div>

                        {/* Scores Breakdown Grid */}
                        {outcomeResult.scores && (
                          <div className="grid grid-cols-4 gap-2 text-center select-none pt-0.5">
                            <div className="p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
                              <span className="text-[7px] font-mono text-slate-450 dark:text-slate-550 uppercase tracking-wider block">DIAGNOSIS</span>
                              <span className="text-[11px] font-bold font-mono text-slate-850 dark:text-slate-250 block mt-0.5">
                                {outcomeResult.scores.diagnosisScore}%
                              </span>
                            </div>
                            <div className="p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
                              <span className="text-[7px] font-mono text-slate-450 dark:text-slate-550 uppercase tracking-wider block">TREATMENT</span>
                              <span className="text-[11px] font-bold font-mono text-slate-850 dark:text-slate-250 block mt-0.5">
                                {outcomeResult.scores.treatmentScore}%
                              </span>
                            </div>
                            <div className="p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg">
                              <span className="text-[7px] font-mono text-slate-450 dark:text-slate-550 uppercase tracking-wider block">TIMING</span>
                              <span className="text-[11px] font-bold font-mono text-slate-850 dark:text-slate-250 block mt-0.5">
                                {outcomeResult.scores.timingScore}%
                              </span>
                            </div>
                            <div className="p-2 bg-sky-50 dark:bg-sky-950/20 border border-sky-500/20 dark:border-sky-500/10 rounded-lg">
                              <span className="text-[7px] font-mono text-sky-555 dark:text-sky-400 uppercase tracking-wider block">OVERALL</span>
                              <span className="text-[11px] font-bold font-mono text-sky-500 dark:text-sky-450 block mt-0.5">
                                {outcomeResult.scores.overallScore}%
                              </span>
                            </div>
                          </div>
                        )}

                        {/* Consultant Review Card */}
                        {outcomeResult.consultantReview && (
                          <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-3 bg-gradient-to-r from-sky-500/5 to-transparent space-y-2">
                            <div className="flex items-center space-x-2 pb-1.5 border-b border-slate-100 dark:border-slate-900">
                              <div className="h-6 w-6 rounded-full bg-sky-100 dark:bg-sky-950/40 flex items-center justify-center text-sky-500 font-extrabold text-[9px] border border-sky-500/20 shadow-sm shrink-0">
                                MD
                              </div>
                              <div className="leading-snug">
                                <h4 className="text-[10px] font-bold text-slate-800 dark:text-slate-250">
                                  {outcomeResult.consultantReview.consultantName}
                                </h4>
                                <span className="text-[8px] text-slate-455 block">
                                  {outcomeResult.consultantReview.consultantTitle}
                                </span>
                              </div>
                            </div>
                            <p className="text-[9.5px] leading-relaxed italic text-slate-655 dark:text-slate-350 bg-slate-50/50 dark:bg-slate-950/30 p-2 rounded border border-slate-100/70 dark:border-slate-900 font-sans">
                              "{outcomeResult.consultantReview.commentary}"
                            </p>
                          </div>
                        )}

                        {/* Clinical Audit Lists: Correct Actions, Missed Clues, Errors */}
                        {outcomeResult.consultantReview && (
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
                            {/* Correct Actions */}
                            <div className="border border-emerald-500/10 dark:border-emerald-950/50 rounded-lg p-3 bg-emerald-500/5 space-y-1.5">
                              <span className="text-[8.5px] font-bold font-mono text-emerald-600 dark:text-emerald-450 uppercase tracking-wider flex items-center">
                                <span className="mr-1">✓</span> Correct Actions
                              </span>
                              {outcomeResult.consultantReview.correctActions.length === 0 ? (
                                <p className="text-[9px] text-slate-450 italic">No specific positive actions recorded.</p>
                              ) : (
                                <ul className="space-y-1 text-[9px] text-slate-650 dark:text-slate-350 leading-normal pl-0.5">
                                  {outcomeResult.consultantReview.correctActions.map((act, idx) => (
                                    <li key={idx} className="flex items-start space-x-1">
                                      <span className="text-emerald-500 font-bold shrink-0">•</span>
                                      <span>{act}</span>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>

                            {/* Missed Clues */}
                            <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-3 bg-slate-50/20 dark:bg-slate-900/5 space-y-1.5">
                              <span className="text-[8.5px] font-bold font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center">
                                <span className="mr-1">?</span> Missed Clues
                              </span>
                              {outcomeResult.consultantReview.missedClues.length === 0 ? (
                                <p className="text-[9px] text-slate-450 italic">No major clinical clues were missed.</p>
                              ) : (
                                <ul className="space-y-1 text-[9px] text-slate-650 dark:text-slate-350 leading-normal pl-0.5">
                                  {outcomeResult.consultantReview.missedClues.map((clue, idx) => (
                                    <li key={idx} className="flex items-start space-x-1">
                                      <span className="text-slate-400 font-bold shrink-0">•</span>
                                      <span>{clue}</span>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>

                            {/* Clinical Errors */}
                            <div className="border border-rose-500/10 dark:border-rose-950/50 rounded-lg p-3 bg-rose-500/5 space-y-1.5">
                              <span className="text-[8.5px] font-bold font-mono text-rose-500 dark:text-rose-455 uppercase tracking-wider flex items-center">
                                <span className="mr-1">✗</span> Clinical Errors
                              </span>
                              {outcomeResult.consultantReview.errors.length === 0 ? (
                                <p className="text-[9px] text-slate-450 italic">Excellent safety: no clinical errors detected.</p>
                              ) : (
                                <ul className="space-y-1 text-[9px] text-rose-650 dark:text-rose-400 leading-normal pl-0.5">
                                  {outcomeResult.consultantReview.errors.map((err, idx) => (
                                    <li key={idx} className="flex items-start space-x-1">
                                      <span className="text-rose-500 font-bold shrink-0">•</span>
                                      <span>{err}</span>
                                    </li>
                                  ))}
                                </ul>
                              )}
                            </div>
                          </div>
                        )}

                        {/* Explanation & Complications */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {/* Explanation Chain */}
                          <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-3 bg-slate-50/20 dark:bg-slate-900/5 space-y-2">
                            <span className="text-[9px] font-bold font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center">
                              <Activity className="h-3 w-3 mr-1 text-sky-500 animate-pulse" />
                              Explanation Chain
                            </span>
                            <ul className="space-y-1.5 text-[10px] leading-normal text-slate-650 dark:text-slate-350">
                              {outcomeResult.explanationChain.map((step, idx) => (
                                <li key={idx} className="flex items-start space-x-1.5">
                                  <span className="text-sky-500 font-bold shrink-0 mt-0.5">#{idx + 1}</span>
                                  <span>{step}</span>
                                </li>
                              ))}
                            </ul>
                          </div>

                          {/* Complications */}
                          <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-3 bg-slate-50/20 dark:bg-slate-900/5 space-y-2">
                            <span className="text-[9px] font-bold font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider flex items-center">
                              <AlertCircle className="h-3 w-3 mr-1 text-amber-500" />
                              Complications Developed
                            </span>
                            {outcomeResult.complications.length === 0 ? (
                              <p className="text-[10px] text-slate-455 italic">No complications occurred during ward round simulation.</p>
                            ) : (
                              <ul className="space-y-1.5 text-[10px] leading-normal text-slate-650 dark:text-slate-350">
                                {outcomeResult.complications.map((comp, idx) => (
                                  <li key={idx} className="flex items-start space-x-1.5">
                                    <span className="text-amber-500 font-bold shrink-0">⚠</span>
                                    <span>{comp}</span>
                                  </li>
                                ))}
                              </ul>
                            )}
                          </div>
                        </div>

                        {/* Coaching Notes */}
                        <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-3 space-y-2.5">
                          <span className="text-[9px] font-bold font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                            Performance Feedback
                          </span>
                          <div className="space-y-2">
                            {outcomeResult.performanceNotes.map((note, idx) => (
                              <div 
                                key={idx} 
                                className={`p-2.5 rounded border flex items-start space-x-2 text-[10px] leading-normal ${
                                  note.type === 'positive' 
                                    ? 'border-emerald-500/25 bg-emerald-50/5 dark:bg-emerald-950/5 text-emerald-600 dark:text-emerald-400' 
                                    : 'border-amber-500/25 bg-amber-50/5 dark:bg-amber-950/5 text-amber-600 dark:text-amber-400'
                                }`}
                              >
                                <span className="shrink-0 mt-0.5 font-bold">
                                  {note.type === 'positive' ? '✓' : 'ℹ'}
                                </span>
                                <p>{note.note}</p>
                              </div>
                            ))}
                          </div>
                          {outcomeResult.educationalSummary && (
                            <div className="bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 rounded text-[10px] leading-normal text-slate-650 dark:text-slate-400 font-sans font-normal">
                              <span className="font-bold text-slate-800 dark:text-slate-200 block mb-0.5">Clinical Review Summary</span>
                              {outcomeResult.educationalSummary}
                            </div>
                          )}
                        </div>

                        {/* Clinical Pearls Learning Points Card */}
                        {outcomeResult.consultantReview && outcomeResult.consultantReview.learningPoints.length > 0 && (
                          <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-3.5 bg-slate-50/10 dark:bg-slate-900/5 space-y-2">
                            <span className="text-[9px] font-bold font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                              Clinical Pearls & Learning Points
                            </span>
                            <div className="space-y-1.5 text-[10px] text-slate-650 dark:text-slate-350 leading-relaxed font-sans font-normal">
                              {outcomeResult.consultantReview.learningPoints.map((pt, idx) => (
                                <div key={idx} className="flex items-start space-x-2 bg-white dark:bg-slate-950 p-2.5 rounded border border-slate-100 dark:border-slate-900 shadow-sm">
                                  <span className="h-4.5 w-4.5 rounded bg-sky-100 dark:bg-sky-950 text-sky-600 dark:text-sky-400 flex items-center justify-center text-[9px] font-bold shrink-0 mt-0.5">
                                    {idx + 1}
                                  </span>
                                  <p className="flex-1">{pt}</p>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Disease Progression walkthrough */}
                        <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-3 space-y-2">
                          <span className="text-[9px] font-bold font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                            Disease Progression Walkthrough
                          </span>
                          <div className="relative pl-3 border-l border-slate-200 dark:border-slate-800 space-y-3 pt-1">
                            {(PROGRESSION_RULES.find(rule => rule.diseaseId === activeCase.diseaseId)?.stages ?? []).map((stage, sIdx) => {
                              const reachedTime = stage.triggerMinutes * 60;
                              const didReach = simTimeElapsed >= reachedTime;
                              return (
                                <div key={sIdx} className="relative">
                                  <span className={`absolute -left-[17px] top-1.5 h-2 w-2 rounded-full border ${
                                    didReach 
                                      ? 'bg-rose-500 border-rose-600 shadow-[0_0_5px_rgba(239,68,68,0.5)]' 
                                      : 'bg-slate-100 dark:bg-slate-800 border-slate-355 dark:border-slate-700'
                                  }`} />
                                  <div className="text-[10px] leading-snug">
                                    <div className="flex items-center space-x-1.5 font-bold text-slate-800 dark:text-slate-200 capitalize">
                                      <span>{stage.state.replace(/-/g, ' ')}</span>
                                      <span className="text-[9px] text-slate-400 font-mono">({stage.triggerMinutes} min)</span>
                                      {didReach && (
                                        <span className="text-[8px] bg-red-100 text-red-700 px-1 rounded dark:bg-red-950/20 dark:text-red-400 font-normal font-mono">
                                          REACHED
                                        </span>
                                      )}
                                    </div>
                                    <p className="text-[9.5px] text-slate-505 dark:text-slate-405 mt-0.5">{stage.description}</p>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Audit Clinical Timeline */}
                        <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-3 space-y-2">
                          <div className="flex justify-between items-center text-[9px] font-bold font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider">
                            <span>Clinical Activity Audit</span>
                            <span>{clinicalTimeline.length} events</span>
                          </div>
                          <div className="border border-slate-200 dark:border-slate-800 rounded bg-slate-950 p-2.5 font-mono text-[9px] text-slate-350 max-h-[160px] overflow-y-auto scrollbar-thin space-y-2">
                            {clinicalTimeline.map((evt) => {
                              const categoryIcons: Record<string, string> = {
                                interview: '💬',
                                examination: '🩺',
                                investigation: '🔬',
                                medication: '💊',
                                procedure: '⚡',
                                referral: '📋',
                                monitoring: '📊',
                                deterioration: '⚠️',
                                emergency: '🚨',
                                diagnosis: '🎯',
                                system: '⚙️',
                              };
                              const severityColors: Record<string, string> = {
                                critical: 'text-red-450 font-bold',
                                warning: 'text-amber-400',
                                success: 'text-emerald-400 font-bold',
                                info: 'text-slate-350',
                              };
                              const timeStr = formatElapsedTime(evt.simTimeSeconds);
                              return (
                                <div key={evt.id} className="border-b border-slate-900 pb-1.5 last:border-0 flex flex-col space-y-0.5">
                                  <div className="flex justify-between items-center text-[8px] text-slate-500">
                                    <span>{categoryIcons[evt.category] || '📋'} {evt.category.toUpperCase()}</span>
                                    <span>+{timeStr}</span>
                                  </div>
                                  <div className={severityColors[evt.severity] || 'text-slate-255'}>
                                    {evt.title}
                                  </div>
                                  {evt.description && (
                                    <div className="text-slate-450 text-[8px] leading-relaxed mt-0.5 font-sans">
                                      {evt.description}
                                    </div>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </>
                    ) : (
                      <div className="text-center py-8 text-slate-450 italic text-xs">
                        Calculating patient audit data...
                      </div>
                    )}
                  </CardContent>
                </>
              ) : activePatient.currentState === 'deceased' ? (
                <>
                  <div className="flex items-center space-x-2 p-3 border-b border-red-150 bg-red-50/20 dark:border-red-950/20 dark:bg-red-950/10 text-rose-500">
                    <AlertCircle className="h-4.5 w-4.5 animate-pulse" />
                    <span className="text-[10px] font-bold font-mono uppercase tracking-wider">Case Locked — Patient Deceased</span>
                  </div>
                  <CardContent className="p-5 flex-1 flex flex-col justify-center items-center text-center space-y-3.5">
                    <div className="h-10 w-10 rounded-full bg-rose-100 dark:bg-rose-950/30 flex items-center justify-center text-rose-500">
                      <Activity className="h-5 w-5" />
                    </div>
                    <div className="max-w-md space-y-1">
                      <h3 className="font-bold text-xs text-slate-800 dark:text-slate-100">Biological Death Confirmed</h3>
                      <p className="text-[10px] text-slate-550 dark:text-slate-400 leading-normal">
                        All clinical systems are locked. Submit the clinical report to complete the case audit.
                      </p>
                    </div>
                    <div className="w-full max-w-xs pt-1.5">
                      <Button 
                        variant="primary" 
                        fullWidth 
                        className="text-[11px] font-bold py-1.5 bg-rose-600 hover:bg-rose-700 dark:bg-rose-700 dark:hover:bg-rose-600"
                        onClick={() => {
                          playAlert();
                          submitFinalDiagnosis(differentialBoard.workingDiagnosisId || 'deceased', submitConfidence);
                        }}
                      >
                        Submit Final Case Report
                      </Button>
                    </div>
                  </CardContent>
                </>
              ) : (
                <>
                  <div className="flex border-b border-slate-100 dark:border-slate-800">
                <button
                  onClick={() => { playBeep(); setActiveTab('intake'); }}
                  className={`flex-1 py-3 text-[10px] font-bold font-mono uppercase tracking-wider flex items-center justify-center space-x-1 border-b-2 transition-all ${
                    activeTab === 'intake'
                      ? 'border-medical-blue-500 text-medical-blue-600 bg-slate-50/30 dark:bg-slate-900/10 dark:text-blue-400'
                      : 'border-transparent text-slate-450 hover:text-slate-700 hover:bg-slate-50/10 dark:hover:text-slate-300'
                  }`}
                >
                  <Clipboard className="h-3 w-3" />
                  <span>Intake File</span>
                </button>
                
                <button
                  onClick={() => { playBeep(); setActiveTab('interview'); }}
                  className={`flex-1 py-3 text-[10px] font-bold font-mono uppercase tracking-wider flex items-center justify-center space-x-1 border-b-2 transition-all ${
                    activeTab === 'interview'
                      ? 'border-medical-blue-500 text-medical-blue-600 bg-slate-50/30 dark:bg-slate-900/10 dark:text-blue-400'
                      : 'border-transparent text-slate-450 hover:text-slate-700 hover:bg-slate-50/10 dark:hover:text-slate-300'
                  }`}
                >
                  <MessageSquare className="h-3 w-3" />
                  <span>Interview</span>
                </button>

                <button
                  onClick={() => { playBeep(); setActiveTab('exam'); }}
                  className={`flex-1 py-3 text-[10px] font-bold font-mono uppercase tracking-wider flex items-center justify-center space-x-1 border-b-2 transition-all ${
                    activeTab === 'exam'
                      ? 'border-medical-blue-500 text-medical-blue-600 bg-slate-50/30 dark:bg-slate-900/10 dark:text-blue-400'
                      : 'border-transparent text-slate-450 hover:text-slate-700 hover:bg-slate-50/10 dark:hover:text-slate-300'
                  }`}
                >
                  <Stethoscope className="h-3 w-3" />
                  <span>Bedside Exam</span>
                </button>

                <button
                  onClick={() => { playBeep(); setActiveTab('diagnostics'); }}
                  className={`flex-1 py-3 text-[10px] font-bold font-mono uppercase tracking-wider flex items-center justify-center space-x-1 border-b-2 transition-all ${
                    activeTab === 'diagnostics'
                      ? 'border-medical-blue-500 text-medical-blue-600 bg-slate-50/30 dark:bg-slate-900/10 dark:text-blue-400'
                      : 'border-transparent text-slate-450 hover:text-slate-700 hover:bg-slate-50/10 dark:hover:text-slate-300'
                  }`}
                >
                  <FlaskConical className="h-3 w-3" />
                  <span>Diagnostics & Labs</span>
                </button>

                <button
                  onClick={() => { playBeep(); setActiveTab('differential'); }}
                  className={`flex-1 py-3 text-[10px] font-bold font-mono uppercase tracking-wider flex items-center justify-center space-x-1 border-b-2 transition-all ${
                    activeTab === 'differential'
                      ? 'border-medical-blue-500 text-medical-blue-600 bg-slate-50/30 dark:bg-slate-900/10 dark:text-blue-400'
                      : 'border-transparent text-slate-450 hover:text-slate-700 hover:bg-slate-50/10 dark:hover:text-slate-350'
                  }`}
                >
                  <Sliders className="h-3 w-3" />
                  <span>Differential Board</span>
                </button>

                <button
                  onClick={() => { playBeep(); setActiveTab('treatment'); }}
                  className={`flex-1 py-3 text-[10px] font-bold font-mono uppercase tracking-wider flex items-center justify-center space-x-1 border-b-2 transition-all ${
                    activeTab === 'treatment'
                      ? 'border-medical-blue-500 text-medical-blue-600 bg-slate-50/30 dark:bg-slate-900/10 dark:text-blue-400'
                      : 'border-transparent text-slate-450 hover:text-slate-700 hover:bg-slate-50/10 dark:hover:text-slate-350'
                  }`}
                >
                  <UserCheck className="h-3 w-3" />
                  <span>Treatment</span>
                </button>
              </div>

              <CardContent className="p-4 flex-1 flex flex-col justify-between overflow-y-auto">
                {/* 1. Intake tab layout */}
                {activeTab === 'intake' && (
                  <div className="space-y-4 animate-slide-in">

                    <div>
                      <span className="text-[8px] font-bold font-mono text-slate-450 dark:text-slate-550 uppercase tracking-widest block mb-1">
                        CHIEF COMPLAINT
                      </span>
                      <div className="p-3 bg-medical-blue-50/30 border border-medical-blue-150/30 rounded-lg italic text-[13px] font-semibold text-slate-800 dark:bg-medical-blue-950/10 dark:border-medical-blue-900/20 dark:text-slate-200">
                        {activeCase.chiefComplaint}
                      </div>
                    </div>

                    <div>
                      <span className="text-[8px] font-bold font-mono text-slate-450 dark:text-slate-550 uppercase tracking-widest block mb-1">
                        INTAKE SUMMARY
                      </span>
                      <p className="p-3 bg-slate-50/50 border border-slate-100 rounded-lg text-xs text-slate-650 dark:bg-slate-900/10 dark:border-slate-800 dark:text-slate-400 leading-relaxed">
                        {activeCase.historySummary}
                      </p>
                    </div>

                    <div className="grid grid-cols-2 gap-4 border-t border-slate-100 dark:border-slate-800 pt-3">
                      <div>
                        <span className="text-[8px] font-bold font-mono text-slate-450 dark:text-slate-550 uppercase tracking-widest block mb-1.5">
                          RISK FACTORS
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {activeCase.riskFactors.map((r, i) => (
                            <span key={i} className="text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-mono dark:bg-slate-800 dark:text-slate-350">
                              {r}
                            </span>
                          ))}
                        </div>
                      </div>
                      
                      <div>
                        <span className="text-[8px] font-bold font-mono text-slate-450 dark:text-slate-550 uppercase tracking-widest block mb-1.5">
                          COMORBIDITIES
                        </span>
                        <div className="flex flex-wrap gap-1">
                          {activeCase.comorbidities.length > 0 ? (
                            activeCase.comorbidities.map((c, i) => (
                              <span key={i} className="text-[9px] bg-slate-100 text-slate-600 px-1.5 py-0.5 rounded font-mono dark:bg-slate-800 dark:text-slate-350">
                                {c}
                              </span>
                            ))
                          ) : (
                            <span className="text-[9px] text-slate-400 italic">None logged.</span>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* 2. Interactive Interview desk */}
                {activeTab === 'interview' && (
                  <div className="flex-1 flex flex-col justify-between space-y-4 animate-slide-in h-[340px]">
                    <div className="flex-1 overflow-y-auto border border-slate-200 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-900/10 p-3 rounded-lg flex flex-col space-y-3 max-h-[170px] min-h-[140px]">
                      {chatLog.length === 0 ? (
                        <div className="flex-1 flex flex-col items-center justify-center text-center text-slate-400 text-xs py-4 italic space-y-1">
                          <MessageSquare className="h-5 w-5 text-slate-300" />
                          <span>No statements documented yet. Conduct guided rounds or type free questions below.</span>
                        </div>
                      ) : (
                        chatLog.map((msg) => (
                          <div 
                            key={msg.id}
                            className={`flex flex-col max-w-[85%] ${
                              msg.sender === 'player' ? 'self-end items-end' : 'self-start items-start'
                            }`}
                          >
                            <span className="text-[7.5px] font-mono text-slate-450 uppercase mb-0.5 select-none">
                              {msg.sender === 'player' ? 'Doctor' : activePatient.name} • {msg.timestamp}
                            </span>
                            <div className={`p-2 px-3 rounded-2xl text-[11px] leading-relaxed ${
                              msg.sender === 'player'
                                ? 'bg-medical-blue-500 text-white rounded-tr-none'
                                : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-200 rounded-tl-none border border-slate-200/50 dark:border-slate-800'
                            }`}>
                              {msg.text}
                            </div>
                          </div>
                        ))
                      )}
                      <div ref={chatEndRef} />
                    </div>

                    {suggestionQuestions.length > 0 && (
                      <div className="space-y-1 shadow-sm">
                        <span className="text-[8px] font-bold font-mono text-slate-400 uppercase tracking-wider block">
                          Suggested Questions:
                        </span>
                        <div className="flex flex-wrap gap-1.5 pt-0.5">
                          {suggestionQuestions.map((qText, i) => (
                            <button
                              key={i}
                              onClick={() => {
                                setQuestionInput(qText);
                                playBeep();
                              }}
                              className="text-[10px] text-left px-2.5 py-1 border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 rounded-full font-medium transition-all dark:border-slate-800 dark:bg-slate-950 dark:text-slate-300 dark:hover:bg-slate-900"
                            >
                              {qText}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="space-y-1">
                      <span className="text-[8px] font-bold font-mono text-slate-400 uppercase tracking-wider block">
                        Guided Interview Actions:
                      </span>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-1 pt-0.5">
                        {guidedCategories.map((cat) => (
                          <button
                            key={cat.intent}
                            onClick={() => handleCategoryClick(cat.intent, cat.label)}
                            className={`text-[9px] py-1 px-1.5 font-medium border text-center rounded transition-all truncate hover:bg-medical-blue-50/30 hover:border-medical-blue-200 dark:hover:bg-blue-950/20 ${
                              exploredIntents.includes(cat.intent)
                                ? 'bg-slate-50 border-slate-300 text-slate-650 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-350'
                                : 'bg-white border-slate-200 text-medical-blue-500 dark:bg-slate-950 dark:border-slate-800'
                            }`}
                            title={`Ask about ${cat.label}`}
                          >
                            {cat.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <form onSubmit={handleSendQuestion} className="flex space-x-2 pt-1.5 border-t border-slate-100 dark:border-slate-800">
                      <input 
                        type="text"
                        value={questionInput}
                        onChange={(e) => setQuestionInput(e.target.value)}
                        placeholder="Type standard clinical questions (e.g. 'is the pain sharp?')..."
                        className="flex-1 rounded-lg border border-slate-200 bg-white py-1.5 px-3 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                      />
                      <Button variant="primary" size="sm" type="submit" className="px-3 py-1 flex items-center">
                        <Send className="h-3.5 w-3.5" />
                      </Button>
                    </form>
                  </div>
                )}

                {/* 3. Bedside Physical Exam desk */}
                {activeTab === 'exam' && (
                  <div className="flex-1 flex flex-col justify-between space-y-4 animate-slide-in h-[340px]">
                    <div className="grid grid-cols-5 gap-3 flex-1 overflow-hidden">
                      
                      {/* Left: Accordion list of exam targets (2/5 cols) */}
                      <div className="col-span-2 overflow-y-auto border border-slate-200 dark:border-slate-800 p-2 rounded-lg space-y-2 max-h-[220px]">
                        {examCategories.map((cat) => (
                          <div key={cat.id} className="space-y-1">
                            <div 
                              onClick={() => { playBeep(); setSelectedExamCat(cat.id); setSelectedExamSec(cat.sections[0].id); }}
                              className={`text-[10px] font-bold font-mono uppercase tracking-wider p-1.5 rounded cursor-pointer transition-all flex items-center justify-between ${
                                selectedExamCat === cat.id 
                                  ? 'bg-slate-100 text-slate-800 dark:bg-slate-900 dark:text-slate-200' 
                                  : 'text-slate-450 hover:bg-slate-50 dark:hover:bg-slate-900/40'
                              }`}
                            >
                              <span>{cat.label.split(' ')[0]} Exam</span>
                              <ChevronRight className={`h-3 w-3 transform transition-transform ${selectedExamCat === cat.id ? 'rotate-90' : ''}`} />
                            </div>

                            {selectedExamCat === cat.id && (
                              <div className="pl-2.5 flex flex-col space-y-0.5 border-l border-slate-200 dark:border-slate-800">
                                {cat.sections.map((sec) => {
                                  const key = `${cat.id}.${sec.id}`;
                                  const isDone = performedExams[key];
                                  return (
                                    <button
                                      key={sec.id}
                                      onClick={() => { playBeep(); setSelectedExamSec(sec.id); }}
                                      className={`text-[9px] text-left py-1 px-1.5 rounded font-medium flex items-center justify-between ${
                                        selectedExamSec === sec.id
                                          ? 'text-medical-blue-500 bg-medical-blue-50/20 dark:text-blue-400 dark:bg-blue-950/10'
                                          : 'text-slate-500 hover:text-slate-700 dark:hover:text-slate-350'
                                      }`}
                                    >
                                      <span className="truncate">{sec.label}</span>
                                      {isDone && <CheckCircle2 className="h-3 w-3 text-emerald-500 shrink-0" />}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      {/* Right: Selected Exam Finding (3/5 cols) */}
                      <div className="col-span-3 flex flex-col justify-between overflow-y-auto border border-slate-200 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-900/10 p-3 rounded-lg max-h-[220px]">
                        {activeSubSection ? (
                          <div className="space-y-3 h-full flex flex-col justify-between">
                            <div>
                              <div className="flex justify-between items-start">
                                <h4 className="text-[10px] font-bold font-mono text-slate-800 dark:text-slate-200">
                                  {examCategories.find(c => c.id === selectedExamCat)?.label}
                                </h4>
                                <span className="text-[8px] font-mono text-slate-400 bg-slate-100 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                                  {selectedExamSec.toUpperCase()}
                                </span>
                              </div>
                              
                              <p className="text-[9.5px] font-mono text-slate-450 mt-1">
                                Duration: {activeSubSection.duration} minutes
                              </p>
                            </div>

                            {/* State: Not yet examined vs Show finding */}
                            {performedExams[`${selectedExamCat}.${selectedExamSec}`] ? (
                              <div className={`p-3 rounded-xl border text-[11px] leading-relaxed flex-1 flex flex-col justify-center ${
                                activeSubSection.abnormal 
                                  ? 'border-amber-250 bg-amber-50/10 text-amber-800 dark:bg-amber-950/10 dark:text-amber-300 dark:border-amber-900/30' 
                                  : 'border-emerald-200 bg-emerald-50/10 text-emerald-800 dark:bg-emerald-950/10 dark:text-emerald-300 dark:border-emerald-900/30'
                              }`}>
                                <div className="flex items-start space-x-1.5">
                                  <span className={`font-bold mt-0.5 shrink-0 ${activeSubSection.abnormal ? 'text-amber-500' : 'text-emerald-500'}`}>
                                    {activeSubSection.abnormal ? '⚠️' : '✓'}
                                  </span>
                                  <span className="font-medium italic leading-normal">
                                    "{activeSubSection.finding}"
                                  </span>
                                </div>
                              </div>
                            ) : (
                              <div className="flex-1 flex flex-col items-center justify-center p-3 text-center space-y-3">
                                <div className="w-full space-y-1">
                                  <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded animate-pulse w-3/4 mx-auto" />
                                  <div className="h-3 bg-slate-100 dark:bg-slate-800 rounded animate-pulse w-5/6 mx-auto" />
                                </div>

                                <Button
                                  variant="primary"
                                  size="sm"
                                  disabled={examLoading}
                                  onClick={() => handlePerformExam(selectedExamCat, selectedExamSec)}
                                  className="text-[10px] py-1.5 px-3 flex items-center justify-center space-x-1.5"
                                >
                                  <Play className="h-3 w-3 fill-current shrink-0" />
                                  <span>{examLoading ? 'Examining...' : `Perform Exam (${activeSubSection.duration}m)`}</span>
                                </Button>
                              </div>
                            )}
                          </div>
                        ) : (
                          <div className="flex items-center justify-center text-center text-xs text-slate-400 italic py-8">
                            Select an examination target section.
                          </div>
                        )}
                      </div>

                    </div>

                    {/* Progress Dashboard stats bar */}
                    <div className="border-t border-slate-100 dark:border-slate-800 pt-2 flex items-center justify-between text-[10px]">
                      <div className="flex items-center space-x-2 text-slate-500 dark:text-slate-400">
                        <span>Exams Completed:</span>
                        <span className="font-mono font-bold text-medical-blue-500">
                          {examAnalytics.examsPerformed} / {totalExamSectionsCount}
                        </span>
                      </div>
                      <div className="text-slate-440 font-mono text-right">
                        Time: <span className="font-bold text-slate-750 dark:text-slate-350">{examAnalytics.durationSeconds}s</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* 4. Diagnostics & Labs Tab layout */}
                {activeTab === 'diagnostics' && (
                  <div className="flex-1 flex flex-col justify-between space-y-3 animate-slide-in h-[460px]">
                    <div className="grid grid-cols-12 gap-3 flex-1 overflow-hidden h-[410px]">
                      
                      {/* Left: Available Tests Search & Ordering (5/12 cols) */}
                      <div className="col-span-5 flex flex-col space-y-2 h-full overflow-hidden">
                        <div className="flex items-center space-x-1.5 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded px-2 py-1 shrink-0">
                          <Search className="h-3 w-3 text-slate-450 shrink-0" />
                          <input
                            type="text"
                            placeholder="Search clinical tests..."
                            value={diagSearchQuery}
                            onChange={(e) => setDiagSearchQuery(e.target.value)}
                            className="bg-transparent border-none text-[10px] w-full focus:outline-none text-slate-800 dark:text-slate-200 font-mono"
                          />
                        </div>

                        {/* Category filter pills */}
                        <div className="flex space-x-1 overflow-x-auto pb-0.5 scrollbar-none shrink-0 text-[8px] font-mono">
                          {diagCategories.map(cat => (
                            <button
                              key={cat.id}
                              onClick={() => { playBeep(); setSelectedDiagCat(cat.id); }}
                              className={`px-2 py-0.5 rounded-full whitespace-nowrap border shrink-0 transition-all cursor-pointer ${
                                selectedDiagCat === cat.id
                                  ? 'bg-medical-blue-500 text-white border-medical-blue-500'
                                  : 'bg-slate-50 hover:bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-400 dark:hover:bg-slate-800'
                              }`}
                            >
                              {cat.label}
                            </button>
                          ))}
                        </div>

                        {/* Available Tests List */}
                        <div className="flex-1 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded p-1.5 space-y-1.5 max-h-[340px]">
                          {filteredInvestigations.length === 0 ? (
                            <div className="text-[10px] text-slate-400 italic text-center py-4">No tests match query.</div>
                          ) : (
                            filteredInvestigations.map((inv) => {
                              const orderInfo = orderedInvestigations[inv.id];
                              const isOrdered = !!orderInfo;
                              return (
                                <div key={inv.id} className="border border-slate-200 dark:border-slate-800/60 bg-slate-50/20 dark:bg-slate-900/5 p-1.5 rounded flex items-center justify-between text-[9px] hover:border-slate-200 dark:hover:border-slate-800 transition-all">
                                  <div className="space-y-0.5 max-w-[70%]">
                                    <div className="font-bold text-slate-800 dark:text-slate-200 flex items-center space-x-1">
                                      <span className="truncate">{inv.name}</span>
                                    </div>
                                    <div className="text-[8px] text-slate-400 leading-tight line-clamp-1" title={inv.description}>
                                      {inv.description}
                                    </div>
                                    <div className="text-[7.5px] font-mono text-slate-450 flex items-center space-x-1.5">
                                      <span>Est: {inv.turnaroundTime}m</span>
                                      <span>•</span>
                                      <span>Cost: ₹{inv.cost}</span>
                                    </div>
                                  </div>
                                  <Button
                                    variant={isOrdered ? 'outline' : 'primary'}
                                    size="sm"
                                    disabled={isOrdered}
                                    onClick={() => { playBeep(); orderInvestigation(inv.id); }}
                                    className="text-[8px] py-1 px-2 h-6"
                                  >
                                    {isOrdered ? 'Ordered' : 'Order'}
                                  </Button>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>

                      {/* Middle: Active Queue & Suggestions (3/12 cols) */}
                      <div className="col-span-3 flex flex-col space-y-2 h-full overflow-hidden border-l border-r border-slate-100 dark:border-slate-800 px-2">
                        {/* Suggested Tests Badge Area */}
                        {suggestedInvestigations.length > 0 && (
                          <div className="shrink-0 space-y-1">
                            <span className="text-[8px] font-bold font-mono text-slate-450 uppercase tracking-wider block">
                              Suggested (Symptoms)
                            </span>
                            <div className="flex flex-wrap gap-1">
                              {suggestedInvestigations.map(inv => {
                                const isOrdered = !!orderedInvestigations[inv.id];
                                return (
                                  <button
                                    key={inv.id}
                                    disabled={isOrdered}
                                    onClick={() => { playBeep(); orderInvestigation(inv.id); }}
                                    className={`text-[8px] font-mono py-0.5 px-1.5 rounded transition-all border cursor-pointer ${
                                      isOrdered
                                        ? 'bg-slate-100 border-slate-200 text-slate-400 dark:bg-slate-900 dark:border-slate-800 dark:text-slate-550'
                                        : 'bg-amber-50 border-amber-200 hover:bg-amber-100 text-amber-700 dark:bg-amber-950/20 dark:border-amber-900/40 dark:text-amber-400'
                                    }`}
                                  >
                                    + {inv.id.toUpperCase()}
                                  </button>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        <span className="text-[8px] font-bold font-mono text-slate-450 uppercase tracking-wider block mt-1">
                          Active Queue ({orderedList.length})
                        </span>
                        
                        {/* Queue List */}
                        <div className="flex-1 overflow-y-auto space-y-1.5 pr-0.5 max-h-[290px]">
                          {orderedList.length === 0 ? (
                            <div className="text-[9px] text-slate-400 italic text-center py-6 border border-dashed border-slate-200 dark:border-slate-800 rounded">
                              No active orders. Use the tests panel to request diagnostic profiles.
                            </div>
                          ) : (
                            orderedList.map(item => {
                              const def = INVESTIGATIONS.find(t => t.id === item.id);
                              if (!def) return null;
                              
                              let statusColor = 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-950/20 dark:text-blue-400 dark:border-blue-900/30';
                              let statusText = 'ORDERED';
                              
                              if (item.status === 'pending') {
                                statusColor = 'bg-indigo-100 text-indigo-800 border-indigo-200 dark:bg-indigo-950/20 dark:text-indigo-400 dark:border-indigo-900/30 animate-pulse';
                                statusText = 'PENDING';
                              } else if (item.status === 'completed') {
                                statusColor = 'bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-950/20 dark:text-emerald-400 dark:border-emerald-900/30';
                                statusText = 'COMPLETED';
                              } else if (item.status === 'reported') {
                                statusColor = 'bg-slate-100 text-slate-500 border-slate-200 dark:bg-slate-900 dark:text-slate-400 dark:border-slate-800';
                                statusText = 'REVIEWED';
                              }

                              return (
                                <div
                                  key={item.id}
                                  onClick={() => {
                                    playBeep();
                                    setSelectedQueueId(item.id);
                                    if (item.status === 'completed') {
                                      reviewInvestigation(item.id);
                                    }
                                  }}
                                  className={`p-1.5 rounded border cursor-pointer transition-all text-[9.5px] flex flex-col space-y-1 ${
                                    selectedQueueId === item.id
                                      ? 'border-medical-blue-500 bg-medical-blue-50/10 dark:bg-blue-950/10'
                                      : 'border-slate-100 hover:border-slate-200 dark:border-slate-900 dark:hover:border-slate-800 bg-slate-50/20 dark:bg-slate-900/5'
                                  }`}
                                >
                                  <div className="flex justify-between items-center font-bold">
                                    <span className="text-slate-800 dark:text-slate-200 truncate pr-1">{def.name.split(' (')[0]}</span>
                                    <span className={`text-[7px] px-1 py-0.5 rounded border font-mono ${statusColor}`}>
                                      {statusText}
                                    </span>
                                  </div>
                                </div>
                              );
                            })
                          )}
                        </div>
                      </div>

                      {/* Right: Selected Result Display (4/12 cols) */}
                      <div className="col-span-4 flex flex-col justify-between overflow-y-auto border border-slate-200 dark:border-slate-800 bg-slate-50/20 dark:bg-slate-900/10 p-3 rounded-lg h-full max-h-[360px]">
                        {selectedQueueId ? (() => {
                          const definition = INVESTIGATIONS.find(t => t.id === selectedQueueId);
                          const orderInfo = orderedInvestigations[selectedQueueId];
                          
                          if (!definition || !orderInfo) return null;
                          
                          if (orderInfo.status === 'ordered' || orderInfo.status === 'pending') {
                            return (
                              <div className="flex-1 flex flex-col items-center justify-center text-center space-y-2 p-2">
                                <RefreshCw className="h-6 w-6 text-medical-blue-500 animate-spin" />
                                <div className="text-[10px] font-mono text-slate-500">
                                  Processing Test: {definition.id.toUpperCase()}
                                </div>
                                <div className="text-[8px] text-slate-400 leading-normal max-w-[90%]">
                                  Simulated Turnaround: {definition.turnaroundTime}m • Est Cost: ₹{definition.cost}
                                </div>
                              </div>
                            );
                          }
                          
                          const result = getInvestigationResult(selectedQueueId);
                          if (!result) return null;
                          
                          return (
                            <div className="space-y-3 h-full flex flex-col justify-between overflow-y-auto scrollbar-thin">
                              
                              {/* Laboratory Sheet result display (tabular layout) */}
                              {definition.resultType !== 'imaging' && definition.resultType !== 'waveform' && (
                                <div className="space-y-2">
                                  <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-1">
                                    <h4 className="text-[9.5px] font-bold font-mono text-slate-800 dark:text-slate-200 uppercase truncate pr-1">
                                      {definition.name.split(' (')[0]}
                                    </h4>
                                    <span className={`text-[7.5px] font-mono px-1 py-0.5 rounded ${result.abnormal ? 'bg-amber-100 text-amber-800 dark:bg-amber-955/20 dark:text-amber-400' : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-955/20 dark:text-emerald-400'}`}>
                                      {result.abnormal ? 'ABNORMAL' : 'NORMAL'}
                                    </span>
                                  </div>

                                  {/* Special Urinalysis dipstick grid representation */}
                                  {selectedQueueId === 'urinalysis' && result.urineFindings ? (
                                    <div className="space-y-1 text-[8.5px] font-mono leading-normal">
                                      <div className="flex justify-between border-b border-slate-100 dark:border-slate-900 pb-0.5">
                                        <span className="text-slate-500">Color:</span>
                                        <span className="font-bold">{result.urineFindings.color || 'Straw'}</span>
                                      </div>
                                      <div className="flex justify-between border-b border-slate-100 dark:border-slate-900 pb-0.5">
                                        <span className="text-slate-500">Glucose:</span>
                                        <span className={`font-bold ${result.urineFindings.glucose !== 'negative' ? 'text-amber-500' : ''}`}>{result.urineFindings.glucose || 'Negative'}</span>
                                      </div>
                                      <div className="flex justify-between border-b border-slate-100 dark:border-slate-900 pb-0.5">
                                        <span className="text-slate-500">Protein:</span>
                                        <span className={`font-bold ${result.urineFindings.protein !== 'negative' ? 'text-amber-500' : ''}`}>{result.urineFindings.protein || 'Negative'}</span>
                                      </div>
                                      <div className="flex justify-between border-b border-slate-100 dark:border-slate-900 pb-0.5">
                                        <span className="text-slate-500">Ketones:</span>
                                        <span className={`font-bold ${result.urineFindings.ketones !== 'negative' ? 'text-amber-500 animate-pulse' : ''}`}>{result.urineFindings.ketones || 'Negative'}</span>
                                      </div>
                                      <div className="flex justify-between border-b border-slate-100 dark:border-slate-900 pb-0.5">
                                        <span className="text-slate-500">Blood:</span>
                                        <span className={`font-bold ${result.urineFindings.blood !== 'negative' ? 'text-amber-500' : ''}`}>{result.urineFindings.blood || 'Negative'}</span>
                                      </div>
                                      <div className="flex justify-between border-b border-slate-100 dark:border-slate-900 pb-0.5">
                                        <span className="text-slate-500">Nitrites:</span>
                                        <span className={`font-bold uppercase ${result.urineFindings.nitrite === 'positive' ? 'text-red-500' : ''}`}>{result.urineFindings.nitrite || 'negative'}</span>
                                      </div>
                                      <div className="flex justify-between border-b border-slate-100 dark:border-slate-900 pb-0.5">
                                        <span className="text-slate-500">Leukocytes:</span>
                                        <span className={`font-bold uppercase ${result.urineFindings.leukocytes === 'positive' ? 'text-red-500' : ''}`}>{result.urineFindings.leukocytes || 'negative'}</span>
                                      </div>
                                    </div>
                                  ) : (
                                    <div className="space-y-1.5 text-[8.5px] font-mono leading-normal">
                                      <div className="bg-slate-900 p-2 rounded text-[10px] text-slate-100 border border-slate-800 leading-normal flex items-start space-x-1.5">
                                        <span className={`text-[11px] leading-none shrink-0 ${result.abnormal ? 'text-amber-500' : 'text-emerald-500'}`}>
                                          {result.abnormal ? '⚠️' : '✓'}
                                        </span>
                                        <p className={`font-medium ${result.abnormal ? 'text-amber-300' : 'text-emerald-300'}`}>
                                          "{result.value}"
                                        </p>
                                      </div>
                                      
                                      <div className="pt-1.5 space-y-1 text-[8px] text-slate-400 border-t border-slate-100 dark:border-slate-800">
                                        <div className="flex justify-between">
                                          <span>Reference Range:</span>
                                          <span className="text-slate-600 dark:text-slate-350">{definition.referenceRange || 'N/A'}</span>
                                        </div>
                                        <div className="flex justify-between">
                                          <span>Units:</span>
                                          <span className="text-slate-600 dark:text-slate-350">{definition.units || 'N/A'}</span>
                                        </div>
                                      </div>
                                    </div>
                                  )}
                                </div>
                              )}

                              {/* Imaging Radiology Report formatting */}
                              {definition.resultType === 'imaging' && (
                                <div className="space-y-2 text-[8.5px] font-mono leading-normal h-full flex flex-col justify-between">
                                  <div className="border border-slate-200 bg-slate-950 p-2.5 rounded text-slate-350 space-y-2 h-[150px] overflow-y-auto scrollbar-thin">
                                    <div className="text-[7px] text-slate-500 border-b border-slate-800 pb-1 text-center font-bold tracking-wider">
                                      MUH DEPT OF RADIOLOGY REPORT
                                    </div>
                                    <p className="text-[8px] leading-relaxed text-slate-300 whitespace-pre-line">
                                      {result.report}
                                    </p>
                                    <div className="text-[6.5px] text-slate-600 border-t border-slate-800 pt-1 text-center railroad-stamp">
                                      Clinical correlation advised. No diagnostic conclusion certified.
                                    </div>
                                  </div>
                                </div>
                              )}

                              {/* ECG waveform and interpretation console */}
                              {definition.resultType === 'waveform' && (
                                <div className="space-y-2 text-[8.5px] font-mono leading-normal h-full flex flex-col justify-between">
                                  <div className="flex justify-between items-center border-b border-slate-200 dark:border-slate-800 pb-1">
                                    <h4 className="text-[9.5px] font-bold font-mono text-slate-800 dark:text-slate-200 uppercase truncate pr-1">
                                      ECG Readout
                                    </h4>
                                    <span className={`text-[7.5px] px-1 py-0.5 rounded font-mono ${result.abnormal ? 'bg-amber-100 text-amber-800 dark:bg-amber-955/20 dark:text-amber-400' : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-955/20 dark:text-emerald-400'}`}>
                                      {result.abnormal ? 'ABNORMAL' : 'NORMAL'}
                                    </span>
                                  </div>

                                  <ResultEcgWaveform 
                                    rhythmType={result.ecgWaveformType || 'normal'} 
                                    abnormal={result.abnormal} 
                                  />

                                  <div className="bg-slate-900 p-2 rounded text-[9.5px] text-slate-200 border border-slate-800 leading-relaxed font-bold">
                                    "{result.ecgInterpretation || result.value || 'Normal sinus rhythm.'}"
                                  </div>
                                </div>
                              )}

                            </div>
                          );
                        })() : (
                          <div className="flex items-center justify-center text-center text-xs text-slate-400 italic py-8">
                            Select an ordered test in the queue to read report metrics.
                          </div>
                        )}
                      </div>

                    </div>

                    {/* Diagnostics tracking bottom summary bar */}
                    <div className="border-t border-slate-100 dark:border-slate-800 pt-2 flex items-center justify-between text-[10px] shrink-0">
                      <div className="flex items-center space-x-3 text-slate-500 dark:text-slate-400">
                        <span>Tests Ordered: <span className="font-mono font-bold text-medical-blue-500">{investigationAnalytics.testsOrdered}</span></span>
                        <span>•</span>
                        <span>Total Cost: <span className="font-mono font-bold text-slate-800 dark:text-slate-200">₹{investigationAnalytics.totalCost}</span></span>
                      </div>
                      <div className="text-slate-400 font-mono text-right">
                        Accumulated Wait: <span className="font-bold text-slate-700 dark:text-slate-350">{Math.round(investigationAnalytics.totalDurationSeconds / 60)} mins</span>
                      </div>
                    </div>
                  </div>
                )}

                {/* 5. Differential Diagnosis Board Tab layout */}
                {activeTab === 'differential' && (
                  <div className="flex-1 flex flex-col justify-between space-y-4 animate-slide-in h-[460px]">
                    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 flex-1 overflow-hidden h-[410px]">
                      
                      {/* Left: Active Board & Search (3/5 cols) */}
                      <div className="md:col-span-3 flex flex-col space-y-3 h-full overflow-hidden">
                        
                        {/* Search and Autocomplete Input */}
                        <div className="relative shrink-0">
                          <div className="flex items-center space-x-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-lg px-2.5 py-1.5">
                            <Search className="h-4 w-4 text-slate-450 shrink-0" />
                            <input
                              type="text"
                              placeholder="Search and add diseases to differential board..."
                              value={diffSearchQuery}
                              onChange={(e) => setDiffSearchQuery(e.target.value)}
                              className="bg-transparent border-none text-xs w-full focus:outline-none text-slate-800 dark:text-slate-200"
                            />
                            {diffSearchQuery && (
                              <button 
                                onClick={() => setDiffSearchQuery('')}
                                className="text-slate-400 hover:text-slate-200 p-0.5"
                              >
                                <X className="h-3.5 w-3.5" />
                              </button>
                            )}
                          </div>
                          
                          {/* Search Dropdown / Autocomplete Results */}
                          {diffSearchQuery && (
                            <div className="absolute left-0 right-0 top-full mt-1 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-lg shadow-xl z-20 max-h-[160px] overflow-y-auto">
                              {DISEASES.filter(
                                d => !differentialBoard.entries[d.id] && 
                                (d.name.toLowerCase().includes(diffSearchQuery.toLowerCase()) || 
                                 d.category.toLowerCase().includes(diffSearchQuery.toLowerCase()))
                              ).length === 0 ? (
                                <div className="p-3 text-xs text-slate-405 italic text-center">
                                  No compatible diseases found or already added
                                </div>
                              ) : (
                                DISEASES.filter(
                                  d => !differentialBoard.entries[d.id] && 
                                  (d.name.toLowerCase().includes(diffSearchQuery.toLowerCase()) || 
                                   d.category.toLowerCase().includes(diffSearchQuery.toLowerCase()))
                                ).map((disease) => (
                                  <button
                                    key={disease.id}
                                    onClick={() => {
                                      playBeep();
                                      addDifferential(disease.id);
                                      setDiffSearchQuery('');
                                    }}
                                    className="w-full text-left px-3 py-2 text-xs hover:bg-slate-100 dark:hover:bg-slate-900 border-b border-slate-100 dark:border-slate-900 last:border-b-0 flex items-center justify-between transition-colors cursor-pointer"
                                  >
                                    <div>
                                      <span className="font-bold text-slate-800 dark:text-slate-200">{disease.name}</span>
                                      <span className="ml-2 text-[9px] text-slate-400 font-mono">({disease.category})</span>
                                    </div>
                                    <span className="text-[10px] text-medical-blue-500 font-bold">+ Add</span>
                                  </button>
                                ))
                              )}
                            </div>
                          )}
                        </div>

                        {/* List of active differentials */}
                        <div className="flex-1 overflow-y-auto space-y-2 pr-1 max-h-[340px] scrollbar-thin">
                          {Object.keys(differentialBoard.entries).length === 0 ? (
                            <div className="flex flex-col items-center justify-center text-center p-6 border border-dashed border-slate-200 dark:border-slate-800 rounded-lg text-slate-400 h-full">
                              <Sliders className="h-8 w-8 text-slate-300 dark:text-slate-700 mb-2 animate-pulse" />
                              <p className="text-xs font-semibold">Your Differential Board is empty.</p>
                              <p className="text-[10px] text-slate-400 mt-1 max-w-[200px] leading-relaxed">
                                Search and add potential clinical diseases above to start mapping evidence.
                              </p>
                            </div>
                          ) : (
                            Object.values(differentialBoard.entries)
                              .sort((a, b) => a.rank - b.rank)
                              .map((entry) => {
                                const isSelected = selectedDiffId === entry.diseaseId;
                                const isWorking = differentialBoard.workingDiagnosisId === entry.diseaseId;
                                
                                // Color based on confidence levels
                                let confColor = 'text-red-500 bg-red-50/30 border-red-200 dark:bg-red-950/10 dark:border-red-900/30';
                                if (entry.confidence > 70) {
                                  confColor = 'text-emerald-500 bg-emerald-50/30 border-emerald-200 dark:bg-emerald-950/10 dark:border-emerald-900/30';
                                } else if (entry.confidence > 35) {
                                  confColor = 'text-amber-500 bg-amber-50/30 border-amber-200 dark:bg-amber-950/10 dark:border-amber-900/30';
                                }

                                return (
                                  <div
                                    key={entry.diseaseId}
                                    className={`p-3 rounded-lg border transition-all flex flex-col space-y-2 ${
                                      isSelected
                                        ? 'border-medical-blue-500 bg-slate-50/40 dark:bg-slate-900/20'
                                        : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 hover:border-slate-350 dark:hover:border-slate-700'
                                    }`}
                                    onClick={() => setSelectedDiffId(entry.diseaseId)}
                                  >
                                    {/* Header: Rank + Name + Working Diagnosis + Remove */}
                                    <div className="flex justify-between items-start">
                                      <div className="flex items-center space-x-2">
                                        <span className="flex items-center justify-center w-5 h-5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-mono font-bold text-slate-500">
                                          {entry.rank}
                                        </span>
                                        <div>
                                          <h4 className="text-xs font-bold text-slate-800 dark:text-slate-200 flex flex-wrap gap-1 items-center">
                                            <span>{entry.diseaseName}</span>
                                            {isWorking && (
                                              <span className="text-[7px] px-1 py-0.5 rounded font-mono font-extrabold uppercase bg-emerald-500 text-white animate-pulse">
                                                WORKING
                                              </span>
                                            )}
                                          </h4>
                                        </div>
                                      </div>
                                      
                                      <div className="flex items-center space-x-1 shrink-0">
                                        {/* Rank Up / Down controls */}
                                        <button
                                          disabled={entry.rank === 1}
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            playBeep();
                                            updateRank(entry.diseaseId, entry.rank - 1);
                                          }}
                                          className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer"
                                          title="Move Up (Increase Likelihood)"
                                        >
                                          <ArrowUp className="h-3 w-3 text-slate-400" />
                                        </button>
                                        <button
                                          disabled={entry.rank === Object.keys(differentialBoard.entries).length}
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            playBeep();
                                            updateRank(entry.diseaseId, entry.rank + 1);
                                          }}
                                          className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded disabled:opacity-30 disabled:hover:bg-transparent cursor-pointer"
                                          title="Move Down (Decrease Likelihood)"
                                        >
                                          <ArrowDown className="h-3 w-3 text-slate-400" />
                                        </button>
                                        
                                        {/* Working Diagnosis Toggle */}
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            playBeep();
                                            setWorkingDiagnosis(isWorking ? null : entry.diseaseId);
                                          }}
                                          className={`p-1 rounded transition-colors cursor-pointer ${
                                            isWorking 
                                              ? 'text-emerald-500 hover:bg-emerald-50/10' 
                                              : 'text-slate-400 hover:text-slate-650 dark:hover:text-slate-350 hover:bg-slate-100 dark:hover:bg-slate-800'
                                          }`}
                                          title={isWorking ? "Unset Working Diagnosis" : "Set as Working Diagnosis"}
                                        >
                                          <Heart className="h-3.5 w-3.5 fill-current" />
                                        </button>
                                        
                                        {/* Remove differential button */}
                                        <button
                                          onClick={(e) => {
                                            e.stopPropagation();
                                            playBeep();
                                            removeDifferential(entry.diseaseId);
                                          }}
                                          className="p-1 text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 rounded cursor-pointer"
                                          title="Remove Differential"
                                        >
                                          <Trash2 className="h-3.5 w-3.5" />
                                        </button>
                                      </div>
                                    </div>

                                    {/* Confidence Slider */}
                                    <div className="flex items-center space-x-3 text-[10px]">
                                      <span className="text-slate-500 font-mono">Confidence:</span>
                                      <input
                                        type="range"
                                        min="0"
                                        max="100"
                                        value={entry.confidence}
                                        onChange={(e) => updateConfidence(entry.diseaseId, parseInt(e.target.value))}
                                        className="flex-1 accent-medical-blue-500 h-1 rounded-lg cursor-pointer bg-slate-200 dark:bg-slate-800"
                                        onClick={(e) => e.stopPropagation()}
                                      />
                                      <span className={`px-1.5 py-0.5 rounded border font-mono font-bold ${confColor}`}>
                                        {entry.confidence}%
                                      </span>
                                    </div>

                                    {/* Linked Evidence Count Indicators */}
                                    <div className="flex items-center space-x-3 text-[8.5px] font-mono text-slate-400 border-t border-slate-100 dark:border-slate-900 pt-1.5">
                                      <div className="flex items-center space-x-1">
                                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                                        <span>Supporting: <strong className="text-slate-700 dark:text-slate-300 font-extrabold">{entry.supportingEvidence.length}</strong></span>
                                      </div>
                                      <div className="flex items-center space-x-1">
                                        <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span>
                                        <span>Contradicting: <strong className="text-slate-700 dark:text-slate-300 font-extrabold">{entry.contradictingEvidence.length}</strong></span>
                                      </div>
                                      {entry.supportingEvidence.length === 0 && entry.contradictingEvidence.length === 0 && (
                                        <span className="text-[7.5px] text-amber-500 italic ml-auto select-none animate-pulse-subtle">
                                          No evidence linked yet. Link facts on the right panel.
                                        </span>
                                      )}
                                    </div>
                                    
                                    {/* Linked Evidence display (if selected) */}
                                    {isSelected && (entry.supportingEvidence.length > 0 || entry.contradictingEvidence.length > 0) && (
                                      <div className="space-y-1 border-t border-slate-100 dark:border-slate-900 pt-2 text-[9px] font-mono max-h-[80px] overflow-y-auto">
                                        {entry.supportingEvidence.map((ev, idx) => (
                                          <div key={`s-${idx}`} className="flex justify-between items-center text-emerald-700 dark:text-emerald-400 bg-emerald-50/20 dark:bg-emerald-950/10 px-2 py-0.5 rounded">
                                            <span className="truncate max-w-[90%] font-medium">✓ {ev}</span>
                                            <button
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                playBeep();
                                                unlinkEvidence(entry.diseaseId, ev, 'support');
                                              }}
                                              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                                            >
                                              <X className="h-2.5 w-2.5" />
                                            </button>
                                          </div>
                                        ))}
                                        {entry.contradictingEvidence.map((ev, idx) => (
                                          <div key={`c-${idx}`} className="flex justify-between items-center text-red-700 dark:text-red-400 bg-red-50/20 dark:bg-red-950/10 px-2 py-0.5 rounded">
                                            <span className="truncate max-w-[90%] font-medium">✗ {ev}</span>
                                            <button
                                              onClick={(e) => {
                                                e.stopPropagation();
                                                playBeep();
                                                unlinkEvidence(entry.diseaseId, ev, 'contradict');
                                              }}
                                              className="text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 cursor-pointer"
                                            >
                                              <X className="h-2.5 w-2.5" />
                                            </button>
                                          </div>
                                        ))}
                                      </div>
                                    )}

                                  </div>
                                );
                              })
                          )}
                        </div>

                      </div>

                      {/* Right: Collected Evidence Harvester & Notes (2/5 cols) */}
                      <div className="md:col-span-2 flex flex-col justify-between space-y-3 h-full overflow-hidden border-l border-slate-100 dark:border-slate-800 pl-3">
                        
                        {/* Harvester Section */}
                        <div className="flex flex-col flex-1 min-h-[200px] max-h-[240px] overflow-hidden">
                          <span className="text-[8px] font-bold font-mono text-slate-500 uppercase tracking-wider block mb-1">
                            Evidence Harvester Pool
                          </span>
                          
                          {/* Lists of facts */}
                          <div className="flex-1 overflow-y-auto space-y-1.5 pr-1 border border-slate-200 dark:border-slate-800 rounded-lg p-2 bg-slate-50/20 dark:bg-slate-900/10 max-h-[200px] scrollbar-thin">
                            {(() => {
                              // Harvested lists
                              const harvestedHistory: string[] = [];
                              chatLog.forEach(msg => {
                                if (msg.sender === 'patient') {
                                  const intentLabel = guidedCategories.find(c => c.intent === msg.intent)?.label || 'Patient Statement';
                                  harvestedHistory.push(`Patient: "${msg.text}" (${intentLabel})`);
                                }
                              });

                              const harvestedExams: string[] = [];
                              Object.keys(performedExams).forEach(key => {
                                if (performedExams[key]) {
                                  const [catId, secId] = key.split('.');
                                  const sub = getExamSubSection(catId, secId);
                                  if (sub) {
                                    const catLabel = examCategories.find(c => c.id === catId)?.label.split(' ')[0] || catId;
                                    harvestedExams.push(`${catLabel} Exam: "${sub.finding}"`);
                                  }
                                }
                              });

                              const harvestedLabs: string[] = [];
                              Object.keys(orderedInvestigations).forEach(id => {
                                const order = orderedInvestigations[id];
                                if (order.status === 'completed' || order.status === 'reported') {
                                  const res = getInvestigationResult(id);
                                  const def = INVESTIGATIONS.find(t => t.id === id);
                                  if (res && def) {
                                    const valStr = res.value ? `: ${res.value}` : '';
                                    harvestedLabs.push(`${def.name}${valStr} (${res.abnormal ? 'Abnormal' : 'Normal'})`);
                                  }
                                }
                              });

                              const harvestedVitals: string[] = [];
                              if (activePatient) {
                                const v = activePatient.vitalSigns;
                                harvestedVitals.push(`Vitals: Temperature ${v.temp}°C (${isVitalAbnormal('temp', v.temp) ? 'Abnormal' : 'Normal'})`);
                                harvestedVitals.push(`Vitals: Heart Rate ${v.hr} bpm (${isVitalAbnormal('hr', v.hr) ? 'Abnormal' : 'Normal'})`);
                                harvestedVitals.push(`Vitals: Blood Pressure ${v.bp} (${isVitalAbnormal('bp', v.bp) ? 'Abnormal' : 'Normal'})`);
                                harvestedVitals.push(`Vitals: SpO2 ${v.spo2}% (${isVitalAbnormal('spo2', v.spo2) ? 'Abnormal' : 'Normal'})`);
                                harvestedVitals.push(`Vitals: Respiratory Rate ${v.rr} bpm (${isVitalAbnormal('rr', v.rr) ? 'Abnormal' : 'Normal'})`);
                              }

                              const allFacts = [...harvestedVitals, ...harvestedHistory, ...harvestedExams, ...harvestedLabs];
                              
                              if (allFacts.length === 0) {
                                return (
                                  <div className="text-[10px] text-slate-400 italic text-center py-6 leading-normal select-none">
                                    No findings discovered yet. Interview the patient, perform physical bedside checks, or run lab panels to harvest facts.
                                  </div>
                                );
                              }

                              return allFacts.map((factText, idx) => {
                                const entry = selectedDiffId ? differentialBoard.entries[selectedDiffId] : null;
                                const isSupporting = entry?.supportingEvidence.includes(factText);
                                const isContradicting = entry?.contradictingEvidence.includes(factText);

                                return (
                                  <div
                                    key={idx}
                                    className="p-1.5 rounded border border-slate-200 dark:border-slate-800/80 bg-white dark:bg-slate-950 text-[9px] leading-relaxed flex flex-col space-y-1.5"
                                  >
                                    <div className="text-slate-800 dark:text-slate-200 font-medium font-mono">{factText}</div>
                                    
                                    {selectedDiffId ? (
                                      <div className="flex space-x-1 justify-end pt-0.5 border-t border-slate-100 dark:border-slate-900">
                                        <button
                                          onClick={() => {
                                            playBeep();
                                            unlinkEvidence(selectedDiffId, factText, 'support');
                                            unlinkEvidence(selectedDiffId, factText, 'contradict');
                                          }}
                                          className={`px-1.5 py-0.5 rounded text-[8px] font-bold font-mono transition-colors cursor-pointer ${
                                            (!isSupporting && !isContradicting)
                                              ? 'bg-slate-500 text-white dark:bg-slate-650'
                                              : 'bg-slate-100 text-slate-700 hover:bg-slate-200 dark:bg-slate-900/40 dark:text-slate-450 dark:hover:bg-slate-900/60'
                                          }`}
                                        >
                                          {(!isSupporting && !isContradicting) ? '✓ Neutral' : 'Neutral'}
                                        </button>
                                        <button
                                          onClick={() => {
                                            playBeep();
                                            if (isSupporting) {
                                              unlinkEvidence(selectedDiffId, factText, 'support');
                                            } else {
                                              linkEvidence(selectedDiffId, factText, 'support');
                                            }
                                          }}
                                          className={`px-1.5 py-0.5 rounded text-[8px] font-bold font-mono transition-colors cursor-pointer ${
                                            isSupporting
                                              ? 'bg-emerald-500 text-white'
                                              : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100 dark:bg-emerald-950/20 dark:text-emerald-450 dark:hover:bg-emerald-950/40'
                                          }`}
                                        >
                                          {isSupporting ? '✓ Supporting' : '+ Support'}
                                        </button>
                                        <button
                                          onClick={() => {
                                            playBeep();
                                            if (isContradicting) {
                                              unlinkEvidence(selectedDiffId, factText, 'contradict');
                                            } else {
                                              linkEvidence(selectedDiffId, factText, 'contradict');
                                            }
                                          }}
                                          className={`px-1.5 py-0.5 rounded text-[8px] font-bold font-mono transition-colors cursor-pointer ${
                                            isContradicting
                                              ? 'bg-red-500 text-white'
                                              : 'bg-red-50 text-red-700 hover:bg-red-100 dark:bg-red-950/20 dark:text-red-450 dark:hover:bg-red-950/40'
                                          }`}
                                        >
                                          {isContradicting ? '✗ Contradicting' : '+ Contradict'}
                                        </button>
                                      </div>
                                    ) : (
                                      <div className="text-[7.5px] text-slate-400 italic text-right select-none font-mono">
                                        Select a differential item on the left to link this fact
                                      </div>
                                    )}
                                  </div>
                                );
                              });
                            })()}
                          </div>
                        </div>

                        {/* Clinical Notes Section */}
                        <div className="flex flex-col flex-1 shrink-0 mt-1 h-[100px] overflow-hidden">
                          <span className="text-[8px] font-bold font-mono text-slate-500 uppercase tracking-wider block mb-1">
                            Clinical Reasoning Notes
                          </span>
                          <textarea
                            className="w-full flex-1 rounded-lg border border-slate-200 bg-white p-2 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 font-mono resize-none leading-normal shadow-inner"
                            value={differentialBoard.notes}
                            onChange={(e) => updateClinicalNotes(e.target.value)}
                            placeholder="Write down your clinical diagnosis notes, findings summary, and pathophysiological reasoning..."
                          />
                        </div>

                      </div>

                    </div>

                    {/* Progress tracking analytics footer */}
                    <div className="border-t border-slate-100 dark:border-slate-800 pt-2 flex items-center justify-between text-[10px] shrink-0">
                      <div className="flex items-center space-x-3 text-slate-550 dark:text-slate-450">
                        <span>Total Differentials: <span className="font-mono font-bold text-medical-blue-500">{Object.keys(differentialBoard.entries).length}</span></span>
                        <span>•</span>
                        <span>Working Diagnosis: <span className={`font-mono font-bold ${differentialBoard.workingDiagnosisId ? 'text-emerald-500' : 'text-slate-450'}`}>
                          {differentialBoard.workingDiagnosisId 
                            ? (differentialBoard.entries[differentialBoard.workingDiagnosisId]?.diseaseName || differentialBoard.workingDiagnosisId)
                            : 'Not Selected'}
                        </span></span>
                      </div>
                      <div className="text-slate-440 font-mono text-right select-none">
                        Rounds: <span className="font-bold text-slate-750 dark:text-slate-350">Active Sim Session</span>
                      </div>
                    </div>

                  </div>
                )}

                {/* 6. Treatment & Management Tab layout */}
                {activeTab === 'treatment' && (
                  <div className="flex-1 flex flex-col justify-between space-y-4 animate-slide-in h-[340px] overflow-y-auto pr-1 scrollbar-thin">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      
                      {/* Left Side: Clinical Interventions Form Deck */}
                      <div className="space-y-4">
                        {/* A. Medications Prescribing */}
                        <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-3 bg-slate-50/20 dark:bg-slate-900/5 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                              Prescribing Cabinet
                            </span>
                            <span className="text-[8px] bg-sky-100 text-sky-850 px-1.5 py-0.5 rounded font-mono dark:bg-sky-950/20 dark:text-sky-400">
                              Drugs
                            </span>
                          </div>
                          
                          {/* Search bar & filter pills for meds */}
                          <div className="flex space-x-2">
                            <div className="flex-1 flex items-center space-x-1.5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded px-2 py-1">
                              <Search className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                              <input
                                type="text"
                                placeholder="Search drug..."
                                value={medSearchQuery}
                                onChange={(e) => setMedSearchQuery(e.target.value)}
                                disabled={!!managementPlan.submittedDiagnosisId}
                                className="bg-transparent border-none text-[10px] w-full focus:outline-none text-slate-800 dark:text-slate-250 font-mono"
                              />
                            </div>
                            <select
                              value={medFilterCat}
                              onChange={(e) => setMedFilterCat(e.target.value)}
                              disabled={!!managementPlan.submittedDiagnosisId}
                              className="text-[10px] rounded border border-slate-200 bg-white p-1 focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-250"
                            >
                              <option value="all">All Categories</option>
                              <option value="Cardiology">Cardiology</option>
                              <option value="Respiratory">Respiratory</option>
                              <option value="Neurology">Neurology</option>
                              <option value="Endocrinology">Endocrinology</option>
                              <option value="Infectious Disease">Infectious</option>
                              <option value="Emergency Medicine">Emergency</option>
                              <option value="General Medicine">General/Fluids</option>
                            </select>
                          </div>
                          
                          {/* Search Dropdown / Autocomplete results for meds */}
                          <div className="max-h-[110px] overflow-y-auto border border-slate-200 dark:border-slate-800 rounded p-1 space-y-1 bg-white dark:bg-slate-950 scrollbar-thin">
                            {filteredMedications.length === 0 ? (
                              <div className="text-[9px] text-slate-400 italic text-center py-2">No drugs match search query.</div>
                            ) : (
                              filteredMedications.map(med => {
                                const isPrescribed = managementPlan.medications.some(m => m.medicationId === med.id);
                                const isSelected = selectedMedId === med.id;
                                return (
                                  <div key={med.id} className="space-y-1">
                                    <div 
                                      onClick={() => {
                                        if (managementPlan.submittedDiagnosisId) return;
                                        playBeep();
                                        setSelectedMedId(isSelected ? null : med.id);
                                        // Reset dosage/route/freq inputs
                                        setDosageInput('');
                                        setRouteInput('Oral');
                                        setFreqInput('Once');
                                      }}
                                      className={`p-1.5 rounded border text-[9.5px] cursor-pointer transition-all flex items-center justify-between ${
                                        isPrescribed
                                          ? 'bg-emerald-50/30 border-emerald-250 text-emerald-855 dark:bg-emerald-950/10 dark:border-emerald-900/30 dark:text-emerald-350'
                                          : isSelected
                                            ? 'border-medical-blue-500 bg-slate-50 dark:bg-slate-900'
                                            : 'border-slate-100 hover:border-slate-200 dark:border-slate-900 dark:hover:border-slate-800 bg-slate-50/20 dark:bg-slate-900/5'
                                      }`}
                                    >
                                      <div>
                                        <span className="font-bold text-slate-800 dark:text-slate-200">{med.name}</span>
                                        <span className="ml-1.5 text-[8px] font-mono text-slate-400">({med.category})</span>
                                      </div>
                                      <span className="text-[9px] font-bold text-medical-blue-500">
                                        {isPrescribed ? 'Prescribed ✓' : isSelected ? 'Configuring...' : '+ Select'}
                                      </span>
                                    </div>
                                    
                                    {/* Inline configuration form */}
                                    {isSelected && !isPrescribed && (
                                      <div className="p-2 border-x border-b border-medical-blue-200 bg-medical-blue-50/10 dark:border-blue-900/40 rounded-b-md space-y-2 text-[9px] font-mono animate-slide-in">
                                        <div className="text-[8px] text-slate-450 dark:text-slate-350 leading-relaxed mb-1">
                                          {med.description}
                                        </div>
                                        <div className="grid grid-cols-3 gap-2">
                                          <div>
                                            <span className="text-[7.5px] text-slate-450 block mb-0.5">DOSAGE</span>
                                            <input
                                              type="text"
                                              placeholder="e.g. 300mg, 5000U"
                                              value={dosageInput}
                                              onChange={(e) => setDosageInput(e.target.value)}
                                              className="w-full rounded border border-slate-200 bg-white p-1 text-[9px] focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                                            />
                                          </div>
                                          <div>
                                            <span className="text-[7.5px] text-slate-450 block mb-0.5">ROUTE</span>
                                            <select
                                              value={routeInput}
                                              onChange={(e) => setRouteInput(e.target.value)}
                                              className="w-full rounded border border-slate-200 bg-white p-1 text-[9px] focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                                            >
                                              <option value="Oral">Oral</option>
                                              <option value="IV">IV</option>
                                              <option value="Sublingual">Sublingual</option>
                                              <option value="Inhalation">Inhalation</option>
                                              <option value="Subcutaneous">Subcutaneous</option>
                                            </select>
                                          </div>
                                          <div>
                                            <span className="text-[7.5px] text-slate-450 block mb-0.5">FREQUENCY</span>
                                            <select
                                              value={freqInput}
                                              onChange={(e) => setFreqInput(e.target.value)}
                                              className="w-full rounded border border-slate-200 bg-white p-1 text-[9px] focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                                            >
                                              <option value="Once">Once</option>
                                              <option value="Stat">Stat</option>
                                              <option value="Daily">Daily</option>
                                              <option value="TID">TID</option>
                                              <option value="QID">QID</option>
                                              <option value="PRN">PRN</option>
                                            </select>
                                          </div>
                                        </div>
                                        <div className="flex justify-end pt-1">
                                          <Button
                                            variant="primary"
                                            size="sm"
                                            disabled={!dosageInput.trim()}
                                            onClick={() => {
                                              playBeep();
                                              prescribeMedication(med.id, med.name, dosageInput.trim(), routeInput, freqInput);
                                              setSelectedMedId(null);
                                            }}
                                            className="text-[8px] py-1 px-2.5"
                                          >
                                            Prescribe drug
                                          </Button>
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                );
                              })
                            )}
                          </div>
                        </div>
                        
                        {/* B. Procedures Deck */}
                        <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-3 bg-slate-50/20 dark:bg-slate-900/5 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                              Procedures Deck
                            </span>
                            <span className="text-[8px] bg-purple-100 text-purple-800 px-1.5 py-0.5 rounded font-mono dark:bg-purple-955/20 dark:text-purple-400">
                              clinical
                            </span>
                          </div>
                          
                          {/* Procedures Grid */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-[110px] overflow-y-auto pr-0.5 scrollbar-thin">
                            {PROCEDURES.map(proc => {
                              const isDone = managementPlan.procedures.some(p => p.procedureId === proc.id);
                              return (
                                <div key={proc.id} className="border border-slate-200 dark:border-slate-800/80 p-2 rounded bg-white dark:bg-slate-950 flex flex-col justify-between space-y-1.5 hover:border-slate-300 dark:hover:border-slate-800 transition-all">
                                  <div>
                                    <div className="font-bold text-[9px] text-slate-800 dark:text-slate-200 flex items-center justify-between">
                                      <span className="truncate pr-1">{proc.name}</span>
                                      <span className="text-[7px] text-slate-400 font-mono capitalize">({proc.category})</span>
                                    </div>
                                    <p className="text-[7.5px] text-slate-400 leading-normal line-clamp-2 mt-0.5">{proc.description}</p>
                                  </div>
                                  <Button
                                    variant={isDone ? 'outline' : 'primary'}
                                    size="sm"
                                    disabled={!!managementPlan.submittedDiagnosisId}
                                    onClick={() => {
                                      playBeep();
                                      if (isDone) {
                                        cancelProcedure(proc.id);
                                      } else {
                                        performProcedure(proc.id, proc.name);
                                      }
                                    }}
                                    className="text-[8px] py-0.5 h-5 flex items-center justify-center font-bold"
                                  >
                                    {isDone ? 'Discontinue ✓' : 'Perform Procedure'}
                                  </Button>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* C. Surgical Referral Form */}
                        <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-3 bg-slate-50/20 dark:bg-slate-900/5 space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="text-[10px] font-bold font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                              Surgical Referral request
                            </span>
                            <span className="text-[8px] bg-red-100 text-red-800 px-1.5 py-0.5 rounded font-mono dark:bg-red-955/20 dark:text-red-400">
                              Surg
                            </span>
                          </div>

                          {managementPlan.referral ? (
                            <div className="p-2 border border-red-200 bg-red-50/10 dark:border-red-900/40 rounded flex items-center justify-between text-[9px] font-mono leading-relaxed">
                              <div>
                                <div className="font-bold text-slate-800 dark:text-slate-200 uppercase">
                                  {managementPlan.referral.priority} Referral Active
                                </div>
                                <div>Specialty: <span className="font-bold">{managementPlan.referral.specialty.toUpperCase()}</span></div>
                                <div className="text-[8px] text-slate-450 italic mt-0.5">Reason: "{managementPlan.referral.reason}"</div>
                              </div>
                              <Button
                                variant="outline"
                                size="sm"
                                disabled={!!managementPlan.submittedDiagnosisId}
                                onClick={() => {
                                  playBeep();
                                  cancelSurgicalReferral();
                                }}
                                className="text-[8px] py-1 px-2 border-red-500 hover:bg-red-50/20 text-red-500 font-bold shrink-0"
                              >
                                Cancel
                              </Button>
                            </div>
                          ) : (
                            <div className="space-y-2 text-[9px] font-mono">
                              <div className="grid grid-cols-2 gap-2">
                                <div>
                                  <span className="text-[7.5px] text-slate-450 block mb-0.5">SPECIALTY</span>
                                  <select
                                    value={refSpecialty}
                                    onChange={(e) => setRefSpecialty(e.target.value as any)}
                                    disabled={!!managementPlan.submittedDiagnosisId}
                                    className="w-full rounded border border-slate-200 bg-white p-1 text-[9px] focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-250"
                                  >
                                    <option value="cardiology">Cardiology</option>
                                    <option value="general-surgery">General Surgery</option>
                                    <option value="neurosurgery">Neurosurgery</option>
                                    <option value="cardiothoracic">Cardiothoracic</option>
                                  </select>
                                </div>
                                <div>
                                  <span className="text-[7.5px] text-slate-450 block mb-0.5">PRIORITY</span>
                                  <select
                                    value={refPriority}
                                    onChange={(e) => setRefPriority(e.target.value as any)}
                                    disabled={!!managementPlan.submittedDiagnosisId}
                                    className="w-full rounded border border-slate-200 bg-white p-1 text-[9px] focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-250"
                                  >
                                    <option value="routine">Routine</option>
                                    <option value="urgent">Urgent</option>
                                    <option value="emergent">Emergent</option>
                                  </select>
                                </div>
                              </div>
                              <div>
                                <span className="text-[7.5px] text-slate-450 block mb-0.5">CLINICAL REASON</span>
                                <input
                                  type="text"
                                  placeholder="Provide brief justification..."
                                  value={refReason}
                                  onChange={(e) => setRefReason(e.target.value)}
                                  disabled={!!managementPlan.submittedDiagnosisId}
                                  className="w-full rounded border border-slate-200 bg-white p-1 text-[9px] focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200"
                                />
                              </div>
                              <div className="flex justify-end pt-0.5">
                                <Button
                                  variant="primary"
                                  size="sm"
                                  disabled={!refReason.trim() || !!managementPlan.submittedDiagnosisId}
                                  onClick={() => {
                                    playBeep();
                                    submitSurgicalReferral(refSpecialty, refPriority, refReason.trim());
                                    setRefReason('');
                                  }}
                                  className="text-[8px] py-1 px-3"
                                >
                                  Submit Referral
                                </Button>
                              </div>
                            </div>
                          )}
                        </div>

                      </div>
                      
                      {/* Right Side: Active Management Dashboard & Notes & Submission */}
                      <div className="space-y-4">
                        
                        {/* 1. Final Diagnosis Submission Console */}
                        <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-3 bg-sky-500/5 space-y-2">
                          <span className="text-[10px] font-bold font-mono text-slate-500 dark:text-sky-450 uppercase tracking-wider block">
                            Final Diagnosis Submission
                          </span>
                          
                          {managementPlan.submittedDiagnosisId ? (
                            <div className="p-2 border border-emerald-500 bg-emerald-50/10 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-300 rounded text-[9.5px] font-mono leading-normal flex items-start space-x-2">
                              <span className="text-emerald-500 font-extrabold text-sm shrink-0 leading-none">✓</span>
                              <div>
                                <div className="font-extrabold uppercase text-[10px]">Case Diagnosis Locked</div>
                                <div>Submitted Diagnosis: <strong>{(DISEASES.find(d => d.id === managementPlan.submittedDiagnosisId)?.name || managementPlan.submittedDiagnosisId)}</strong></div>
                                <div className="text-[8px] text-slate-450 mt-1 italic">Simulation completed. Instructors are evaluating management outcomes.</div>
                              </div>
                            </div>
                          ) : (
                            <div className="space-y-2">
                              <div className="flex justify-between items-center text-[10px] font-mono">
                                <span className="text-slate-500">Working Diagnosis:</span>
                                <span className={`font-bold ${differentialBoard.workingDiagnosisId ? 'text-emerald-500' : 'text-slate-450'}`}>
                                  {differentialBoard.workingDiagnosisId 
                                    ? (differentialBoard.entries[differentialBoard.workingDiagnosisId]?.diseaseName || differentialBoard.workingDiagnosisId)
                                    : 'Not Selected (Set on Diff Board)'}
                                </span>
                              </div>
                              {differentialBoard.workingDiagnosisId && (
                                <div className="space-y-1.5 pt-1">
                                  <div className="flex justify-between items-center text-[9px] font-bold font-mono text-slate-450 uppercase tracking-wider">
                                    <span>Confidence:</span>
                                    <span className="text-medical-blue-500 font-mono font-bold">{submitConfidence}%</span>
                                  </div>
                                  <input 
                                    type="range" 
                                    min="0" 
                                    max="100" 
                                    value={submitConfidence} 
                                    onChange={(e) => setSubmitConfidence(parseInt(e.target.value))}
                                    className="w-full h-1 bg-slate-200 dark:bg-slate-850 rounded-lg appearance-none cursor-pointer accent-medical-blue-500"
                                  />
                                </div>
                              )}
                              <Button
                                variant="primary"
                                fullWidth
                                size="sm"
                                disabled={!differentialBoard.workingDiagnosisId}
                                onClick={() => {
                                  if (!differentialBoard.workingDiagnosisId) return;
                                  playAlert();
                                  submitFinalDiagnosis(differentialBoard.workingDiagnosisId, submitConfidence);
                                  alert(`Final Diagnosis Submitted: ${differentialBoard.entries[differentialBoard.workingDiagnosisId!]?.diseaseName || differentialBoard.workingDiagnosisId}\n\nClinical plan, procedures, and medication parameters are now locked for instructor telemetry review.`);
                                }}
                                className="text-[10px] py-1.5 font-bold uppercase bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white border-none shadow-md shrink-0 cursor-pointer"
                              >
                                Submit final diagnosis report
                              </Button>
                            </div>
                          )}
                        </div>

                        {/* 2. Active Plan Summary / Dashboard */}
                        <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-3 bg-slate-50/20 dark:bg-slate-900/5 space-y-2">
                          <span className="text-[10px] font-bold font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                            Active Management Dashboard
                          </span>

                          <div className="space-y-2 text-[9.5px] font-mono leading-normal max-h-[130px] overflow-y-auto scrollbar-thin">
                            {/* Medications */}
                            <div>
                              <span className="text-[7.5px] text-slate-450 block uppercase font-extrabold mb-1">Prescribed Medications</span>
                              {managementPlan.medications.length === 0 ? (
                                <div className="text-[8.5px] text-slate-400 italic">No drugs prescribed yet.</div>
                              ) : (
                                <div className="space-y-1">
                                  {managementPlan.medications.map(med => (
                                    <div key={med.medicationId} className="flex justify-between items-center bg-white dark:bg-slate-950 p-1.5 rounded border border-slate-100 dark:border-slate-900">
                                      <div className="text-[9px]">
                                        <span className="font-bold text-slate-800 dark:text-slate-200">{med.name}</span>
                                        <span className="text-slate-500 ml-1.5">({med.dosage} • {med.route} • {med.frequency})</span>
                                      </div>
                                      <button
                                        disabled={!!managementPlan.submittedDiagnosisId}
                                        onClick={() => {
                                          playBeep();
                                          deprescribeMedication(med.medicationId);
                                        }}
                                        className="text-slate-400 hover:text-red-500 p-0.5 rounded cursor-pointer disabled:opacity-30"
                                      >
                                        <Trash2 className="h-3 w-3" />
                                      </button>
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* Procedures */}
                            <div className="pt-1.5 border-t border-slate-100 dark:border-slate-900">
                              <span className="text-[7.5px] text-slate-450 block uppercase font-extrabold mb-1">Performed Procedures</span>
                              {managementPlan.procedures.length === 0 ? (
                                <div className="text-[8.5px] text-slate-400 italic">No procedures completed.</div>
                              ) : (
                                <div className="flex flex-wrap gap-1.5">
                                  {managementPlan.procedures.map(proc => (
                                    <span key={proc.procedureId} className="inline-flex items-center space-x-1.5 bg-purple-50 text-purple-700 dark:bg-purple-950/20 dark:text-purple-400 border border-purple-200 dark:border-purple-900/30 px-1.5 py-0.5 rounded text-[8.5px] font-bold">
                                      <span>{proc.name}</span>
                                      <button
                                        disabled={!!managementPlan.submittedDiagnosisId}
                                        onClick={() => {
                                          playBeep();
                                          cancelProcedure(proc.procedureId);
                                        }}
                                        className="text-purple-400 hover:text-red-500 font-extrabold cursor-pointer disabled:opacity-30"
                                      >
                                        ×
                                      </button>
                                    </span>
                                  ))}
                                </div>
                              )}
                            </div>

                            {/* Supportive Care Checklist */}
                            <div className="pt-1.5 border-t border-slate-100 dark:border-slate-900">
                              <span className="text-[7.5px] text-slate-450 block uppercase font-extrabold mb-1">Supportive Care & Monitoring</span>
                              <div className="grid grid-cols-2 gap-1.5 pt-0.5 text-[8.5px]">
                                {[
                                  { id: 'cardiac', label: 'Continuous ECG' },
                                  { id: 'vitals', label: 'Hourly Vitals' },
                                  { id: 'bed-rest', label: 'Complete Bed Rest' },
                                  { id: 'npo', label: 'NPO (Nil By Mouth)' }
                                ].map(item => {
                                  const isChecked = managementPlan.monitoringOrders.includes(item.id);
                                  return (
                                    <label key={item.id} className="flex items-center space-x-1.5 text-slate-700 dark:text-slate-350 cursor-pointer select-none">
                                      <input
                                        type="checkbox"
                                        checked={isChecked}
                                        disabled={!!managementPlan.submittedDiagnosisId}
                                        onChange={() => {
                                          playBeep();
                                          toggleMonitoringOrder(item.id);
                                        }}
                                        className="accent-medical-blue-500 cursor-pointer disabled:opacity-50"
                                      />
                                      <span className={isChecked ? 'font-bold text-slate-800 dark:text-slate-200' : ''}>{item.label}</span>
                                    </label>
                                  );
                                })}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* 3. Clinical Management Notes Text Area */}
                        <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-3 bg-slate-50/20 dark:bg-slate-900/5 space-y-2">
                          <span className="text-[10px] font-bold font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                            Clinical Management Notes
                          </span>
                          <textarea
                            disabled={!!managementPlan.submittedDiagnosisId}
                            className="w-full h-[65px] rounded border border-slate-200 bg-white p-2 text-xs focus:outline-none dark:border-slate-800 dark:bg-slate-900 dark:text-slate-200 font-mono resize-none leading-normal shadow-inner"
                            value={managementPlan.notes}
                            onChange={(e) => updateManagementNotes(e.target.value)}
                            placeholder="State clinical rationale, expected outcomes, complications check, and supportive decisions..."
                          />
                        </div>

                        {/* 4. Clinical Activity & Progression Log */}
                        <div className="border border-slate-200 dark:border-slate-800 rounded-lg p-3 bg-slate-50/20 dark:bg-slate-900/5 space-y-2">
                          <span className="text-[10px] font-bold font-mono text-slate-500 dark:text-slate-400 uppercase tracking-wider block">
                            Clinical Activity & Progression Log
                          </span>
                          <div className="border border-slate-200 dark:border-slate-800 rounded bg-slate-950 p-2.5 font-mono text-[9px] text-slate-350 max-h-[140px] overflow-y-auto scrollbar-thin space-y-2">
                            {clinicalTimeline.length === 0 ? (
                              <div className="text-slate-500 italic text-[8.5px]">No clinical events logged. Perform actions to populate timeline.</div>
                            ) : (
                              [...clinicalTimeline].slice().reverse().map((evt) => {
                                const categoryIcons: Record<string, string> = {
                                  interview: '💬',
                                  examination: '🩺',
                                  investigation: '🔬',
                                  medication: '💊',
                                  procedure: '⚡',
                                  referral: '📋',
                                  monitoring: '📊',
                                  deterioration: '⚠️',
                                  emergency: '🚨',
                                  diagnosis: '🎯',
                                  system: '⚙️',
                                };
                                const severityColors: Record<string, string> = {
                                  critical: 'text-red-400 font-bold',
                                  warning: 'text-amber-400',
                                  success: 'text-emerald-400 font-bold',
                                  info: 'text-slate-300',
                                };
                                const timeStr = formatElapsedTime(evt.simTimeSeconds);
                                return (
                                  <div key={evt.id} className="border-b border-slate-900 pb-1.5 last:border-0 flex flex-col space-y-0.5">
                                    <div className="flex justify-between items-center text-[8px] text-slate-500">
                                      <span>{categoryIcons[evt.category] || '📋'} {evt.category.toUpperCase()}</span>
                                      <span>+{timeStr}</span>
                                    </div>
                                    <div className={severityColors[evt.severity] || 'text-slate-255'}>
                                      {evt.title}
                                    </div>
                                    {evt.description && (
                                      <div className="text-slate-400 text-[8px] leading-relaxed mt-0.5 font-sans">
                                        {evt.description}
                                      </div>
                                    )}
                                  </div>
                                );
                              })
                            )}
                          </div>
                        </div>

                      </div>

                    </div>
                  </div>
                )}
              </CardContent>
                </>
              )}
            </Card>

            {/* Interaction placeholder (Discharged/Surgical Check) */}
            <Card className="border-slate-200 dark:border-hospital-dark-border">
              <CardContent className="p-3 flex items-center justify-between text-xs">
                <div className="flex items-center space-x-2 text-slate-500 dark:text-slate-400">
                  <Clipboard className="h-4 w-4 text-slate-450" />
                  <span>Shift Status:</span>
                  <span className={`font-mono font-bold ${
                    activeTab === 'exam' 
                      ? (examAnalytics.examsPerformed >= 5 ? 'text-emerald-500' : 'text-slate-400')
                      : (analytics.completed ? 'text-emerald-500' : 'text-slate-400')
                  }`}>
                    {activeTab === 'exam'
                      ? (examAnalytics.examsPerformed >= 5 ? 'COMPLETED (5+ exams)' : 'IN PROGRESS')
                      : (analytics.completed ? 'COMPLETED (5+ QA)' : 'IN PROGRESS')}
                  </span>
                </div>
                {activeTab === 'exam' ? (
                  <div className="text-[10px] font-mono text-slate-400 text-right">
                    Exams: <span className="font-bold">{examAnalytics.examsPerformed}</span> • Elapsed: <span className="font-bold">{examAnalytics.durationSeconds}s</span>
                  </div>
                ) : (
                  <div className="text-[10px] font-mono text-slate-400 text-right">
                    Questions: <span className="font-bold">{analytics.questionsAsked}</span> • Time: <span className="font-bold">{analytics.durationSeconds}s</span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Right column: Chest Mapper & Checklist */}
          <div className="lg:col-span-1 space-y-5">
            {/* 1. Auscultation chest vector component */}
            <AuscultationTorso signs={activeCase.signs} examination={activeCase.examination} performedExams={performedExams} onPlayBeep={playBeep} />

            {/* 2. Objectives checklist */}
            <Card className="border-slate-200 dark:border-hospital-dark-border bg-gradient-to-b from-sky-500/5 to-transparent">
              <CardHeader className="pb-2">
                <div className="flex items-center space-x-2 text-slate-800 dark:text-slate-200">
                  <Award className="h-4.5 w-4.5 text-sky-500" />
                  <CardTitle className="text-sm">Ward Sign-Off Objectives</CardTitle>
                </div>
                <CardDescription className="text-[10px]">Triage targets for ward sign-off.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3.5 pt-2">
                <div className="space-y-2 text-xs">
                  <span className="text-[8px] font-bold font-mono text-slate-450 block uppercase tracking-wider">
                    COMPETENCY TARGETS ({activeCase.learningObjectives.length})
                  </span>
                  {activeCase.learningObjectives.map((obj, i) => (
                    <div key={i} className="flex items-start space-x-2 text-slate-550 dark:text-slate-400 leading-normal">
                      <span className="text-sky-500 font-bold shrink-0 mt-0.5">•</span>
                      <span className="text-[11px]">{obj}</span>
                    </div>
                  ))}
                </div>

                <div className="border-t border-slate-100 dark:border-slate-800 pt-3">
                  <span className="text-[8px] font-bold font-mono text-slate-450 block uppercase tracking-wider mb-1.5">
                    ROUND GUIDELINES
                  </span>
                  <p className="text-[10px] text-slate-500 dark:text-slate-450 leading-relaxed">
                    Examine the patient's vitals on telemetry. Use guided tabs or free questions to understand the chief complaint, timeline, symptoms, and histories. Explore their chest map before completing the rounds.
                  </p>
                </div>

                {!managementPlan.submittedDiagnosisId && differentialBoard.workingDiagnosisId && (
                  <div className="border-t border-slate-100 dark:border-slate-800 pt-3.5 space-y-2 mb-3">
                    <div className="flex justify-between items-center text-[10px] font-bold font-mono text-slate-450 dark:text-slate-550 uppercase tracking-wider">
                      <span>Diagnostic Confidence:</span>
                      <span className="text-medical-blue-500 font-mono font-bold">{submitConfidence}%</span>
                    </div>
                    <input 
                      type="range" 
                      min="0" 
                      max="100" 
                      value={submitConfidence} 
                      onChange={(e) => setSubmitConfidence(parseInt(e.target.value))}
                      className="w-full h-1.5 bg-slate-200 dark:bg-slate-850 rounded-lg appearance-none cursor-pointer accent-medical-blue-500"
                    />
                    <div className="flex justify-between text-[8px] text-slate-450 dark:text-slate-500 font-mono">
                      <span>Unsure</span>
                      <span>Partially Confident</span>
                      <span>Certain</span>
                    </div>
                  </div>
                )}

                <Button 
                  variant="primary" 
                  fullWidth 
                  className="text-xs font-bold py-2"
                  disabled={!differentialBoard.workingDiagnosisId || !!managementPlan.submittedDiagnosisId}
                  onClick={() => {
                    playAlert();
                    if (!managementPlan.submittedDiagnosisId) {
                      submitFinalDiagnosis(differentialBoard.workingDiagnosisId!, submitConfidence);
                      setActiveTab('treatment');
                      alert(`Final Diagnosis Submitted: ${differentialBoard.entries[differentialBoard.workingDiagnosisId!]?.diseaseName || differentialBoard.workingDiagnosisId}\n\nClinical plan, procedures, and medication parameters are now locked for instructor telemetry review.`);
                    }
                  }}
                >
                  {managementPlan.submittedDiagnosisId ? "Report Submitted (Locked)" : "Submit Diagnostic Report"}
                </Button>
              </CardContent>
            </Card>
          </div>

        </div>
      ) : (
        <div className="p-8 text-center text-slate-400 italic">
          Failed to load patient records from clinical database registry.
        </div>
      )}
    </PageContainer>
  );
}
