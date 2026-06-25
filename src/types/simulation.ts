/**
 * Phase 8 — Simulation Types
 * Dedicated type file for the time/deterioration/outcome/emergency systems.
 * Kept separate from clinical.ts to avoid bloat and maintain clear separation.
 */

// ─── Case Severity ──────────────────────────────────────────────────────────

export type CaseSeverity = 'mild' | 'moderate' | 'severe' | 'critical';

// ─── Outcome Categories ──────────────────────────────────────────────────────

export type OutcomeCategory =
  | 'recovered'
  | 'improved'
  | 'stable'
  | 'complicated-recovery'
  | 'critical-survival'
  // ── Near-miss and clinical error categories (Phase 16) ──
  | 'near-miss'                  // Patient came close to a serious adverse event but avoided it
  | 'delayed-recognition'        // Diagnosis eventually correct but significant delays caused harm
  | 'preventable-complication'   // Complication arose from a specific management error
  | 'unnecessary-investigation'  // Patient harmed or delayed by over-investigation
  | 'unsafe-discharge'           // Patient was discharged prematurely causing readmission
  | 'deceased';

// ─── Emergency Types ─────────────────────────────────────────────────────────

export type EmergencyType =
  | 'cardiac-arrest'
  | 'respiratory-arrest'
  | 'septic-shock'
  | 'seizure'
  | 'sudden-hypotension'
  | 'rapid-desaturation';

// ─── Timeline Event Types ────────────────────────────────────────────────────

export type TimelineEventCategory =
  | 'interview'
  | 'examination'
  | 'investigation'
  | 'medication'
  | 'procedure'
  | 'referral'
  | 'monitoring'
  | 'deterioration'
  | 'emergency'
  | 'diagnosis'
  | 'system';

export type TimelineEventSeverity = 'info' | 'warning' | 'critical' | 'success';

export interface SimulationTimelineEvent {
  id: string;
  category: TimelineEventCategory;
  severity: TimelineEventSeverity;
  title: string;
  description: string;
  /** Simulation seconds elapsed when event occurred */
  simTimeSeconds: number;
  /** ISO string of real wall-clock time */
  realTimestamp: string;
  metadata?: Record<string, unknown>;
}

// ─── Emergency Events ────────────────────────────────────────────────────────

export interface EmergencyEvent {
  id: string;
  type: EmergencyType;
  /** State key matching PatientState union */
  stateKey: string;
  triggeredAtSimSeconds: number;
  resolvedAtSimSeconds: number | null;
  resolvedByProcedure: string | null;
  wasResolved: boolean;
  /** Seconds between trigger and resolution */
  responseTimeSeconds: number | null;
  /** Clinical explanation of why this emergency occurred */
  cause: string;
  /** Educational note for the debrief screen */
  educationalNote: string;
  /** The procedure ID required to resolve this emergency */
  requiredResolver: string | null;
}

// ─── Disease Effect Definitions ───────────────────────────────────────────────

/** Effect of a single medication on disease progression */
export interface MedicationEffectEntry {
  medicationId: string;
  label: string;
  /** 0–1: fraction by which effective time progression is slowed */
  progressionSlowdown: number;
  /** Immediate improvements to vitals when the medication is prescribed */
  vitalsImprovement?: {
    hr?: number;
    spo2?: number;
    rr?: number;
    temp?: number;
  };
  clinicalNote?: string;
}

/** Effect of a single procedure on disease progression */
export interface ProcedureEffectEntry {
  procedureId: string;
  label: string;
  /** 0–1: fraction by which effective time progression is slowed */
  progressionSlowdown: number;
  vitalsImprovement?: {
    hr?: number;
    spo2?: number;
    rr?: number;
    temp?: number;
  };
  clinicalNote?: string;
}

/** Effect of the correct surgical referral on outcomes */
export interface ReferralEffectDefinition {
  specialty: string;
  /** 0–1: base progression slowdown from referral */
  progressionSlowdown: number;
  /** Sim-minutes window for an "early" referral */
  earlyWindowMinutes: number;
  /** Additional slowdown if referral is submitted within earlyWindowMinutes */
  earlyBonus: number;
  /** Additional speedup if referral is delayed beyond earlyWindowMinutes */
  latePenalty: number;
}

export interface DiseaseEffectDefinition {
  diseaseId: string;
  medications: MedicationEffectEntry[];
  procedures: ProcedureEffectEntry[];
  referral?: ReferralEffectDefinition;
  /** 0–1: how much active monitoring slows progression */
  monitoringBenefit: number;
}

// ─── Outcome Calculation ─────────────────────────────────────────────────────

export interface OutcomeFactors {
  diagnosisCorrect: boolean;
  interventionScore: number;
  timeToDiagnosisSeconds: number | null;
  timeToTreatmentSeconds: number | null;
  timeToReferralSeconds: number | null;
  emergenciesEncountered: number;
  emergenciesResolved: number;
  caseSeverity: CaseSeverity;
  wasDeceased: boolean;
  monitoringWasActive: boolean;
  complications: string[];
  
  // Phase 9 Additions
  diseaseId?: string;
  medicationIds?: string[];
  procedureIds?: string[];
  referralSpecialty?: string | null;
  performedExamsList?: string[];
  orderedInvestigationsList?: string[];
}

export interface ScoreBreakdown {
  diagnosisScore: number;       // 0 - 100
  treatmentScore: number;       // 0 - 100
  timingScore: number;          // 0 - 100
  overallScore: number;         // 0 - 100
  grade: 'A+' | 'A' | 'B' | 'C' | 'D' | 'F';
}

export interface ConsultantFeedback {
  consultantName: string;
  consultantTitle: string;
  commentary: string;
  correctActions: string[];
  missedClues: string[];
  errors: string[];
  learningPoints: string[];
}

export interface OutcomeResult {
  category: OutcomeCategory;
  title: string;
  subtitle: string;
  /** Step-by-step explanation of how the outcome was reached */
  explanationChain: string[];
  complications: string[];
  /** Coaching notes: what went well and what could be improved */
  performanceNotes: { type: 'positive' | 'constructive'; note: string }[];
  educationalSummary: string;
  
  // Phase 9 Additions
  scores?: ScoreBreakdown;
  consultantReview?: ConsultantFeedback;
}

// ─── Vitals History (for trend indicators) ──────────────────────────────────

export interface VitalsTrend {
  /** Ring buffer of last N readings (most recent last) */
  hr: number[];
  spo2: number[];
  rr: number[];
  temp: number[];
  bpSys: number[];
  bpDia: number[];
}

export const VITALS_TREND_CAPACITY = 5;

export type VitalTrendDirection = 'up' | 'down' | 'stable';

export function getVitalTrend(history: number[]): VitalTrendDirection {
  if (history.length < 2) return 'stable';
  const last = history[history.length - 1];
  const prev = history[history.length - 2];
  const diff = last - prev;
  if (diff > 1) return 'up';
  if (diff < -1) return 'down';
  return 'stable';
}
