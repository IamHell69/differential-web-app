/**
 * Phase 8 — Developer Utilities
 * Tools for validating disease definitions, simulating outcomes headlessly,
 * and generating progression summaries. Future content creators use these
 * to verify new disease entries before shipping them.
 */

import { DiseaseProgressionRule } from '../types/clinical';
import { DiseaseEffectDefinition, CaseSeverity, OutcomeFactors } from '../types/simulation';
import { PROGRESSION_RULES } from './progression';
import { DISEASE_EFFECTS, computeInterventionScore } from './diseaseEffects';
import { patientStateMachine } from '../services/patientStateMachine';
import { outcomeEngine } from '../services/outcomeEngine';
import { formatElapsedTime } from '../services/timeEngine';

// ─── Validation ───────────────────────────────────────────────────────────────

export interface ValidationResult {
  valid: boolean;
  errors: string[];
  warnings: string[];
}

/**
 * Validate a DiseaseProgressionRule for completeness and consistency.
 */
export function validateProgressionRule(rule: DiseaseProgressionRule): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  // Must have at least 2 stages
  if (rule.stages.length < 2) {
    errors.push(`Disease "${rule.diseaseId}": must have at least 2 progression stages.`);
  }

  // First stage trigger must be 0
  if (rule.stages[0]?.triggerMinutes !== 0) {
    errors.push(`Disease "${rule.diseaseId}": first stage must have triggerMinutes = 0.`);
  }

  // Stages must be in ascending order
  for (let i = 1; i < rule.stages.length; i++) {
    if (rule.stages[i].triggerMinutes <= rule.stages[i - 1].triggerMinutes) {
      errors.push(
        `Disease "${rule.diseaseId}": stages must have strictly ascending triggerMinutes. ` +
        `Stage ${i} (${rule.stages[i].triggerMinutes}) is not > stage ${i - 1} (${rule.stages[i - 1].triggerMinutes}).`
      );
    }
  }

  // All state keys must be valid PatientState values
  for (const stage of rule.stages) {
    if (!patientStateMachine.isValidState(stage.state)) {
      errors.push(
        `Disease "${rule.diseaseId}": stage state "${stage.state}" is not a valid PatientState.`
      );
    }
  }

  // Emergency resolvers must reference valid procedure IDs (basic check)
  for (const [state, procedureId] of Object.entries(rule.emergencyResolvers)) {
    if (!patientStateMachine.isValidState(state)) {
      warnings.push(
        `Disease "${rule.diseaseId}": emergencyResolver key "${state}" is not a known PatientState.`
      );
    }
    if (!procedureId) {
      errors.push(
        `Disease "${rule.diseaseId}": emergencyResolver for "${state}" has an empty procedureId.`
      );
    }
  }

  // Must have a 'deceased' stage if any arrest states exist
  const hasArrestState = rule.stages.some(s =>
    ['cardiac-arrest', 'respiratory-arrest', 'septic-shock'].includes(s.state)
  );
  const hasDeceasedStage = rule.stages.some(s => s.state === 'deceased');
  if (hasArrestState && !hasDeceasedStage) {
    warnings.push(
      `Disease "${rule.diseaseId}": has arrest states but no 'deceased' stage. ` +
      'The arrest timeout fallback will still trigger death.'
    );
  }

  return { valid: errors.length === 0, errors, warnings };
}

/**
 * Validate all registered PROGRESSION_RULES.
 */
export function validateAllProgressionRules(): Map<string, ValidationResult> {
  const results = new Map<string, ValidationResult>();
  for (const rule of PROGRESSION_RULES) {
    results.set(rule.diseaseId, validateProgressionRule(rule));
  }
  return results;
}

// ─── Headless Simulation ─────────────────────────────────────────────────────

export interface HeadlessSimulationParams {
  diseaseId: string;
  caseSeverity: CaseSeverity;
  activeMedicationIds: string[];
  activeProcedureIds: string[];
  referralSpecialty: string | null;
  /** Time (sim-seconds) at which medications/procedures are started */
  interventionStartSeconds: number;
  /** Total simulation duration in seconds */
  totalDurationSeconds: number;
  monitoringActive: boolean;
}

export interface HeadlessSimulationResult {
  finalState: string;
  interventionScore: number;
  predictedOutcome: ReturnType<typeof outcomeEngine.calculateOutcome>;
  stateAtMinutes: { minute: number; state: string }[];
}

/**
 * Simulate a case headlessly (no React state) to predict the outcome.
 * Useful for testing new disease definitions and content validation.
 */
export function simulateCase(params: HeadlessSimulationParams): HeadlessSimulationResult {
  const rule = PROGRESSION_RULES.find(r => r.diseaseId === params.diseaseId);
  if (!rule) {
    throw new Error(`No progression rule found for diseaseId: "${params.diseaseId}"`);
  }

  const sortedStages = [...rule.stages].sort((a, b) => a.triggerMinutes - b.triggerMinutes);
  const stateAtMinutes: { minute: number; state: string }[] = [];

  const interventionScore = params.activeMedicationIds.length > 0 || params.activeProcedureIds.length > 0
    ? computeInterventionScore({
        diseaseId: params.diseaseId,
        activeMedicationIds: params.activeMedicationIds,
        activeProcedureIds: params.activeProcedureIds,
        referralSpecialty: params.referralSpecialty,
        simTimeElapsedSeconds: params.interventionStartSeconds,
      })
    : 0;

  const monitoringSpeedMultiplier = params.monitoringActive ? 0.7 : 1.0;

  let effectiveSeconds = 0;
  let finalState = rule.initialState;

  for (let sec = 0; sec <= params.totalDurationSeconds; sec += 60) {
    const isPreIntervention = sec < params.interventionStartSeconds;
    const effectiveScore = isPreIntervention ? 0 : interventionScore;
    const speedMultiplier = isPreIntervention ? 1.0 : (monitoringSpeedMultiplier * (1 - effectiveScore));
    effectiveSeconds += 60 * speedMultiplier;

    const effectiveMinutes = effectiveSeconds / 60;
    let matchedStage = sortedStages[0];
    for (const stage of sortedStages) {
      if (effectiveMinutes >= stage.triggerMinutes) matchedStage = stage;
    }
    finalState = matchedStage.state;

    if (sec % 300 === 0) { // Record state every 5 minutes
      stateAtMinutes.push({ minute: sec / 60, state: finalState });
    }

    if (finalState === 'deceased') break;
  }

  const factors: OutcomeFactors = {
    diagnosisCorrect: true,
    interventionScore,
    timeToDiagnosisSeconds: params.interventionStartSeconds,
    timeToTreatmentSeconds: params.interventionStartSeconds,
    timeToReferralSeconds: params.referralSpecialty ? params.interventionStartSeconds : null,
    emergenciesEncountered: 0,
    emergenciesResolved: 0,
    caseSeverity: params.caseSeverity,
    wasDeceased: finalState === 'deceased',
    monitoringWasActive: params.monitoringActive,
    complications: [],
    diseaseId: params.diseaseId,
    medicationIds: params.activeMedicationIds,
    procedureIds: params.activeProcedureIds,
    referralSpecialty: params.referralSpecialty,
    performedExamsList: [],
    orderedInvestigationsList: [],
  };

  return {
    finalState,
    interventionScore,
    predictedOutcome: outcomeEngine.calculateOutcome(factors),
    stateAtMinutes,
  };
}

// ─── Progression Summary ──────────────────────────────────────────────────────

/**
 * Generate a human-readable summary of a disease's progression pathway.
 * Useful for reviewing disease content without running the full simulation.
 */
export function getDiseaseProgressionSummary(diseaseId: string): string {
  const rule = PROGRESSION_RULES.find(r => r.diseaseId === diseaseId);
  if (!rule) return `No progression rule found for "${diseaseId}".`;

  const effectDef = DISEASE_EFFECTS.find(d => d.diseaseId === diseaseId);

  const lines: string[] = [
    `═══ Disease: ${diseaseId.toUpperCase()} ═══`,
    `Initial State: ${rule.initialState}`,
    '',
    '── Progression Stages (untreated) ──',
  ];

  for (const stage of rule.stages) {
    lines.push(`  ${formatElapsedTime(stage.triggerMinutes * 60)} → [${stage.state.toUpperCase()}]: ${stage.description}`);
  }

  lines.push('', '── Critical Interventions ──');
  if (rule.criticalInterventions.medications.length > 0) {
    lines.push(`  Medications: ${rule.criticalInterventions.medications.join(', ')}`);
  }
  if (rule.criticalInterventions.procedures.length > 0) {
    lines.push(`  Procedures: ${rule.criticalInterventions.procedures.join(', ')}`);
  }
  if (rule.criticalInterventions.referralSpecialty) {
    lines.push(`  Referral: ${rule.criticalInterventions.referralSpecialty}`);
  }

  if (Object.keys(rule.emergencyResolvers).length > 0) {
    lines.push('', '── Emergency Resolvers ──');
    for (const [state, proc] of Object.entries(rule.emergencyResolvers)) {
      lines.push(`  ${state} → resolved by: ${proc}`);
    }
  }

  if (effectDef) {
    lines.push('', '── Effect Definitions ──');
    for (const med of effectDef.medications) {
      lines.push(`  [MED] ${med.medicationId}: ${Math.round(med.progressionSlowdown * 100)}% progression slowdown`);
    }
    for (const proc of effectDef.procedures) {
      lines.push(`  [PROC] ${proc.procedureId}: ${Math.round(proc.progressionSlowdown * 100)}% progression slowdown`);
    }
    if (effectDef.referral) {
      lines.push(
        `  [REF] ${effectDef.referral.specialty}: ${Math.round(effectDef.referral.progressionSlowdown * 100)}% slowdown ` +
        `(early: +${Math.round(effectDef.referral.earlyBonus * 100)}%, late: -${Math.round(effectDef.referral.latePenalty * 100)}%)`
      );
    }
    lines.push(`  [MON] Monitoring benefit: ${Math.round(effectDef.monitoringBenefit * 100)}%`);
  }

  return lines.join('\n');
}
