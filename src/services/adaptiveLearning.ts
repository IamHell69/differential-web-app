/**
 * Phase 15 — Adaptive Learning Engine
 *
 * Tracks student competency over time, detects cognitive biases (anchoring,
 * premature closure), flags learning gaps, builds personalised weekly study
 * plans and exam-preparation pathways, and recommends targeted cases.
 *
 * All data is persisted via localStorage under the key
 * `differential_learning_profile` so it survives page refreshes.
 */

// ─── Constants ────────────────────────────────────────────────────────────────

const STORAGE_KEY = 'differential_learning_profile';
const CASE_HISTORY_KEY = 'differential_case_history';

// ─── Type Definitions ─────────────────────────────────────────────────────────

export type ExamStage = 'first_mbbs' | 'second_mbbs' | 'final_mbbs' | 'rotations';
export type RemediationStatus = 'not_started' | 'teaching' | 'focused_cases' | 'reassessment' | 'mastered';
export type CognitiveBiasType = 'anchoring' | 'premature_closure' | 'availability' | 'confirmation' | 'none';

export interface ConceptMastery {
  conceptId: string;      // disease id or topic id
  label: string;          // human-readable
  attempts: number;
  correctCount: number;
  lastAttemptDate: string;
  averageConfidence: number; // 0–100
  remediationStatus: RemediationStatus;
  redFlagsMissed: string[]; // clinical red flags the student missed
}

export interface CognitiveBiasEvent {
  caseId: string;
  biasType: CognitiveBiasType;
  description: string;
  date: string;
  resolved: boolean;
}

export interface ConfidenceCalibration {
  /** Declared confidence at submission (0–100) */
  declared: number;
  /** Whether the submitted diagnosis was correct */
  correct: boolean;
  /** Over-confident if declared > 80 and incorrect */
  overconfident: boolean;
  /** Under-confident if declared < 50 and correct */
  underconfident: boolean;
  date: string;
}

export interface StudyPlanEntry {
  week: number;
  topic: string;
  estimatedHours: number;
  resources: string[];
  completed: boolean;
}

export interface RemediationPathway {
  conceptId: string;
  status: RemediationStatus;
  teachingCompleted: boolean;
  focusedCasesCompleted: number;
  focusedCasesRequired: number;
  reassessmentPassed: boolean;
}

export interface LearningProfile {
  userId: string;
  createdAt: string;
  updatedAt: string;

  // Strengths and weaknesses
  conceptMasteries: Record<string, ConceptMastery>;
  
  // Cognitive bias tracker
  biasEvents: CognitiveBiasEvent[];
  anchoringCount: number;
  prematureClosureCount: number;

  // Confidence calibration
  calibrationHistory: ConfidenceCalibration[];

  // Adaptive study plan
  examStage: ExamStage;
  weeklyStudyPlan: StudyPlanEntry[];
  remediationPathways: Record<string, RemediationPathway>;

  // Aggregate stats
  totalCasesAttempted: number;
  totalCorrect: number;
  averageScore: number;
  currentStreak: number;
  longestStreak: number;
  consistencyScore: number; // 0–100, based on regular engagement
  lastActiveDate: string;
}

export interface CaseHistoryEntry {
  caseId: string;
  diseaseId: string;
  diseaseName: string;
  difficulty: string;
  submittedDiagnosisId: string;
  isCorrect: boolean;
  confidence: number;
  outcomeCategory: string;
  score: number;
  timeTakenSeconds: number;
  biasDetected: CognitiveBiasType;
  redFlagsMissed: string[];
  consultantCritique: string;
  completedAt: string;
}

// ─── Default Profile Factory ──────────────────────────────────────────────────

function createDefaultProfile(userId: string): LearningProfile {
  return {
    userId,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    conceptMasteries: {},
    biasEvents: [],
    anchoringCount: 0,
    prematureClosureCount: 0,
    calibrationHistory: [],
    examStage: 'second_mbbs',
    weeklyStudyPlan: [],
    remediationPathways: {},
    totalCasesAttempted: 0,
    totalCorrect: 0,
    averageScore: 0,
    currentStreak: 0,
    longestStreak: 0,
    consistencyScore: 50,
    lastActiveDate: new Date().toISOString(),
  };
}

// ─── Cognitive Bias Detector ──────────────────────────────────────────────────

/**
 * Detects cognitive bias patterns from a set of clues.
 *
 * - Anchoring: Student locked on first symptom/sign only and ignored later evidence.
 * - Premature closure: Student submitted very quickly without ordering key tests.
 * - Availability: Student chose the most recently-encountered disease, not the best fit.
 * - Confirmation: Student ordered only tests that supported their first hypothesis.
 */
export function detectCognitiveBias({
  timeTakenSeconds,
  investigationsOrdered,
  correctInvestigationsForDisease,
  previousDiseaseId,
  submittedDiseaseId,
  firstMentionedDiseaseId,
  isCorrect,
}: {
  timeTakenSeconds: number;
  investigationsOrdered: string[];
  correctInvestigationsForDisease: string[];
  previousDiseaseId?: string;
  submittedDiseaseId: string;
  firstMentionedDiseaseId?: string;
  isCorrect: boolean;
}): CognitiveBiasType {
  // Anchoring: student submitted the same disease they first mentioned, incorrectly
  if (!isCorrect && firstMentionedDiseaseId && firstMentionedDiseaseId === submittedDiseaseId) {
    return 'anchoring';
  }

  // Premature closure: submitted in under 2 minutes without ordering key investigations
  if (timeTakenSeconds < 120 && !isCorrect) {
    const keyTestsOrdered = correctInvestigationsForDisease.filter(inv =>
      investigationsOrdered.includes(inv)
    ).length;
    const keyTestCoverage = correctInvestigationsForDisease.length > 0
      ? keyTestsOrdered / correctInvestigationsForDisease.length
      : 1;
    if (keyTestCoverage < 0.4) {
      return 'premature_closure';
    }
  }

  // Availability: student submitted the same disease as their previous case, incorrectly
  if (!isCorrect && previousDiseaseId && previousDiseaseId === submittedDiseaseId) {
    return 'availability';
  }

  // Confirmation bias: ordered < 30% of the correct tests but those they ordered were
  // biased toward confirming one hypothesis
  if (!isCorrect && correctInvestigationsForDisease.length > 3) {
    const coverageRatio = investigationsOrdered.length > 0
      ? investigationsOrdered.filter(i => correctInvestigationsForDisease.includes(i)).length /
        correctInvestigationsForDisease.length
      : 0;
    if (investigationsOrdered.length >= 2 && coverageRatio < 0.25) {
      return 'confirmation';
    }
  }

  return 'none';
}

// ─── Red Flag Analyser ────────────────────────────────────────────────────────

const RED_FLAG_PATTERNS: Record<string, { flag: string; investigations: string[] }[]> = {
  mi: [
    { flag: 'ECG not ordered in chest pain', investigations: ['ecg-12-lead', 'ecg'] },
    { flag: 'Troponin not ordered', investigations: ['troponin-i', 'troponin-t', 'troponin'] },
  ],
  stroke: [
    { flag: 'CT Brain not ordered in neurological deficit', investigations: ['ct-head', 'ct-brain'] },
    { flag: 'Blood glucose not checked', investigations: ['blood-glucose', 'cbg'] },
  ],
  appendicitis: [
    { flag: 'Abdominal examination not performed', investigations: [] },
    { flag: 'WBC / Inflammatory markers not ordered', investigations: ['fbc', 'wbc', 'crp'] },
  ],
  sepsis: [
    { flag: 'Blood cultures not ordered', investigations: ['blood-culture', 'blood-cultures'] },
    { flag: 'Lactate not measured', investigations: ['lactate', 'lactic-acid'] },
  ],
  pe: [
    { flag: 'D-Dimer not requested before imaging', investigations: ['d-dimer'] },
    { flag: 'CTPA not ordered', investigations: ['ctpa', 'ct-pulmonary'] },
  ],
};

export function identifyRedFlagsMissed(diseaseId: string, investigationsOrdered: string[]): string[] {
  const patterns = RED_FLAG_PATTERNS[diseaseId] || [];
  const missed: string[] = [];

  for (const p of patterns) {
    if (p.investigations.length === 0) continue;
    const wasOrdered = p.investigations.some(inv =>
      investigationsOrdered.some(o => o.toLowerCase().includes(inv))
    );
    if (!wasOrdered) {
      missed.push(p.flag);
    }
  }

  return missed;
}

// ─── Consultant Critique Generator ───────────────────────────────────────────

export function generateConsultantCritique({
  isCorrect,
  bias,
  redFlagsMissed,
  confidence,
  score,
  diseaseName,
}: {
  isCorrect: boolean;
  bias: CognitiveBiasType;
  redFlagsMissed: string[];
  confidence: number;
  score: number;
  diseaseName: string;
}): string {
  const lines: string[] = [];

  if (isCorrect && score >= 80) {
    lines.push(`Excellent diagnostic reasoning on this ${diseaseName} case. Your systematic approach and thorough investigation ordering were appropriate.`);
  } else if (isCorrect && score >= 50) {
    lines.push(`Correct diagnosis of ${diseaseName}, though management and workup timing could be optimised.`);
  } else if (!isCorrect) {
    lines.push(`The correct diagnosis was ${diseaseName}. Your approach needs refinement — focus on cardinal symptom clusters.`);
  }

  if (bias === 'anchoring') {
    lines.push('Cognitive bias detected: ANCHORING. You locked on the first diagnostic hypothesis and failed to update when contradicting evidence appeared. Always revisit your differential as new data arrives.');
  } else if (bias === 'premature_closure') {
    lines.push('Cognitive bias detected: PREMATURE CLOSURE. Diagnosis was submitted before adequate investigations were reviewed. A minimum workup is required before committing to a final impression.');
  } else if (bias === 'availability') {
    lines.push('Cognitive bias detected: AVAILABILITY HEURISTIC. Your submission mirrored the previous case, suggesting pattern recall rather than objective reasoning. Each patient encounter must be treated independently.');
  } else if (bias === 'confirmation') {
    lines.push('Cognitive bias detected: CONFIRMATION BIAS. You ordered tests that confirmed your presumed diagnosis but neglected investigations that could have falsified it. Always seek disconfirming evidence.');
  }

  for (const flag of redFlagsMissed) {
    lines.push(`Red Flag Missed: "${flag}". This must be part of your standard workup protocol — failure to identify this in an exam will cost significant marks.`);
  }

  if (confidence > 85 && !isCorrect) {
    lines.push('Calibration warning: You submitted with very high confidence on an incorrect diagnosis. Over-confidence is a patient safety risk. Correlate certainty with evidence quality, not intuition.');
  } else if (confidence < 40 && isCorrect) {
    lines.push('Calibration note: You were correct but under-confident. Trust the systematic method — if the evidence supports a diagnosis, commit to it.');
  }

  return lines.join(' ');
}

// ─── Study Plan Generator ─────────────────────────────────────────────────────

const EXAM_STAGE_SYLLABI: Record<ExamStage, string[]> = {
  first_mbbs: [
    'Anatomy: Thoracic structures',
    'Physiology: Cardiovascular regulation',
    'Biochemistry: Enzyme markers',
    'Histology: Epithelial tissues',
  ],
  second_mbbs: [
    'Pathology: Inflammatory diseases',
    'Pharmacology: Cardiovascular drugs',
    'Microbiology: Sepsis pathogens',
    'Forensic Medicine: Documentation',
  ],
  final_mbbs: [
    'Medicine: Cardiology & Respiratory',
    'Surgery: Acute Abdomen',
    'Obs & Gynaecology: Emergency presentations',
    'Paediatrics: Developmental milestones',
    'Psychiatry: Emergency assessment',
  ],
  rotations: [
    'Clinical Skills: History taking refinement',
    'Procedural Skills: IV access, catheterisation',
    'Communication: Breaking bad news',
    'Evidence-Based Medicine: Critical appraisal',
  ],
};

export function generateWeeklyStudyPlan(
  stage: ExamStage,
  weakConcepts: string[]
): StudyPlanEntry[] {
  const syllabusTopics = EXAM_STAGE_SYLLABI[stage];
  const plan: StudyPlanEntry[] = [];
  let week = 1;

  // Priority 1: Weak concepts first
  for (const concept of weakConcepts.slice(0, 3)) {
    plan.push({
      week,
      topic: `Targeted Review: ${concept}`,
      estimatedHours: 3,
      resources: [
        `Harrison's Principles: ${concept} chapter`,
        `MedUp Focused Cases: ${concept}`,
        'Past exam MCQs on this topic',
      ],
      completed: false,
    });
    week++;
  }

  // Priority 2: Stage-specific syllabus
  for (const topic of syllabusTopics.slice(0, 4)) {
    plan.push({
      week,
      topic,
      estimatedHours: 2,
      resources: [
        'Recommended textbook chapter',
        'Lecture notes revision',
        'MedUp simulation cases',
      ],
      completed: false,
    });
    week++;
  }

  return plan;
}

// ─── Remediation Pathway Manager ──────────────────────────────────────────────

export function advanceRemediationPathway(
  pathway: RemediationPathway,
  caseResult: { isCorrect: boolean }
): RemediationPathway {
  const p = { ...pathway };

  if (p.status === 'not_started') {
    p.status = 'teaching';
  } else if (p.status === 'teaching' && p.teachingCompleted) {
    p.status = 'focused_cases';
  } else if (p.status === 'focused_cases') {
    if (caseResult.isCorrect) {
      p.focusedCasesCompleted = Math.min(p.focusedCasesRequired, p.focusedCasesCompleted + 1);
      if (p.focusedCasesCompleted >= p.focusedCasesRequired) {
        p.status = 'reassessment';
      }
    }
  } else if (p.status === 'reassessment') {
    if (caseResult.isCorrect) {
      p.reassessmentPassed = true;
      p.status = 'mastered';
    }
  }

  return p;
}

// ─── Adaptive Learning Service ────────────────────────────────────────────────

class LearningProfileService {
  // ── Storage helpers ───────────────────────────────────────────────────────

  loadProfile(userId: string): LearningProfile {
    if (typeof window === 'undefined') return createDefaultProfile(userId);
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as LearningProfile;
        if (parsed.userId === userId) return parsed;
      }
    } catch {
      // ignore parse errors
    }
    return createDefaultProfile(userId);
  }

  saveProfile(profile: LearningProfile): void {
    if (typeof window === 'undefined') return;
    try {
      profile.updatedAt = new Date().toISOString();
      localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // ignore quota errors
    }
  }

  loadCaseHistory(): CaseHistoryEntry[] {
    if (typeof window === 'undefined') return [];
    try {
      const raw = localStorage.getItem(CASE_HISTORY_KEY);
      return raw ? (JSON.parse(raw) as CaseHistoryEntry[]) : [];
    } catch {
      return [];
    }
  }

  saveCaseHistory(history: CaseHistoryEntry[]): void {
    if (typeof window === 'undefined') return;
    try {
      // Keep latest 200 entries
      localStorage.setItem(CASE_HISTORY_KEY, JSON.stringify(history.slice(-200)));
    } catch {
      // ignore
    }
  }

  // ── Core update after a case submission ───────────────────────────────────

  recordCaseOutcome({
    userId,
    caseId,
    diseaseId,
    diseaseName,
    difficulty,
    submittedDiagnosisId: submittedDiseaseId,
    isCorrect,
    confidence,
    outcomeCategory,
    score,
    timeTakenSeconds,
    investigationsOrdered,
    correctInvestigationsForDisease,
    firstMentionedDiseaseId,
  }: {
    userId: string;
    caseId: string;
    diseaseId: string;
    diseaseName: string;
    difficulty: string;
    submittedDiagnosisId: string;
    isCorrect: boolean;
    confidence: number;
    outcomeCategory: string;
    score: number;
    timeTakenSeconds: number;
    investigationsOrdered: string[];
    correctInvestigationsForDisease: string[];
    firstMentionedDiseaseId?: string;
  }): { bias: CognitiveBiasType; redFlagsMissed: string[]; critique: string } {
    const profile = this.loadProfile(userId);
    const history = this.loadCaseHistory();
    const previousEntry = history[history.length - 1];

    // Detect bias
    const bias = detectCognitiveBias({
      timeTakenSeconds,
      investigationsOrdered,
      correctInvestigationsForDisease,
      previousDiseaseId: previousEntry?.diseaseId,
      submittedDiseaseId,
      firstMentionedDiseaseId,
      isCorrect,
    });

    // Red flag analysis
    const redFlagsMissed = identifyRedFlagsMissed(diseaseId, investigationsOrdered);

    // Generate critique
    const critique = generateConsultantCritique({
      isCorrect,
      bias,
      redFlagsMissed,
      confidence,
      score,
      diseaseName,
    });

    // ── Update concept mastery ────────────────────────────────────────────
    const existing = profile.conceptMasteries[diseaseId] || {
      conceptId: diseaseId,
      label: diseaseName,
      attempts: 0,
      correctCount: 0,
      lastAttemptDate: '',
      averageConfidence: 0,
      remediationStatus: 'not_started' as RemediationStatus,
      redFlagsMissed: [],
    };

    existing.attempts++;
    if (isCorrect) existing.correctCount++;
    existing.averageConfidence =
      (existing.averageConfidence * (existing.attempts - 1) + confidence) / existing.attempts;
    existing.lastAttemptDate = new Date().toISOString();
    for (const flag of redFlagsMissed) {
      if (!existing.redFlagsMissed.includes(flag)) existing.redFlagsMissed.push(flag);
    }

    // Promote remediation if concept is mastered (>= 3 correct out of last attempts)
    const masteryRate = existing.correctCount / existing.attempts;
    if (masteryRate >= 0.8 && existing.attempts >= 3) {
      existing.remediationStatus = 'mastered';
    } else if (masteryRate < 0.5 && existing.attempts >= 2) {
      existing.remediationStatus =
        existing.remediationStatus === 'not_started' ? 'teaching' : existing.remediationStatus;
    }
    profile.conceptMasteries[diseaseId] = existing;

    // ── Update bias counters ──────────────────────────────────────────────
    if (bias !== 'none') {
      if (bias === 'anchoring') profile.anchoringCount++;
      if (bias === 'premature_closure') profile.prematureClosureCount++;
      profile.biasEvents.push({
        caseId,
        biasType: bias,
        description: critique.split('.')[0] || '',
        date: new Date().toISOString(),
        resolved: false,
      });
    }

    // ── Confidence calibration ────────────────────────────────────────────
    profile.calibrationHistory.push({
      declared: confidence,
      correct: isCorrect,
      overconfident: confidence > 80 && !isCorrect,
      underconfident: confidence < 50 && isCorrect,
      date: new Date().toISOString(),
    });

    // ── Global stats ──────────────────────────────────────────────────────
    profile.totalCasesAttempted++;
    if (isCorrect) profile.totalCorrect++;
    profile.averageScore =
      (profile.averageScore * (profile.totalCasesAttempted - 1) + score) /
      profile.totalCasesAttempted;

    if (isCorrect) {
      profile.currentStreak++;
      profile.longestStreak = Math.max(profile.longestStreak, profile.currentStreak);
    } else {
      profile.currentStreak = 0;
    }

    // Consistency score — simple engagement metric
    const today = new Date().toDateString();
    const lastActive = new Date(profile.lastActiveDate).toDateString();
    if (today !== lastActive) {
      profile.consistencyScore = Math.min(100, profile.consistencyScore + 5);
    }
    profile.lastActiveDate = new Date().toISOString();

    // ── Update remediation pathways ───────────────────────────────────────
    if (!profile.remediationPathways[diseaseId]) {
      profile.remediationPathways[diseaseId] = {
        conceptId: diseaseId,
        status: 'not_started',
        teachingCompleted: false,
        focusedCasesCompleted: 0,
        focusedCasesRequired: 3,
        reassessmentPassed: false,
      };
    }
    profile.remediationPathways[diseaseId] = advanceRemediationPathway(
      profile.remediationPathways[diseaseId],
      { isCorrect }
    );

    // ── Regenerate study plan based on weaknesses ─────────────────────────
    const weakConcepts = this.getWeakConcepts(profile).map(c => c.label);
    profile.weeklyStudyPlan = generateWeeklyStudyPlan(profile.examStage, weakConcepts);

    // ── Persist ───────────────────────────────────────────────────────────
    this.saveProfile(profile);

    const newEntry: CaseHistoryEntry = {
      caseId,
      diseaseId,
      diseaseName,
      difficulty,
      submittedDiagnosisId: submittedDiseaseId,
      isCorrect,
      confidence,
      outcomeCategory,
      score,
      timeTakenSeconds,
      biasDetected: bias,
      redFlagsMissed,
      consultantCritique: critique,
      completedAt: new Date().toISOString(),
    };
    history.push(newEntry);
    this.saveCaseHistory(history);

    return { bias, redFlagsMissed, critique };
  }

  // ── Query helpers ─────────────────────────────────────────────────────────

  getWeakConcepts(profile: LearningProfile, limit = 5): ConceptMastery[] {
    return Object.values(profile.conceptMasteries)
      .filter(c => c.attempts >= 1 && c.correctCount / c.attempts < 0.6)
      .sort((a, b) => a.correctCount / a.attempts - b.correctCount / b.attempts)
      .slice(0, limit);
  }

  getStrongConcepts(profile: LearningProfile, limit = 5): ConceptMastery[] {
    return Object.values(profile.conceptMasteries)
      .filter(c => c.attempts >= 2 && c.correctCount / c.attempts >= 0.8)
      .sort((a, b) => b.correctCount / b.attempts - a.correctCount / a.attempts)
      .slice(0, limit);
  }

  getRecentBiasEvents(profile: LearningProfile, limit = 5): CognitiveBiasEvent[] {
    return [...profile.biasEvents]
      .reverse()
      .slice(0, limit);
  }

  getConfidenceCalibrationStats(profile: LearningProfile): {
    overconfidentRate: number;
    underconfidentRate: number;
    calibratedRate: number;
  } {
    const cal = profile.calibrationHistory;
    if (cal.length === 0) return { overconfidentRate: 0, underconfidentRate: 0, calibratedRate: 100 };

    const overconfident = cal.filter(c => c.overconfident).length;
    const underconfident = cal.filter(c => c.underconfident).length;
    const calibrated = cal.length - overconfident - underconfident;

    return {
      overconfidentRate: Math.round((overconfident / cal.length) * 100),
      underconfidentRate: Math.round((underconfident / cal.length) * 100),
      calibratedRate: Math.round((calibrated / cal.length) * 100),
    };
  }

  getRecommendedCases(profile: LearningProfile): string[] {
    // Recommend diseases the student got wrong most recently
    return this.getWeakConcepts(profile).map(c => c.conceptId);
  }

  getExamReadinessScore(profile: LearningProfile): number {
    if (profile.totalCasesAttempted < 5) return 0;
    const accuracy = profile.totalCorrect / profile.totalCasesAttempted;
    const biasFrequency =
      profile.biasEvents.length / Math.max(1, profile.totalCasesAttempted);
    const rawScore = accuracy * 0.6 + (1 - biasFrequency) * 0.4;
    return Math.round(Math.min(100, rawScore * 100));
  }

  setExamStage(userId: string, stage: ExamStage): void {
    const profile = this.loadProfile(userId);
    profile.examStage = stage;
    this.saveProfile(profile);
  }

  markTeachingComplete(userId: string, diseaseId: string): void {
    const profile = this.loadProfile(userId);
    if (profile.remediationPathways[diseaseId]) {
      profile.remediationPathways[diseaseId].teachingCompleted = true;
      profile.remediationPathways[diseaseId] = advanceRemediationPathway(
        profile.remediationPathways[diseaseId],
        { isCorrect: false }
      );
    }
    this.saveProfile(profile);
  }

  resolveBiasEvent(userId: string, caseId: string): void {
    const profile = this.loadProfile(userId);
    profile.biasEvents = profile.biasEvents.map(e =>
      e.caseId === caseId ? { ...e, resolved: true } : e
    );
    this.saveProfile(profile);
  }
}

// ─── Singleton Export ─────────────────────────────────────────────────────────

export const learningProfileService = new LearningProfileService();
