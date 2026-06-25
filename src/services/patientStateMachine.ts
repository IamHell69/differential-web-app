/**
 * Phase 8 — Patient State Machine
 * Formal state machine defining legal transitions, metadata, and validation.
 * Designed to be the single source of truth for patient state semantics.
 */

import { PatientState } from '../types/clinical';

// ─── State Metadata ──────────────────────────────────────────────────────────

export interface PatientStateMetadata {
  displayName: string;
  /** Tailwind text colour class */
  textColor: string;
  /** Tailwind background colour class */
  bgColor: string;
  /** Tailwind border colour class */
  borderColor: string;
  /** 'stable' | 'warning' | 'danger' | 'critical' | 'terminal' */
  severity: 'stable' | 'warning' | 'danger' | 'critical' | 'terminal';
  ariaLabel: string;
  isTerminal: boolean;
  isEmergency: boolean;
  /** Friendly short description for the status bar */
  statusLine: string;
}

const STATE_METADATA: Readonly<Record<PatientState, PatientStateMetadata>> = {
  stable: {
    displayName: 'Stable',
    textColor: 'text-emerald-400',
    bgColor: 'bg-emerald-950/60',
    borderColor: 'border-emerald-700',
    severity: 'stable',
    ariaLabel: 'Patient is stable',
    isTerminal: false,
    isEmergency: false,
    statusLine: 'Patient is haemodynamically stable and compensated.',
  },
  worsening: {
    displayName: 'Worsening',
    textColor: 'text-amber-400',
    bgColor: 'bg-amber-950/60',
    borderColor: 'border-amber-600',
    severity: 'warning',
    ariaLabel: 'Patient condition is worsening — act promptly',
    isTerminal: false,
    isEmergency: false,
    statusLine: 'Condition deteriorating. Review management and consider escalation.',
  },
  unstable: {
    displayName: 'Unstable',
    textColor: 'text-orange-400',
    bgColor: 'bg-orange-950/60',
    borderColor: 'border-orange-600',
    severity: 'danger',
    ariaLabel: 'Patient is unstable — immediate action required',
    isTerminal: false,
    isEmergency: false,
    statusLine: 'Haemodynamically unstable. Escalate treatment immediately.',
  },
  critical: {
    displayName: 'Critical',
    textColor: 'text-red-400',
    bgColor: 'bg-red-950/60',
    borderColor: 'border-red-600',
    severity: 'critical',
    ariaLabel: 'Patient is critically ill',
    isTerminal: false,
    isEmergency: false,
    statusLine: 'Critical condition. Life-threatening without immediate intervention.',
  },
  'cardiac-arrest': {
    displayName: 'Cardiac Arrest',
    textColor: 'text-red-300',
    bgColor: 'bg-red-950',
    borderColor: 'border-red-500',
    severity: 'critical',
    ariaLabel: 'EMERGENCY: Patient in cardiac arrest',
    isTerminal: false,
    isEmergency: true,
    statusLine: 'EMERGENCY — Cardiac arrest. Initiate CPR and defibrillation protocol now.',
  },
  'respiratory-arrest': {
    displayName: 'Respiratory Arrest',
    textColor: 'text-red-300',
    bgColor: 'bg-red-950',
    borderColor: 'border-red-500',
    severity: 'critical',
    ariaLabel: 'EMERGENCY: Patient in respiratory arrest',
    isTerminal: false,
    isEmergency: true,
    statusLine: 'EMERGENCY — Respiratory arrest. Secure airway and initiate ventilation.',
  },
  'septic-shock': {
    displayName: 'Septic Shock',
    textColor: 'text-red-300',
    bgColor: 'bg-red-950',
    borderColor: 'border-red-500',
    severity: 'critical',
    ariaLabel: 'EMERGENCY: Patient in septic shock',
    isTerminal: false,
    isEmergency: true,
    statusLine: 'EMERGENCY — Septic shock. Aggressive fluid resuscitation and antibiotics.',
  },
  deceased: {
    displayName: 'Deceased',
    textColor: 'text-slate-500',
    bgColor: 'bg-slate-900',
    borderColor: 'border-slate-700',
    severity: 'terminal',
    ariaLabel: 'Patient has died',
    isTerminal: true,
    isEmergency: false,
    statusLine: 'Time of death recorded. Debrief available.',
  },
  recovered: {
    displayName: 'Recovered',
    textColor: 'text-emerald-400',
    bgColor: 'bg-emerald-950/60',
    borderColor: 'border-emerald-700',
    severity: 'stable',
    ariaLabel: 'Patient has recovered successfully',
    isTerminal: true,
    isEmergency: false,
    statusLine: 'Patient has stabilised and is on the road to recovery.',
  },
  discharged: {
    displayName: 'Discharged',
    textColor: 'text-sky-400',
    bgColor: 'bg-sky-950/60',
    borderColor: 'border-sky-700',
    severity: 'stable',
    ariaLabel: 'Patient has been discharged',
    isTerminal: true,
    isEmergency: false,
    statusLine: 'Patient has been safely discharged from the ward.',
  },
};

/**
 * Legal state transitions. Defines the directed graph of the state machine.
 * Unlisted states cannot be transitioned to programmatically.
 */
const VALID_TRANSITIONS: Readonly<Partial<Record<PatientState, PatientState[]>>> = {
  stable:              ['worsening', 'recovered', 'discharged'],
  worsening:           ['stable', 'unstable', 'critical', 'cardiac-arrest', 'respiratory-arrest', 'septic-shock'],
  unstable:            ['worsening', 'critical', 'cardiac-arrest', 'respiratory-arrest', 'septic-shock'],
  critical:            ['unstable', 'worsening', 'cardiac-arrest', 'respiratory-arrest', 'septic-shock', 'deceased', 'recovered'],
  'cardiac-arrest':    ['critical', 'deceased'],
  'respiratory-arrest':['critical', 'deceased'],
  'septic-shock':      ['critical', 'deceased'],
  deceased:            [],
  recovered:           ['discharged'],
  discharged:          [],
};

// ─── State Machine API ────────────────────────────────────────────────────────

export const patientStateMachine = {
  /**
   * Get display metadata for a patient state.
   * Never throws — falls back to 'stable' metadata for unknown states.
   */
  getMetadata(state: PatientState): PatientStateMetadata {
    return STATE_METADATA[state] ?? STATE_METADATA.stable;
  },

  /** List all states this state can legally transition to. */
  getValidTransitions(state: PatientState): PatientState[] {
    return (VALID_TRANSITIONS[state] ?? []) as PatientState[];
  },

  /** Returns true if the transition from → to is legal. */
  canTransition(from: PatientState, to: PatientState): boolean {
    return (VALID_TRANSITIONS[from] ?? []).includes(to);
  },

  /** Returns true if the state is an end state (no further transitions). */
  isTerminal(state: PatientState): boolean {
    return STATE_METADATA[state]?.isTerminal ?? false;
  },

  /** Returns true if the state requires an immediate emergency response. */
  isEmergency(state: PatientState): boolean {
    return STATE_METADATA[state]?.isEmergency ?? false;
  },

  /** Validate a state string is a known PatientState. */
  isValidState(s: string): s is PatientState {
    return s in STATE_METADATA;
  },

  /** All defined states (useful for developer utilities). */
  getAllStates(): PatientState[] {
    return Object.keys(STATE_METADATA) as PatientState[];
  },
};
