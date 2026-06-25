/**
 * Phase 8 — Disease Effect Definitions
 * Medication, procedure, and referral effects stored as pure data.
 * Each entry specifies how much the intervention slows disease progression
 * and any immediate vital sign improvements.
 *
 * Architecture note: these are *additive* — the outcome engine combines all
 * active interventions for the final score. No giant switch statements.
 */

import { DiseaseEffectDefinition } from '../types/simulation';

export const DISEASE_EFFECTS: DiseaseEffectDefinition[] = [
  // ─── Myocardial Infarction ─────────────────────────────────────────────────
  {
    diseaseId: 'mi',
    medications: [
      {
        medicationId: 'aspirin',
        label: 'Aspirin (Antiplatelet)',
        progressionSlowdown: 0.35,
        vitalsImprovement: { hr: -4 },
        clinicalNote: 'Aspirin irreversibly inhibits COX-1, blocking thromboxane A2 and reducing platelet aggregation at the culprit lesion.',
      },
      {
        medicationId: 'heparin',
        label: 'Heparin (Anticoagulant)',
        progressionSlowdown: 0.30,
        vitalsImprovement: { hr: -3 },
        clinicalNote: 'Heparin prevents thrombus propagation, reducing coronary occlusion burden.',
      },
      {
        medicationId: 'clopidogrel',
        label: 'Clopidogrel (P2Y12 inhibitor)',
        progressionSlowdown: 0.25,
        clinicalNote: 'Dual antiplatelet therapy with aspirin reduces MACE in STEMI.',
      },
      {
        medicationId: 'nitroglycerin',
        label: 'Nitroglycerin (Vasodilator)',
        progressionSlowdown: 0.10,
        vitalsImprovement: { hr: -5 },
        clinicalNote: 'Reduces preload and myocardial oxygen demand. Contraindicated in RV infarction.',
      },
      {
        medicationId: 'atorvastatin',
        label: 'Atorvastatin (Statin)',
        progressionSlowdown: 0.08,
        clinicalNote: 'Early high-dose statin stabilises the plaque and reduces inflammatory burden.',
      },
    ],
    procedures: [
      {
        procedureId: 'ecg-monitoring',
        label: 'Continuous ECG Monitoring',
        progressionSlowdown: 0.15,
        clinicalNote: 'Continuous monitoring enables early detection of arrhythmias and ST changes.',
      },
      {
        procedureId: 'oxygen-therapy',
        label: 'Supplemental Oxygen',
        progressionSlowdown: 0.10,
        vitalsImprovement: { spo2: 2 },
        clinicalNote: 'Oxygen only if SpO₂ <94%; hyperoxia worsens MI outcomes.',
      },
      {
        procedureId: 'iv-access',
        label: 'IV Access',
        progressionSlowdown: 0.05,
        clinicalNote: 'Establishes route for emergency drug delivery.',
      },
      {
        procedureId: 'defibrillation',
        label: 'Defibrillation',
        progressionSlowdown: 0.0, // emergency resolver — handled separately
        clinicalNote: 'Unsynchronised shock terminates VF/pVT. Every minute without defibrillation reduces survival by ~10%.',
      },
    ],
    referral: {
      specialty: 'cardiology',
      progressionSlowdown: 0.40,
      earlyWindowMinutes: 15,
      earlyBonus: 0.20,
      latePenalty: 0.10,
    },
    monitoringBenefit: 0.15,
  },

  // ─── Pneumonia ─────────────────────────────────────────────────────────────
  {
    diseaseId: 'pneumonia',
    medications: [
      {
        medicationId: 'ceftriaxone',
        label: 'Ceftriaxone (3rd-gen Cephalosporin)',
        progressionSlowdown: 0.40,
        vitalsImprovement: { temp: -0.5, rr: -2 },
        clinicalNote: 'Covers typical and some atypical CAP pathogens. First-line IV antibiotic.',
      },
      {
        medicationId: 'azithromycin',
        label: 'Azithromycin (Macrolide)',
        progressionSlowdown: 0.25,
        vitalsImprovement: { temp: -0.3 },
        clinicalNote: 'Provides atypical coverage (Mycoplasma, Legionella). Combined with ceftriaxone = BTS guideline recommended.',
      },
      {
        medicationId: 'vancomycin',
        label: 'Vancomycin (MRSA cover)',
        progressionSlowdown: 0.20,
        clinicalNote: 'Add if MRSA pneumonia is suspected or in ICU patients.',
      },
    ],
    procedures: [
      {
        procedureId: 'oxygen-therapy',
        label: 'Supplemental Oxygen',
        progressionSlowdown: 0.35,
        vitalsImprovement: { spo2: 4, rr: -3 },
        clinicalNote: 'Maintain SpO₂ >94% (88–92% in COPD). Critical to prevent respiratory failure.',
      },
      {
        procedureId: 'intubation',
        label: 'Endotracheal Intubation',
        progressionSlowdown: 0.0, // emergency resolver
        clinicalNote: 'Secures airway in respiratory failure. Last resort after NIV failure.',
      },
      {
        procedureId: 'iv-access',
        label: 'IV Access',
        progressionSlowdown: 0.05,
        clinicalNote: 'Required for IV antibiotics and fluid therapy.',
      },
    ],
    referral: undefined,
    monitoringBenefit: 0.20,
  },

  // ─── Asthma Exacerbation ──────────────────────────────────────────────────
  {
    diseaseId: 'asthma',
    medications: [
      {
        medicationId: 'albuterol',
        label: 'Albuterol (SABA Bronchodilator)',
        progressionSlowdown: 0.45,
        vitalsImprovement: { rr: -5, spo2: 3, hr: 5 }, // tachycardia side-effect modelled
        clinicalNote: 'Salbutamol is the first-line bronchodilator. Reverses bronchospasm rapidly via β₂ agonism.',
      },
      {
        medicationId: 'ipratropium',
        label: 'Ipratropium (SAMA Bronchodilator)',
        progressionSlowdown: 0.25,
        vitalsImprovement: { rr: -2, spo2: 2 },
        clinicalNote: 'Combined with salbutamol in severe/life-threatening asthma for additive bronchodilation.',
      },
      {
        medicationId: 'prednisolone',
        label: 'Prednisolone (Systemic Corticosteroid)',
        progressionSlowdown: 0.35,
        vitalsImprovement: { rr: -3, spo2: 2 },
        clinicalNote: 'Reduces airway inflammation. Must be given early — onset is 4–6 hours.',
      },
    ],
    procedures: [
      {
        procedureId: 'nebulization',
        label: 'Bronchodilator Nebulisation',
        progressionSlowdown: 0.40,
        vitalsImprovement: { rr: -4, spo2: 3 },
        clinicalNote: 'Delivers high-dose bronchodilators directly to the airways. Back-to-back nebulisers in severe exacerbation.',
      },
      {
        procedureId: 'oxygen-therapy',
        label: 'Supplemental Oxygen',
        progressionSlowdown: 0.20,
        vitalsImprovement: { spo2: 4 },
        clinicalNote: 'Maintain SpO₂ >94%. High-flow O₂ in life-threatening asthma.',
      },
      {
        procedureId: 'intubation',
        label: 'Endotracheal Intubation',
        progressionSlowdown: 0.0, // emergency resolver
        clinicalNote: 'Only for impending respiratory arrest. High risk in asthma — requires experienced operator.',
      },
    ],
    referral: undefined,
    monitoringBenefit: 0.15,
  },

  // ─── Appendicitis ─────────────────────────────────────────────────────────
  {
    diseaseId: 'appendicitis',
    medications: [
      {
        medicationId: 'ceftriaxone',
        label: 'Ceftriaxone (Gram-negative cover)',
        progressionSlowdown: 0.25,
        vitalsImprovement: { temp: -0.4, hr: -5 },
        clinicalNote: 'Prophylactic/therapeutic cover for gram-negative organisms before surgery.',
      },
      {
        medicationId: 'metronidazole',
        label: 'Metronidazole (Anaerobic cover)',
        progressionSlowdown: 0.25,
        vitalsImprovement: { temp: -0.3 },
        clinicalNote: 'Covers anaerobic organisms critical in perforated appendicitis / peritonitis.',
      },
    ],
    procedures: [
      {
        procedureId: 'fluid-resuscitation',
        label: 'IV Fluid Resuscitation',
        progressionSlowdown: 0.30,
        vitalsImprovement: { hr: -10 },
        clinicalNote: 'Corrects dehydration and maintains perfusion pressure. Emergency resolver for septic shock.',
      },
      {
        procedureId: 'iv-access',
        label: 'IV Access',
        progressionSlowdown: 0.05,
        clinicalNote: 'Required for IV antibiotics and fluid therapy.',
      },
    ],
    referral: {
      specialty: 'general-surgery',
      progressionSlowdown: 0.50,
      earlyWindowMinutes: 20,
      earlyBonus: 0.25,
      latePenalty: 0.15,
    },
    monitoringBenefit: 0.10,
  },

  // ─── Stroke ───────────────────────────────────────────────────────────────
  {
    diseaseId: 'stroke',
    medications: [
      {
        medicationId: 'aspirin',
        label: 'Aspirin (Antiplatelet — post rTPA)',
        progressionSlowdown: 0.25,
        clinicalNote: 'Only after haemorrhage exclusion by CT. Do NOT give if rTPA administered (wait 24h).',
      },
    ],
    procedures: [
      {
        procedureId: 'gcs-monitoring',
        label: 'Neurological GCS Monitoring',
        progressionSlowdown: 0.30,
        clinicalNote: 'Serial GCS assessments detect herniation early, allowing timely escalation.',
      },
      {
        procedureId: 'oxygen-therapy',
        label: 'Supplemental Oxygen',
        progressionSlowdown: 0.10,
        vitalsImprovement: { spo2: 2 },
        clinicalNote: 'Maintain SpO₂ >94%. Hypoxia worsens ischaemic penumbra.',
      },
      {
        procedureId: 'iv-access',
        label: 'IV Access',
        progressionSlowdown: 0.05,
        clinicalNote: 'Required for rTPA or other IV medications.',
      },
    ],
    referral: undefined,
    monitoringBenefit: 0.25,
  },
];

/**
 * Lookup a disease effect definition by diseaseId.
 * Returns null if the disease has no registered effect definition.
 */
export function getDiseaseEffects(diseaseId: string): DiseaseEffectDefinition | null {
  return DISEASE_EFFECTS.find(d => d.diseaseId === diseaseId) ?? null;
}

/**
 * Compute the combined progression slowdown factor (0–1) given the active
 * medications, procedures, and referral for a case.
 *
 * A factor of 0 means no interventions = full disease speed.
 * A factor of 1 means the disease is completely halted.
 * Values are capped at 0.95 to prevent complete halt (medicine is never perfect).
 */
export function computeInterventionScore(params: {
  diseaseId: string;
  activeMedicationIds: string[];
  activeProcedureIds: string[];
  referralSpecialty: string | null;
  simTimeElapsedSeconds: number;
}): number {
  const effects = getDiseaseEffects(params.diseaseId);
  if (!effects) return 0;

  let score = 0;

  // Medications
  for (const med of effects.medications) {
    if (params.activeMedicationIds.includes(med.medicationId)) {
      score += med.progressionSlowdown;
    }
  }

  // Procedures
  for (const proc of effects.procedures) {
    if (params.activeProcedureIds.includes(proc.procedureId)) {
      score += proc.progressionSlowdown;
    }
  }

  // Referral
  if (effects.referral && params.referralSpecialty === effects.referral.specialty) {
    let referralScore = effects.referral.progressionSlowdown;
    const elapsedMinutes = params.simTimeElapsedSeconds / 60;
    if (elapsedMinutes <= effects.referral.earlyWindowMinutes) {
      referralScore += effects.referral.earlyBonus;
    } else {
      referralScore -= effects.referral.latePenalty;
    }
    score += Math.max(0, referralScore);
  }

  return Math.min(0.95, score);
}
