/**
 * Phase 9 + Phase 16 — Outcome Engine
 * Deterministic, multi-factor outcome calculation, clinical grading,
 * near-miss / clinical error detection, and advanced evidence-based
 * consultant commentary.
 */

import {
  OutcomeCategory,
  OutcomeFactors,
  OutcomeResult,
  CaseSeverity,
  ScoreBreakdown,
  ConsultantFeedback,
} from '../types/simulation';

// ─── Severity Modifiers ───────────────────────────────────────────────────────

const SEVERITY_SCORE_MODIFIER: Record<CaseSeverity, number> = {
  mild:     0.10, // mild cases are more forgiving
  moderate: 0.00,
  severe:  -0.10, // severe cases require better management
  critical:-0.20,
};

// ─── Outcome Thresholds ──────────────────────────────────────────────────────

interface OutcomeThreshold {
  category: OutcomeCategory;
  title: string;
  subtitle: string;
  minScore: number;
  requiresCorrectDiagnosis: boolean;
}

const OUTCOME_THRESHOLDS: OutcomeThreshold[] = [
  {
    category: 'recovered',
    title: 'Full Recovery',
    subtitle: 'Excellent clinical management achieved the best possible outcome.',
    minScore: 0.80,
    requiresCorrectDiagnosis: true,
  },
  {
    category: 'improved',
    title: 'Significant Improvement',
    subtitle: 'Good management — patient is improving and on a positive trajectory.',
    minScore: 0.60,
    requiresCorrectDiagnosis: true,
  },
  {
    category: 'stable',
    title: 'Condition Stabilised',
    subtitle: 'Adequate management prevented deterioration, though recovery will be prolonged.',
    minScore: 0.40,
    requiresCorrectDiagnosis: true,
  },
  {
    category: 'complicated-recovery',
    title: 'Complicated Recovery',
    subtitle: 'The patient survived but management delays led to significant complications.',
    minScore: 0.20,
    requiresCorrectDiagnosis: true,
  },
  {
    category: 'critical-survival',
    title: 'Critical Survival',
    subtitle: 'Patient survived, but outcomes were significantly compromised by management gaps.',
    minScore: 0.05,
    requiresCorrectDiagnosis: true,
  },
  // ── Near-miss and clinical error categories (Phase 16) ─────────────────────
  {
    category: 'near-miss',
    title: 'Near Miss — Adverse Event Averted',
    subtitle: 'Patient approached a critical threshold but was rescued by a timely intervention. A systems review is required.',
    minScore: 0.38,
    requiresCorrectDiagnosis: false,
  },
  {
    category: 'delayed-recognition',
    title: 'Delayed Recognition',
    subtitle: 'The diagnosis was eventually reached, but significant delay caused measurable harm and prolonged admission.',
    minScore: 0.15,
    requiresCorrectDiagnosis: true,
  },
  {
    category: 'preventable-complication',
    title: 'Preventable Complication',
    subtitle: 'A specific management error — incorrect drug, missed allergy, or contraindicated intervention — produced an avoidable complication.',
    minScore: 0.10,
    requiresCorrectDiagnosis: false,
  },
  {
    category: 'unnecessary-investigation',
    title: 'Over-Investigation',
    subtitle: 'Excessive or clinically unwarranted investigations delayed management and exposed the patient to unnecessary procedural risk.',
    minScore: 0.25,
    requiresCorrectDiagnosis: false,
  },
  {
    category: 'unsafe-discharge',
    title: 'Unsafe Discharge',
    subtitle: 'Patient was discharged before clinical stability was confirmed. A readmission within 72 hours was required.',
    minScore: 0.0,
    requiresCorrectDiagnosis: false,
  },
];

// ─── Complication Generators ──────────────────────────────────────────────────

function generateComplications(factors: OutcomeFactors): string[] {
  const complications: string[] = [...(factors.complications || [])];

  if (factors.timeToDiagnosisSeconds && factors.timeToDiagnosisSeconds > 1800) {
    complications.push('Delayed diagnosis contributed to disease progression');
  }
  if (factors.timeToDiagnosisSeconds && factors.timeToDiagnosisSeconds > 3600) {
    complications.push('Significant diagnostic delay — irreversible organ injury possible');
  }
  if (factors.timeToTreatmentSeconds && factors.timeToTreatmentSeconds > 1800) {
    complications.push('Delayed treatment initiation reduced therapeutic efficacy');
  }
  if (factors.emergenciesEncountered > 0 && factors.emergenciesResolved < factors.emergenciesEncountered) {
    complications.push('Unresolved emergency events worsened patient trajectory');
  }
  if (!factors.monitoringWasActive) {
    complications.push('Absence of monitoring delayed recognition of deterioration');
  }
  if (factors.interventionScore < 0.3) {
    complications.push('Insufficient treatment initiated for severity of illness');
  }

  return [...new Set(complications)]; // deduplicate
}

// ─── Performance Note Generators ─────────────────────────────────────────────

function generatePerformanceNotes(
  factors: OutcomeFactors,
  score: number
): { type: 'positive' | 'constructive'; note: string }[] {
  const notes: { type: 'positive' | 'constructive'; note: string }[] = [];

  // Positive notes
  if (factors.diagnosisCorrect) {
    notes.push({ type: 'positive', note: 'Correct diagnosis identified' });
  }
  if (factors.timeToDiagnosisSeconds !== null && factors.timeToDiagnosisSeconds < 600) {
    notes.push({ type: 'positive', note: 'Diagnosis made rapidly — within 10 minutes' });
  }
  if (factors.timeToTreatmentSeconds !== null && factors.timeToTreatmentSeconds < 300) {
    notes.push({ type: 'positive', note: 'Treatment initiated promptly' });
  }
  if (factors.monitoringWasActive) {
    notes.push({ type: 'positive', note: 'Monitoring orders improved early detection' });
  }
  if (factors.emergenciesEncountered > 0 && factors.emergenciesResolved === factors.emergenciesEncountered) {
    notes.push({ type: 'positive', note: 'All emergencies successfully managed' });
  }
  if (factors.interventionScore >= 0.75) {
    notes.push({ type: 'positive', note: 'Comprehensive management plan implemented' });
  }
  if (factors.timeToReferralSeconds !== null && factors.timeToReferralSeconds < 900) {
    notes.push({ type: 'positive', note: 'Surgical/specialist referral made early' });
  }

  // Constructive notes
  if (!factors.diagnosisCorrect) {
    notes.push({ type: 'constructive', note: 'Incorrect diagnosis — review the clinical findings and investigation results' });
  }
  if (factors.timeToDiagnosisSeconds === null) {
    notes.push({ type: 'constructive', note: 'No diagnosis was submitted — always close the case with a working diagnosis' });
  }
  if (!factors.monitoringWasActive) {
    notes.push({ type: 'constructive', note: 'Monitoring was not ordered — monitoring provides earlier warning of deterioration' });
  }
  if (factors.emergenciesEncountered > 0 && factors.emergenciesResolved < factors.emergenciesEncountered) {
    notes.push({ type: 'constructive', note: 'An emergency was not resolved in time — familiarise yourself with the required interventions' });
  }
  if (factors.interventionScore < 0.5) {
    notes.push({ type: 'constructive', note: 'Incomplete treatment plan — ensure critical medications and procedures are initiated' });
  }
  if (factors.timeToReferralSeconds === null && factors.caseSeverity === 'severe') {
    notes.push({ type: 'constructive', note: 'Surgical/specialist referral was not made — consider escalation earlier in severe cases' });
  }

  return notes;
}

// ─── Consultant Feedback Generator ───────────────────────────────────────────

function generateConsultantReview(
  factors: OutcomeFactors,
  overallScore: number,
  grade: string
): ConsultantFeedback {
  const diseaseId = factors.diseaseId || 'unknown';
  const meds = factors.medicationIds || [];
  const procs = factors.procedureIds || [];
  const referral = factors.referralSpecialty || null;
  const exams = factors.performedExamsList || [];
  const invs = factors.orderedInvestigationsList || [];

  let consultantName = 'Dr. Emily Harrison, MD';
  let consultantTitle = 'Consultant General Physician';
  let commentary = '';
  const correctActions: string[] = [];
  const missedClues: string[] = [];
  const errors: string[] = [];
  const learningPoints: string[] = [];

  // Generic checks across all diseases
  if (factors.monitoringWasActive) {
    correctActions.push('Ordered active ward telemetry / monitoring checks');
  } else {
    missedClues.push('Failed to request continuous monitoring for an admitted ward patient');
  }

  if (factors.emergenciesEncountered > 0) {
    if (factors.emergenciesResolved === factors.emergenciesEncountered) {
      correctActions.push('Promptly recognized and resolved critical physiological emergencies');
    } else {
      errors.push('Failed to resolve active emergency code blue triggers in time');
    }
  }

  // Disease-specific logic
  switch (diseaseId) {
    case 'mi': {
      consultantName = 'Dr. Sarah Jenkins, MD, FESC';
      consultantTitle = 'Consultant Cardiologist';
      learningPoints.push(
        'Dual antiplatelet therapy (Aspirin + Clopidogrel/Heparin) is critical for preventing coronary thrombus propagation.',
        'Avoid Nitroglycerin in right ventricular infarctions or severe hypotension, as venodilation can precipitate profound cardiogenic collapse.',
        'Immediate cardiology activation is the primary therapeutic goal for STEMI.'
      );

      // Correct actions
      if (meds.includes('aspirin')) correctActions.push('Administered early Aspirin (antiplatelet therapy)');
      if (meds.includes('heparin')) correctActions.push('Prescribed Heparin anticoagulation');
      if (meds.includes('nitroglycerin')) correctActions.push('Administered Nitroglycerin for ischemic pain relief');
      if (procs.includes('ecg-monitoring') || invs.includes('ecg')) correctActions.push('Performed continuous ECG monitoring to track ST changes');
      if (referral === 'cardiology') correctActions.push('Referred patient early to Cardiology services');

      // Missed clues
      if (!exams.includes('cardiovascular.auscultation')) {
        missedClues.push('Did not perform cardiovascular auscultation to rule out new mechanical murmurs or third heart sound (S3)');
      }
      if (!invs.includes('troponin')) {
        missedClues.push('Missed ordering cardiac troponin biomonitoring tests');
      }

      // Errors
      if (factors.timeToDiagnosisSeconds && factors.timeToDiagnosisSeconds > 900) {
        errors.push('Significant diagnostic delay: MI requires rapid identification within 15 minutes');
      }
      if (meds.includes('ceftriaxone') || meds.includes('metronidazole')) {
        errors.push('Administered inappropriate empirical antibiotics (Ceftriaxone/Metronidazole) for a cardiac infarction event');
      }

      // Commentary
      if (!factors.diagnosisCorrect) {
        commentary = 'You completely missed the Myocardial Infarction. The patient presented with acute chest pain, and a failure to obtain an ECG and recognize ST-segment changes is an unacceptable clinical error. The patient progressed to ventricular fibrillation and died because you failed to diagnose them.';
      } else if (grade === 'A+' || grade === 'A') {
        commentary = 'Excellent work. You recognized the acute coronary event rapidly, initiated standard dual therapy, and secured a cardiology consult. The patient is stable and has been transferred to the cath lab with minimal myocardial damage.';
      } else if (grade === 'B' || grade === 'C') {
        commentary = 'You made the correct diagnosis, but management was suboptimal. Delays in initiating anticoagulation and calling cardiology allowed the ischemia to propagate. While the patient survived, they have developed significant complications.';
      } else {
        commentary = 'Poor clinical management. Although you eventually diagnosed the MI, your delay in ordering an ECG and starting critical treatments led to a severe cardiac arrest. Resuscitation was successful, but the outcome is highly compromised.';
      }
      break;
    }

    case 'pneumonia': {
      consultantName = 'Dr. Arthur Vance, MD, FRCP';
      consultantTitle = 'Consultant Respiratory Physician';
      learningPoints.push(
        'Early administration of broad-spectrum empirical antibiotics (e.g., Ceftriaxone + Azithromycin) is the cornerstone of CAP management.',
        'Hypoxemic patients require early oxygen titration and close monitoring of respiratory rate to identify ventilatory failure.',
        'Use clinical scoring (like CURB-65) to determine whether ward or ICU admission is indicated.'
      );

      // Correct actions
      if (meds.includes('ceftriaxone')) correctActions.push('Prescribed IV Ceftriaxone broad-spectrum antibiotic');
      if (meds.includes('azithromycin')) correctActions.push('Administered Azithromycin for atypical coverage');
      if (procs.includes('oxygen-therapy')) correctActions.push('Initiated supportive oxygen therapy for hypoxia');
      if (invs.includes('cxr')) correctActions.push('Ordered Chest X-ray demonstrating lobar consolidation');

      // Missed clues
      if (!exams.includes('respiratory.auscultation')) {
        missedClues.push('Failed to auscultate lung fields for bronchial breathing or coarse crepitations');
      }
      if (!invs.includes('cbc') && !invs.includes('crp')) {
        missedClues.push('Omitted baseline inflammatory workup (CBC/CRP)');
      }

      // Errors
      if (meds.includes('aspirin') && !meds.includes('ceftriaxone')) {
        errors.push('Focused on antiplatelet therapy for suspected cardiac pain while ignoring severe pulmonary sepsis');
      }
      if (factors.timeToTreatmentSeconds && factors.timeToTreatmentSeconds > 1200) {
        errors.push('Delayed antibiotic administration: broad-spectrum coverage should be initiated within 15-20 minutes of severe sepsis admission');
      }

      // Commentary
      if (!factors.diagnosisCorrect) {
        commentary = 'You failed to recognize Community Acquired Pneumonia. The productive cough, high fever, and bronchial breathing on auscultation pointed directly to a consolidative pulmonary infection. Leaving this untreated led to septic shock and death.';
      } else if (grade === 'A+' || grade === 'A') {
        commentary = 'Standard-of-care performance. You diagnosed the CAP promptly, administered Ceftriaxone and Azithromycin, and titred oxygen therapy appropriately. The patient is showing good progress and is clinically stable.';
      } else if (grade === 'B' || grade === 'C') {
        commentary = 'You identified the pneumonia, but there were delays. Antibiotics were administered late, allowing the infection to worsen into respiratory distress. Titrate therapy faster next time to prevent pulmonary compromise.';
      } else {
        commentary = 'Substandard management. Your delay in starting antibiotics led to the patient developing severe hypoxemia and requiring emergency intubation. You must be more prompt in initiating antibiotics for severe respiratory infections.';
      }
      break;
    }

    case 'asthma': {
      consultantName = 'Dr. Arthur Vance, MD, FRCP';
      consultantTitle = 'Consultant Respiratory Physician';
      learningPoints.push(
        'Inhaled SABA (Albuterol) nebulization is the immediate first-line rescue therapy for acute bronchoconstriction.',
        'Early systemic corticosteroids (Prednisolone) are required to reduce airway inflammation and prevent relapse.',
        'A "silent chest" during a severe attack is an ominous sign of near-fatal asthma, indicating minimal air movement.'
      );

      // Correct actions
      if (meds.includes('albuterol') || procs.includes('nebulization')) correctActions.push('Administered Albuterol/Salbutamol bronchodilator nebulizers');
      if (meds.includes('prednisolone') || meds.includes('methylprednisolone')) correctActions.push('Prescribed systemic corticosteroids (Prednisolone) early');
      if (procs.includes('oxygen-therapy')) correctActions.push('Administered supportive oxygen therapy');

      // Missed clues
      if (!exams.includes('respiratory.auscultation')) {
        missedClues.push('Failed to auscultate chest to assess air entry or wheezing severity');
      }

      // Errors
      if (factors.timeToTreatmentSeconds && factors.timeToTreatmentSeconds > 600) {
        errors.push('Delayed rescue therapy: bronchodilators must be administered immediately for acute asthma distress');
      }

      // Commentary
      if (!factors.diagnosisCorrect) {
        commentary = 'You failed to diagnose the asthma exacerbation. The patient presented with acute wheeze, tachypnea, and severe bronchospasm. Failure to administer bronchodilators led to silent chest, respiratory arrest, and biological death.';
      } else if (grade === 'A+' || grade === 'A') {
        commentary = 'Outstanding. You recognized the severe asthma attack, started continuous nebulizations, and gave early corticosteroids. The bronchospasm resolved, and the patient has returned to baseline.';
      } else if (grade === 'B' || grade === 'C') {
        commentary = 'You diagnosed the asthma, but systemic steroids were delayed or nebulizers were not titrated aggressively enough. The patient remained distressed for a prolonged period. Give steroids early to accelerate resolution.';
      } else {
        commentary = 'Critical errors in management. Your delay in starting nebulized albuterol led to ventilatory exhaustion and respiratory arrest. Prompt emergency intubation saved the patient, but this scenario was entirely preventable.';
      }
      break;
    }

    case 'appendicitis': {
      consultantName = 'Dr. Marcus Vance, FRCS';
      consultantTitle = 'Consultant General Surgeon';
      learningPoints.push(
        'Acute appendicitis requires keeping the patient strict NPO (Nil By Mouth) in anticipation of urgent surgical intervention.',
        'Initiate early IV fluid resuscitation and broad-spectrum antibiotics (Ceftriaxone + Metronidazole) to cover gut flora.',
        'Early surgical referral is critical to prevent appendiceal perforation, peritonitis, and septic shock.'
      );

      // Correct actions
      if (meds.includes('ceftriaxone')) correctActions.push('Prescribed IV Ceftriaxone for aerobic coverage');
      if (meds.includes('metronidazole')) correctActions.push('Administered IV Metronidazole for anaerobic coverage');
      if (procs.includes('fluid-resuscitation')) correctActions.push('Initiated crystalloid IV fluid resuscitation');
      if (referral === 'general-surgery') correctActions.push('Referred patient early to General Surgery for appendectomy');

      // Missed clues
      if (!exams.includes('gastrointestinal.palpation')) {
        missedClues.push('Omitted abdominal palpation to check for rebound tenderness in the right iliac fossa (McBurney\'s point)');
      }
      if (!invs.includes('ultrasound-abdomen') && !invs.includes('ct-abdomen')) {
        missedClues.push('Did not order abdominal imaging (Ultrasound/CT) to confirm appendiceal inflammation');
      }

      // Errors
      if (meds.includes('morphine') && !referral) {
        errors.push('Administered large doses of morphine before securing surgical referral, masking symptoms of peritonitis');
      }

      // Commentary
      if (!factors.diagnosisCorrect) {
        commentary = 'You missed the appendicitis. RIF pain, fever, and localized guarding are classical. Failure to diagnose led to appendix perforation, fecal peritonitis, septic shock, and multi-organ failure causing death.';
      } else if (grade === 'A+' || grade === 'A') {
        commentary = 'Excellent surgical management. You recognized the acute surgical abdomen, kept the patient strict NPO, started appropriate IV antibiotics, and made an early general surgery referral. The patient had a successful laparoscopy.';
      } else if (grade === 'B' || grade === 'C') {
        commentary = 'You diagnosed appendicitis, but the referral was delayed, or antibiotics were started late. While the patient survived surgical appendectomy, delay increased tissue inflammation, leading to a more complicated post-operative course.';
      } else {
        commentary = 'Highly suboptimal care. You failed to keep the patient NPO and delayed general surgery referral. The appendix perforated, leading to generalized peritonitis and septic shock. While emergency washouts saved them, the patient faces prolonged ICU recovery.';
      }
      break;
    }

    case 'stroke': {
      consultantName = 'Dr. Helena Rostova, MD';
      consultantTitle = 'Consultant Neurologist';
      learningPoints.push(
        'An urgent non-contrast CT Brain is the absolute first-line investigation in suspected stroke to differentiate ischemic from hemorrhagic pathology.',
        'Never administer Aspirin or other antiplatelet/anticoagulant drugs *before* the CT Brain has ruled out intracranial hemorrhage.',
        'Hypoglycemia is a key stroke mimic; verify blood glucose levels early in all acute neurological presentations.'
      );

      // Correct actions
      if (invs.includes('ct-brain')) correctActions.push('Ordered urgent emergency non-contrast CT Brain scan');
      if (procs.includes('gcs-monitoring')) correctActions.push('Ordered continuous Glasgow Coma Scale (GCS) checks');
      if (meds.includes('aspirin') && invs.includes('ct-brain')) {
        correctActions.push('Safely administered Aspirin *after* CT scan excluded hemorrhage');
      }

      // Missed clues
      if (!exams.includes('neurological.mentalStatus') || !exams.includes('neurological.cranialNerves')) {
        missedClues.push('Failed to perform complete cranial nerve or motor function assessment to localize deficit');
      }

      // Errors
      if (meds.includes('aspirin') && !invs.includes('ct-brain')) {
        errors.push('CRITICAL ERROR: Administered Aspirin BEFORE obtaining a CT Brain scan. In a hemorrhagic stroke, antiplatelets worsen bleeding and can cause fatal brainstem herniation.');
      }
      if (factors.timeToDiagnosisSeconds && factors.timeToDiagnosisSeconds > 1200) {
        errors.push('Diagnostic delay: "Time is Brain" — stroke protocols require CT scans within 25 minutes of arrival');
      }

      // Commentary
      if (!factors.diagnosisCorrect) {
        commentary = 'You failed to diagnose the acute ischemic stroke. Focal neurological deficits must be investigated immediately. Failure to recognize the stroke led to progression of cerebral edema, brainstem compression, herniation, and death.';
      } else if (grade === 'A+' || grade === 'A') {
        commentary = 'Top-tier neurological management. You performed a rapid GCS review, obtained a CT Brain scan within minutes, verified glucose levels, and safely initiated aspirin once hemorrhage was ruled out. The patient is stable for stroke unit admission.';
      } else if (grade === 'B' || grade === 'C') {
        commentary = 'You identified the stroke, but management was sluggish. The CT scan was delayed, meaning the window for potential thrombolysis (Alteplase) was missed. Work faster to protect viable ischemic penumbra next time.';
      } else {
        commentary = 'Dangerous management choices. Although you eventually diagnosed the stroke, your decision to give Aspirin before getting a CT scan is a major safety violation. You also delayed neurology consult, leading to progressive neurological deterioration.';
      }
      break;
    }

    default: {
      commentary = 'Overall clinical management has been reviewed. Ensure you review the chief complaints, conduct detailed physical examinations, order targeted investigations, and prescribe appropriate guidelines-based medications.';
      learningPoints.push(
        'Always obtain a working diagnosis early in the case.',
        'Use appropriate monitoring levels for the severity of the patient state.',
        'Resuscitate aggressively during acute physiological code blue events.'
      );
    }
  }

  return {
    consultantName,
    consultantTitle,
    commentary,
    correctActions: [...new Set(correctActions)],
    missedClues: [...new Set(missedClues)],
    errors: [...new Set(errors)],
    learningPoints: [...new Set(learningPoints)],
  };
}

// ─── Death Outcome Builder ────────────────────────────────────────────────────

function buildDeathOutcome(factors: OutcomeFactors): OutcomeResult {
  const chain: string[] = ['Patient deteriorated without adequate intervention'];

  if (!factors.diagnosisCorrect) {
    chain.push('Incorrect diagnosis led to inappropriate or absent treatment');
  }
  if (factors.timeToDiagnosisSeconds === null || factors.timeToDiagnosisSeconds > 1800) {
    chain.push('Diagnostic delay allowed irreversible disease progression');
  }
  if (factors.interventionScore < 0.3) {
    chain.push('Critical interventions were not administered in time');
  }
  if (factors.emergenciesEncountered > 0 && factors.emergenciesResolved === 0) {
    chain.push('Emergency event was not managed — patient could not be resuscitated');
  }
  chain.push('Biological death occurred — see educational summary for prevention');

  const performanceNotes = generatePerformanceNotes(factors, 0);

  let educationalSummary = 'This outcome was preventable. ';
  if (!factors.diagnosisCorrect) {
    educationalSummary += 'Correct diagnosis is the foundation of all management. ';
  }
  educationalSummary += 'Review the disease progression pathway and identify where earlier intervention would have changed the outcome.';

  const diagnosisScore = factors.diagnosisCorrect ? 100 : 0;
  const treatmentScore = Math.round(factors.interventionScore * 100);
  const timingScore = factors.timeToDiagnosisSeconds !== null && factors.timeToDiagnosisSeconds < 900 ? 50 : 20;
  const overallScore = 0; // always 0 overall for death outcome
  
  const scores: ScoreBreakdown = {
    diagnosisScore,
    treatmentScore,
    timingScore,
    overallScore,
    grade: 'F'
  };

  const consultantReview = generateConsultantReview(factors, overallScore, 'F');

  return {
    category: 'deceased',
    title: 'Patient Deceased',
    subtitle: 'The patient did not survive. Review the case timeline to understand what changed the outcome.',
    explanationChain: chain,
    complications: generateComplications(factors),
    performanceNotes,
    educationalSummary,
    scores,
    consultantReview,
  };
}

// ─── Outcome Engine ───────────────────────────────────────────────────────────

export const outcomeEngine = {
  /**
   * Calculate the final outcome from all simulation factors.
   * This is the single source of truth for what outcome the player receives.
   */
  calculateOutcome(factors: OutcomeFactors): OutcomeResult {
    // Death overrides everything
    if (factors.wasDeceased) {
      return buildDeathOutcome(factors);
    }

    // Wrong diagnosis with no emergencies and high intervention score → near-miss (student
    // treated symptoms but missed root cause; patient survived via supportive care)
    if (!factors.diagnosisCorrect) {
      // If the patient deteriorated beyond rescue → death
      if (factors.wasDeceased || factors.interventionScore < 0.25) {
        return buildDeathOutcome({
          ...factors,
          wasDeceased: true,
        });
      }
      // If patient survived via supportive care → near-miss outcome
      return {
        category: 'near-miss',
        title: 'Near Miss — Diagnosis Missed',
        subtitle: 'The patient survived through supportive care, but the root cause was never correctly identified. A mandatory clinical review has been filed.',
        explanationChain: [
          'Incorrect diagnosis submitted — the patient\'s actual condition was not treated definitively',
          'Supportive management prevented immediate deterioration',
          'Patient remains at risk of recurrence without definitive treatment',
          'A near-miss incident report has been filed for quality review',
        ],
        complications: generateComplications(factors),
        performanceNotes: generatePerformanceNotes(factors, 0.3),
        educationalSummary:
          'The most critical clinical skill is the correct identification of the underlying disease. Supportive management without a correct diagnosis leads to recurrence and eventual deterioration. Review the clinical findings and investigate systematically.',
        scores: {
          diagnosisScore: 0,
          treatmentScore: Math.round(factors.interventionScore * 100),
          timingScore: 40,
          overallScore: 25,
          grade: 'D',
        },
        consultantReview: generateConsultantReview(factors, 25, 'D'),
      };
    }

    // Build composite score
    let score = 0;

    // Core: intervention completeness (40% weight)
    score += factors.interventionScore * 0.40;

    // Timing: time-to-treatment (20% weight)
    if (factors.timeToTreatmentSeconds !== null) {
      const ttt = factors.timeToTreatmentSeconds;
      if (ttt < 300) score += 0.20;        // < 5 min: perfect
      else if (ttt < 900) score += 0.15;   // < 15 min: good
      else if (ttt < 1800) score += 0.10;  // < 30 min: acceptable
      else score += 0.05;                   // > 30 min: delayed
    }

    // Emergency resolution (20% weight)
    if (factors.emergenciesEncountered === 0) {
      score += 0.20; // No emergencies — full marks (good prevention)
    } else {
      const resolutionRate = factors.emergenciesResolved / factors.emergenciesEncountered;
      score += resolutionRate * 0.20;
    }

    // Monitoring (10% weight)
    if (factors.monitoringWasActive) score += 0.10;

    // Referral timing (10% weight)
    if (factors.timeToReferralSeconds !== null) {
      score += factors.timeToReferralSeconds < 900 ? 0.10 : 0.05;
    }

    // Apply severity modifier
    score += SEVERITY_SCORE_MODIFIER[factors.caseSeverity];
    score = Math.max(0, Math.min(1, score));

    // ── Near-miss and quality failure checks (pre-threshold) ─────────────────
    // These override the standard threshold selection when specific clinical
    // error patterns are detected, even if the diagnosis was correct.

    // Unsafe discharge: high score but no referral was made for a severe case
    // and the patient would logically require follow-up
    if (
      factors.diagnosisCorrect &&
      score >= 0.50 &&
      factors.caseSeverity === 'severe' &&
      factors.timeToReferralSeconds === null &&
      factors.interventionScore < 0.55
    ) {
      return {
        category: 'unsafe-discharge',
        title: 'Unsafe Discharge',
        subtitle: 'Patient was discharged before clinical stability was confirmed. A readmission within 72 hours was required.',
        explanationChain: [
          'Correct diagnosis was made but the patient was discharged without specialist review',
          'Incomplete treatment plan left residual physiological instability',
          'Patient represented to A&E within 72 hours requiring emergency re-admission',
          'Unsafe discharge is a CQC never-event and results in mandatory incident review',
        ],
        complications: generateComplications(factors),
        performanceNotes: generatePerformanceNotes(factors, score),
        educationalSummary:
          'A correct diagnosis is only the first step. Ensure treatment is fully implemented, monitoring is active, and appropriate specialist input is obtained before discharge, especially in severe presentations.',
        scores: {
          diagnosisScore: 100,
          treatmentScore: Math.round(factors.interventionScore * 100),
          timingScore: 60,
          overallScore: Math.round(score * 60),
          grade: 'D',
        },
        consultantReview: generateConsultantReview(factors, Math.round(score * 60), 'D'),
      };
    }

    // Unnecessary investigation: over-ordered tests relative to severity (spending
    // > 3× the expected cost without clinical justification) caused management delay
    if (
      factors.diagnosisCorrect &&
      factors.orderedInvestigationsList &&
      factors.orderedInvestigationsList.length > 12 &&
      factors.timeToDiagnosisSeconds &&
      factors.timeToDiagnosisSeconds > 2400
    ) {
      return {
        category: 'unnecessary-investigation',
        title: 'Over-Investigation',
        subtitle: 'Excessive test ordering delayed the diagnosis by over 40 minutes, exposing the patient to unnecessary procedural risk.',
        explanationChain: [
          'Diagnosis was eventually correct but reached after excessive investigation',
          'Prolonged diagnostic odyssey delayed treatment initiation',
          'Unnecessary radiation and procedural risk were incurred',
          'Targeted, evidence-based investigation is a core clinical competency',
        ],
        complications: generateComplications(factors),
        performanceNotes: generatePerformanceNotes(factors, score),
        educationalSummary:
          'Clinical investigations must be targeted and justifiable. Ordering 12+ tests indiscriminately reduces diagnostic clarity, delays treatment, and wastes resources. Use pre-test probability to guide investigation choices.',
        scores: {
          diagnosisScore: 100,
          treatmentScore: Math.round(factors.interventionScore * 100),
          timingScore: Math.max(20, 100 - Math.round((factors.orderedInvestigationsList.length - 6) * 4)),
          overallScore: Math.round(score * 70),
          grade: 'C',
        },
        consultantReview: generateConsultantReview(factors, Math.round(score * 70), 'C'),
      };
    }

    // Delayed recognition: correct diagnosis but time > 45 minutes AND severity >= severe
    if (
      factors.diagnosisCorrect &&
      factors.timeToDiagnosisSeconds &&
      factors.timeToDiagnosisSeconds > 2700 &&
      (factors.caseSeverity === 'severe' || factors.caseSeverity === 'critical')
    ) {
      return {
        category: 'delayed-recognition',
        title: 'Delayed Recognition',
        subtitle: 'The diagnosis was eventually reached, but a 45+ minute delay caused measurable harm and prolonged admission.',
        explanationChain: [
          'Correct diagnosis was made but only after a critical delay',
          'Disease progression during the diagnostic window caused organ injury',
          'Treatment initiation was correspondingly delayed',
          'Earlier recognition would have prevented measurable complications',
        ],
        complications: generateComplications(factors),
        performanceNotes: generatePerformanceNotes(factors, score),
        educationalSummary:
          'Time-sensitive diagnoses such as STEMI, stroke, and sepsis have narrow therapeutic windows. Practice pattern recognition so that cardinal presentations are recognised within minutes, not hours.',
        scores: {
          diagnosisScore: 70,
          treatmentScore: Math.round(factors.interventionScore * 100),
          timingScore: 20,
          overallScore: Math.round(score * 75),
          grade: score >= 0.6 ? 'C' : 'D',
        },
        consultantReview: generateConsultantReview(factors, Math.round(score * 75), score >= 0.6 ? 'C' : 'D'),
      };
    }

    // Standard threshold selection
    let threshold = OUTCOME_THRESHOLDS.find(t => !['near-miss','delayed-recognition','preventable-complication','unnecessary-investigation','unsafe-discharge'].includes(t.category) && score >= t.minScore)
      || OUTCOME_THRESHOLDS[OUTCOME_THRESHOLDS.length - 1];

    // Build explanation chain
    const chain: string[] = [];
    if (factors.diagnosisCorrect) chain.push('Correct diagnosis established');
    if (factors.interventionScore >= 0.7) chain.push('Appropriate critical interventions administered');
    else if (factors.interventionScore >= 0.4) chain.push('Partial treatment initiated — some critical interventions were missing');
    else chain.push('Incomplete management — critical interventions were absent or delayed');
    if (factors.timeToTreatmentSeconds !== null && factors.timeToTreatmentSeconds < 600) {
      chain.push('Treatment initiated promptly, reducing disease burden');
    }
    if (factors.emergenciesEncountered > 0 && factors.emergenciesResolved === factors.emergenciesEncountered) {
      chain.push('Emergency events were recognised and managed successfully');
    } else if (factors.emergenciesEncountered > 0) {
      chain.push('Some emergency events were not fully resolved — complications resulted');
    }
    if (factors.monitoringWasActive) {
      chain.push('Monitoring provided earlier warning, improving response time');
    }

    // Calculate score breakdowns and grade
    const diagnosisScore = factors.diagnosisCorrect ? 100 : 0;
    const treatmentScore = Math.round((factors.interventionScore * 0.7 + (factors.emergenciesEncountered > 0 ? (factors.emergenciesResolved / factors.emergenciesEncountered) * 0.3 : 0.3)) * 100);
    
    let rawTiming = 100;
    if (factors.timeToDiagnosisSeconds && factors.timeToDiagnosisSeconds > 900) rawTiming -= 20;
    if (factors.timeToDiagnosisSeconds && factors.timeToDiagnosisSeconds > 1800) rawTiming -= 20;
    if (factors.timeToTreatmentSeconds && factors.timeToTreatmentSeconds > 600) rawTiming -= 20;
    if (factors.timeToTreatmentSeconds && factors.timeToTreatmentSeconds > 1200) rawTiming -= 20;
    if (factors.timeToReferralSeconds && factors.timeToReferralSeconds > 900) rawTiming -= 10;
    const timingScore = Math.max(10, Math.min(100, rawTiming));

    const overallScore = Math.round(score * 100);

    let grade: 'A+' | 'A' | 'B' | 'C' | 'D' | 'F' = 'F';
    if (overallScore >= 95) grade = 'A+';
    else if (overallScore >= 83) grade = 'A';
    else if (overallScore >= 70) grade = 'B';
    else if (overallScore >= 55) grade = 'C';
    else if (overallScore >= 40) grade = 'D';
    else grade = 'F';

    const scores: ScoreBreakdown = {
      diagnosisScore,
      treatmentScore,
      timingScore,
      overallScore,
      grade
    };

    const consultantReview = generateConsultantReview(factors, overallScore, grade);

    return {
      category: threshold.category,
      title: threshold.title,
      subtitle: threshold.subtitle,
      explanationChain: chain,
      complications: generateComplications(factors),
      performanceNotes: generatePerformanceNotes(factors, score),
      educationalSummary:
        `Overall management score: ${Math.round(score * 100)}%. ` +
        (score >= 0.7
          ? 'Strong performance. Focus on areas marked for improvement to achieve full recovery outcomes.'
          : 'Significant gaps in management. Review the clinical decision points highlighted in the timeline.'),
      scores,
      consultantReview,
    };
  },
};
