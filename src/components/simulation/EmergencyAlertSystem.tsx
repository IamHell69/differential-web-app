'use client';

import React, { useState, useEffect } from 'react';
import { AlertTriangle, Radio, Zap, Wind, Droplets, Syringe, ShieldAlert, X, Clock } from 'lucide-react';
import { EmergencyEvent } from '@/types/simulation';
import { patientStateMachine } from '@/services/patientStateMachine';
import { PatientState } from '@/types/clinical';
import { formatCountdown } from '@/services/timeEngine';

// ─── Props ────────────────────────────────────────────────────────────────────

interface EmergencyAlertSystemProps {
  activeEmergencies: EmergencyEvent[];
  patientState: string;
  simTimeElapsed: number;
  onPerformProcedure: (procedureId: string) => void;
  onDismiss?: (emergencyId: string) => void;
}

// ─── Emergency Action Registry ────────────────────────────────────────────────

interface EmergencyAction {
  procedureId: string;
  label: string;
  icon: React.ReactNode;
  variant: 'primary' | 'danger' | 'warning';
  description: string;
}

function getEmergencyActions(stateKey: string): EmergencyAction[] {
  switch (stateKey) {
    case 'cardiac-arrest':
      return [
        { procedureId: 'defibrillation', label: 'Defibrillate', icon: <Zap className="h-4 w-4" />, variant: 'danger', description: 'Unsynchronised 200J shock — VF/pVT' },
        { procedureId: 'cpr', label: 'CPR', icon: <Radio className="h-4 w-4" />, variant: 'warning', description: 'Cardiopulmonary resuscitation' },
      ];
    case 'respiratory-arrest':
      return [
        { procedureId: 'intubation', label: 'Intubate', icon: <Wind className="h-4 w-4" />, variant: 'danger', description: 'Endotracheal intubation + ventilation' },
        { procedureId: 'bag-valve-mask', label: 'BVM Ventilation', icon: <Wind className="h-4 w-4" />, variant: 'warning', description: 'Bag-valve-mask rescue ventilation' },
      ];
    case 'septic-shock':
      return [
        { procedureId: 'fluid-resuscitation', label: 'Fluid Bolus', icon: <Droplets className="h-4 w-4" />, variant: 'danger', description: '30 mL/kg IV 0.9% NaCl stat' },
        { procedureId: 'vasopressors', label: 'Vasopressors', icon: <Syringe className="h-4 w-4" />, variant: 'warning', description: 'Norepinephrine for refractory hypotension' },
      ];
    default:
      return [];
  }
}

// ─── Individual Emergency Card ────────────────────────────────────────────────

const EmergencyCard: React.FC<{
  emergency: EmergencyEvent;
  simTimeElapsed: number;
  onPerformProcedure: (procedureId: string) => void;
}> = ({ emergency, simTimeElapsed, onPerformProcedure }) => {
  const [expanded, setExpanded] = useState(false);
  const elapsed = simTimeElapsed - emergency.triggeredAtSimSeconds;
  const actions = getEmergencyActions(emergency.stateKey);
  const meta    = patientStateMachine.getMetadata(emergency.stateKey as PatientState);

  return (
    <div className="border border-red-500 rounded-xl overflow-hidden shadow-2xl shadow-red-900/30 animate-pulse-red-bg">
      {/* Header row */}
      <div className="flex items-center justify-between px-4 py-3 bg-red-950/80">
        <div className="flex items-center space-x-3">
          <div className="relative flex items-center justify-center w-9 h-9 rounded-full bg-red-600/30 border border-red-500">
            <ShieldAlert className="h-5 w-5 text-red-400 animate-pulse" />
            <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-red-500 animate-ping" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white tracking-wide uppercase">
              ⚠ {meta.displayName}
            </h3>
            <p className="text-[10px] text-red-300 font-mono">
              Response time: {formatCountdown(Math.max(0, elapsed))}
            </p>
          </div>
        </div>
        <button
          onClick={() => setExpanded(e => !e)}
          className="text-xs text-red-400 hover:text-white transition-colors px-2 py-1 rounded border border-red-700 hover:border-red-400"
        >
          {expanded ? 'Hide' : 'Details'}
        </button>
      </div>

      {/* Clinical cause */}
      <div className="px-4 py-2 bg-red-950/40">
        <p className="text-xs text-red-200 leading-relaxed">{emergency.cause}</p>
      </div>

      {/* Educational note (expandable) */}
      {expanded && (
        <div className="px-4 py-2 bg-slate-900/80 border-t border-red-900">
          <p className="text-[11px] text-slate-300 leading-relaxed">
            <span className="text-amber-400 font-semibold">Clinical Note: </span>
            {emergency.educationalNote}
          </p>
        </div>
      )}

      {/* Action buttons */}
      {actions.length > 0 && (
        <div className="px-4 py-3 bg-red-950/60 border-t border-red-900 flex flex-wrap gap-2">
          {actions.map(action => (
            <button
              key={action.procedureId}
              onClick={() => onPerformProcedure(action.procedureId)}
              title={action.description}
              className={`
                flex items-center space-x-2 px-3 py-1.5 rounded-lg text-xs font-bold
                transition-all duration-150 active:scale-95 focus:outline-none
                focus:ring-2 focus:ring-offset-1 focus:ring-offset-red-950
                ${action.variant === 'danger'
                  ? 'bg-red-600 hover:bg-red-500 text-white focus:ring-red-400'
                  : 'bg-amber-600 hover:bg-amber-500 text-white focus:ring-amber-400'
                }
              `}
            >
              {action.icon}
              <span>{action.label}</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};

// ─── Emergency Alert System (main component) ──────────────────────────────────

export const EmergencyAlertSystem: React.FC<EmergencyAlertSystemProps> = ({
  activeEmergencies,
  patientState,
  simTimeElapsed,
  onPerformProcedure,
}) => {
  const unresolved = activeEmergencies.filter(e => !e.wasResolved);
  const metadata   = patientStateMachine.getMetadata(patientState as PatientState);

  if (unresolved.length === 0) return null;

  return (
    <div
      role="alert"
      aria-live="assertive"
      aria-label={`Emergency alert: ${unresolved.length} active emergency event(s)`}
      className="mb-6 space-y-3"
    >
      {/* Master banner */}
      <div className="flex items-center justify-between px-4 py-2 rounded-lg bg-red-900/30 border border-red-600">
        <div className="flex items-center space-x-2">
          <AlertTriangle className="h-4 w-4 text-red-400 shrink-0 animate-pulse" />
          <span className="text-xs font-bold text-red-300 uppercase tracking-wider">
            {unresolved.length} Active Emergency — Immediate action required
          </span>
        </div>
        <div className="flex items-center space-x-1 text-[10px] font-mono text-red-400">
          <Clock className="h-3 w-3" />
          <span>LIVE</span>
        </div>
      </div>

      {/* Individual emergency cards */}
      {unresolved.map(emergency => (
        <EmergencyCard
          key={emergency.id}
          emergency={emergency}
          simTimeElapsed={simTimeElapsed}
          onPerformProcedure={onPerformProcedure}
        />
      ))}
    </div>
  );
};

export default EmergencyAlertSystem;
