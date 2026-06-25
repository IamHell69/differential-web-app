/**
 * Phase 8 — Emergency Event Service
 * Manages the full lifecycle of clinical emergencies:
 * creation, resolution, education content, and timeout logic.
 */

import { EmergencyEvent, EmergencyType } from '../types/simulation';
import { PROGRESSION_RULES } from '../lib/progression';

// ─── Emergency Education Content ─────────────────────────────────────────────

interface EmergencyEducationContent {
  cause: string;
  educationalNote: string;
  /** Seconds before death if unresolved (arrest timeout) */
  deathTimeoutSeconds: number;
}

const EMERGENCY_EDUCATION: Record<string, EmergencyEducationContent> = {
  'cardiac-arrest': {
    cause: 'Myocardial ischaemia has progressed to fatal arrhythmia (VF/pVT). No cardiac output is present.',
    educationalNote:
      'Survival from VF/pVT decreases by ~10% per minute without defibrillation. ' +
      'Early CPR and rapid defibrillation are the only interventions proven to improve survival.',
    deathTimeoutSeconds: 120, // 2 minutes
  },
  'respiratory-arrest': {
    cause: 'Ventilatory drive has been exhausted. The patient has stopped breathing.',
    educationalNote:
      'Respiratory arrest leads to hypoxic cardiac arrest within 3–5 minutes. ' +
      'Immediate airway management (BVM ventilation or intubation) is essential.',
    deathTimeoutSeconds: 180, // 3 minutes
  },
  'septic-shock': {
    cause: 'Systemic infection has caused massive vasodilation and circulatory collapse.',
    educationalNote:
      'Surviving Sepsis Campaign guidelines mandate antibiotics within 1 hour and 30 mL/kg ' +
      'crystalloid bolus within 3 hours. Every hour of delay increases mortality by ~7%.',
    deathTimeoutSeconds: 480, // 8 minutes (slower progression than arrest)
  },
  'seizure': {
    cause: 'Uncontrolled neurological discharge due to metabolic derangement or structural lesion.',
    educationalNote:
      'Status epilepticus (>5 min) causes progressive neuronal injury. ' +
      'IV benzodiazepines are first-line; failure requires phenytoin or levetiracetam.',
    deathTimeoutSeconds: 600,
  },
  'sudden-hypotension': {
    cause: 'Acute circulatory failure — blood pressure has dropped critically.',
    educationalNote:
      'Identify and treat the underlying cause: haemorrhage, tension pneumothorax, ' +
      'anaphylaxis, or cardiac failure. IV fluids and vasopressors as indicated.',
    deathTimeoutSeconds: 600,
  },
  'rapid-desaturation': {
    cause: 'SpO₂ has fallen critically — severe hypoxaemia is imminent.',
    educationalNote:
      'Hypoxaemia causes rapid neurological injury. Apply supplemental oxygen immediately ' +
      'and identify the cause: airway obstruction, bronchospasm, or pneumothorax.',
    deathTimeoutSeconds: 300,
  },
};

function getEducationContent(type: string): EmergencyEducationContent {
  return EMERGENCY_EDUCATION[type] ?? {
    cause: 'An acute clinical emergency has developed.',
    educationalNote: 'Act immediately to identify and treat the underlying cause.',
    deathTimeoutSeconds: 300,
  };
}

// ─── Emergency Service ────────────────────────────────────────────────────────

let emergencyIdCounter = 0;

export const emergencyEventService = {
  /**
   * Create a new emergency event object.
   * Called when the patient transitions to an emergency state.
   */
  createEmergency(
    stateKey: string,
    triggeredAtSimSeconds: number
  ): EmergencyEvent {
    const type = stateKey as EmergencyType;
    const education = getEducationContent(stateKey);

    // Look up required resolver from progression rules
    let requiredResolver: string | null = null;
    for (const rule of PROGRESSION_RULES) {
      if (rule.emergencyResolvers[stateKey]) {
        requiredResolver = rule.emergencyResolvers[stateKey];
        break;
      }
    }

    emergencyIdCounter += 1;
    return {
      id: `emg-${emergencyIdCounter}-${Date.now()}`,
      type,
      stateKey,
      triggeredAtSimSeconds,
      resolvedAtSimSeconds: null,
      resolvedByProcedure: null,
      wasResolved: false,
      responseTimeSeconds: null,
      cause: education.cause,
      educationalNote: education.educationalNote,
      requiredResolver,
    };
  },

  /**
   * Mark an emergency as resolved.
   */
  resolveEmergency(
    emergency: EmergencyEvent,
    procedureId: string,
    resolvedAtSimSeconds: number
  ): EmergencyEvent {
    return {
      ...emergency,
      resolvedAtSimSeconds,
      resolvedByProcedure: procedureId,
      wasResolved: true,
      responseTimeSeconds: resolvedAtSimSeconds - emergency.triggeredAtSimSeconds,
    };
  },

  /**
   * Get the death timeout (seconds) for an emergency type.
   * If the emergency is not resolved within this time, the patient dies.
   */
  getDeathTimeout(stateKey: string): number {
    return getEducationContent(stateKey).deathTimeoutSeconds;
  },

  /**
   * Get the required resolver procedure ID for a given disease + state.
   * Returns null if the state does not have a defined resolver.
   */
  getRequiredResolver(diseaseId: string, stateKey: string): string | null {
    const rule = PROGRESSION_RULES.find(r => r.diseaseId === diseaseId);
    if (!rule) return null;
    return rule.emergencyResolvers[stateKey] ?? null;
  },

  /**
   * Check whether a given procedure resolves the emergency for this disease.
   */
  isValidResolver(diseaseId: string, stateKey: string, procedureId: string): boolean {
    const required = this.getRequiredResolver(diseaseId, stateKey);
    return required !== null && required === procedureId;
  },

  /**
   * Get educational content for any emergency type. Safe for unknown types.
   */
  getEducationalNote(stateKey: string): string {
    return getEducationContent(stateKey).educationalNote;
  },
};
