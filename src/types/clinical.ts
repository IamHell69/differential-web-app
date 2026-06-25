export type ClinicalDifficulty = 'easy' | 'medium' | 'hard' | 'expert';

// Re-exported from simulation.ts for convenience in case definitions
import type { OutcomeCategory } from './simulation';
export type { CaseSeverity, OutcomeCategory } from './simulation';

export type PatientPersonality = 
  | 'Cooperative' 
  | 'Anxious' 
  | 'Angry' 
  | 'Reserved' 
  | 'Confused';

export type HistorianQuality = 
  | 'Excellent Historian' 
  | 'Average Historian' 
  | 'Poor Historian';

export type PatientState = 
  | 'stable' 
  | 'worsening' 
  | 'unstable' 
  | 'critical' 
  | 'cardiac-arrest' 
  | 'respiratory-arrest' 
  | 'septic-shock' 
  | 'deceased' 
  | 'recovered' 
  | 'discharged';

export interface VitalSigns {
  temp: number;      // Celsius
  hr: number;        // bpm
  bp: string;        // mmHg (e.g., "120/80")
  spo2: number;      // %
  rr: number;        // breaths/min
}

export interface Disease {
  id: string;
  name: string;
  description: string;
  category: string;
  typicalSymptoms: string[];
  typicalSigns: string[];
  typicalInvestigations: string[];
  typicalTreatments: string[];
  isEmergency?: boolean;
}

export interface ClinicalCase {
  id: string;
  diseaseId: string;
  title: string;
  difficulty: ClinicalDifficulty;
  age: number;
  sex: 'Male' | 'Female';
  occupation: string;
  personality: PatientPersonality;
  historianQuality: HistorianQuality;
  chiefComplaint: string;
  historySummary: string; // Background details for the physician
  vitalSigns: VitalSigns;
  riskFactors: string[];
  
  // Handcrafted examination findings displayed when searched
  signs: {
    general?: string;
    cardiovascular?: string;
    respiratory?: string;
    gastrointestinal?: string;
    neurological?: string;
  };

  // Handcrafted investigation test library
  investigations: Record<string, CaseInvestigationResult>;

  // Handcrafted treatment outcomes
  treatments: Record<string, {
    correct: boolean;
    consequence?: string;
    outcomeEffect: number; // XP weight or state change increment (e.g., +20 for oxygen in MI)
  }>;

  // Handcrafted procedure outcomes (Defib, intubate, etc.)
  procedures: Record<string, {
    correct: boolean;
    outcomeEffect: number;
    consequence?: string;
  }>;

  surgicalReferralNeeded: boolean;
  correctSurgicalSpecialty?: 'cardiology' | 'general-surgery' | 'neurosurgery';
  correctDiagnosisId: string; // The correct disease ID
  learningObjectives: string[];
  comorbidities: string[];
  historyDetails: PatientHistory;
  examination: ClinicalExamination;
  /** Hidden disease severity — used by the outcome engine. 'mild' | 'moderate' | 'severe' | 'critical' */
  severity: import('./simulation').CaseSeverity;
}

export interface ExamSubSection {
  finding: string;
  abnormal: boolean;
  duration: number; // simulated duration in minutes (e.g. 2 for general, 5 for cardio)
}

export interface GeneralExam {
  appearance: ExamSubSection;
  skin: ExamSubSection;
  extremities: ExamSubSection; // clubbing, edema
  hydration: ExamSubSection;
}

export interface CardiovascularExam {
  inspection: ExamSubSection;
  palpation: ExamSubSection;
  auscultation: ExamSubSection;
  perfusion: ExamSubSection; // JVP, pulses
}

export interface RespiratoryExam {
  inspection: ExamSubSection;
  palpation: ExamSubSection;
  percussion: ExamSubSection;
  auscultation: ExamSubSection;
}

export interface GastrointestinalExam {
  inspection: ExamSubSection;
  palpation: ExamSubSection;
  percussion: ExamSubSection;
  auscultation: ExamSubSection;
}

export interface NeurologicalExam {
  mentalStatus: ExamSubSection;
  cranialNerves: ExamSubSection;
  motor: ExamSubSection;
  sensory: ExamSubSection;
  coordination: ExamSubSection;
}

export interface ClinicalExamination {
  general: GeneralExam;
  cardiovascular: CardiovascularExam;
  respiratory: RespiratoryExam;
  gastrointestinal: GastrointestinalExam;
  neurological: NeurologicalExam;
}

export interface PatientHistory {
  presentIllness: string;
  pastHistory: string;
  medications: string;
  familyHistory: string;
  socialHistory: string;
  lifestyle: string;
  symptomsDetail: string;
}

export interface ChatMessage {
  id: string;
  sender: 'player' | 'patient';
  text: string;
  timestamp: string;
  intent?: string;
}

export interface InterviewAnalytics {
  questionsAsked: number;
  durationSeconds: number;
  categoriesExplored: string[];
  completed: boolean;
}

export interface ExamAnalytics {
  examsPerformed: number;
  sectionsOpened: string[];
  durationSeconds: number;
  examOrder: string[];
}

export interface Patient {
  id: string; // Dynamically generated unique session ID
  caseId: string;
  name: string; // Assigned randomly from names library on load
  age: number;
  sex: 'Male' | 'Female';
  occupation: string;
  currentState: PatientState;
  portrait: string; // SVG ID or placeholder path
  status: string; // Triage status display
  vitalSigns: VitalSigns;
  createdTimestamp: string;
  // Future state parameters can append here (e.g., active treatments, labs ordered)
}

export type InvestigationCategory = 
  | 'blood'
  | 'urine'
  | 'cardiology'
  | 'respiratory'
  | 'gastrointestinal'
  | 'neurology'
  | 'infectious';

export type ResultType = 'numeric' | 'text' | 'imaging' | 'waveform' | 'qualitative' | 'mixed';

export interface InvestigationDefinition {
  id: string;
  name: string;
  category: InvestigationCategory;
  description: string;
  turnaroundTime: number; // in minutes
  cost: number; // in credits
  resultType: ResultType;
  units?: string;
  referenceRange?: string;
}

export interface CaseInvestigationResult {
  value?: string | number;
  report?: string; // Detailed report for imaging, MRI, CT etc.
  abnormal: boolean;
  
  // Specific formatted values
  ecgInterpretation?: string;
  ecgWaveformType?: 'normal' | 'st-elevation' | 'afib' | 'tachycardia' | 'lbbb' | 'st-depression';
  
  urineFindings?: {
    color?: string;
    glucose?: string;
    protein?: string;
    ketones?: string;
    blood?: string;
    nitrite?: 'positive' | 'negative';
    leukocytes?: 'positive' | 'negative';
  };
}

export interface OrderedInvestigation {
  id: string;
  status: 'ordered' | 'pending' | 'completed' | 'reported';
  orderedAtEpoch: number;
  completedAtEpoch: number;
  reviewed: boolean;
}

export interface InvestigationAnalytics {
  testsOrdered: number;
  totalCost: number;
  totalDurationSeconds: number;
  orderSequence: string[];
}

export interface DifferentialEntry {
  diseaseId: string;
  diseaseName: string;
  confidence: number;
  rank: number;
  supportingEvidence: string[];
  contradictingEvidence: string[];
}

export interface DifferentialBoard {
  entries: Record<string, DifferentialEntry>;
  workingDiagnosisId: string | null;
  notes: string;
}

export interface TimelineEvent {
  timestamp: string;
  event: string;
}

export interface ReasoningAnalytics {
  addedCount: number;
  removedCount: number;
  rankChanges: number;
  confidenceChanges: number;
  evidenceLinksCount: number;
  workingDiagnosisChanges: number;
  timeline: TimelineEvent[];
}

export interface PrescribedMedication {
  medicationId: string;
  name: string;
  dosage: string;
  route: string;
  frequency: string;
  prescribedAtEpoch: number;
}

export interface PerformedProcedure {
  procedureId: string;
  name: string;
  status: 'ordered' | 'active' | 'completed';
  orderedAtEpoch: number;
  completedAtEpoch: number;
}

export interface SurgicalReferral {
  specialty: 'cardiology' | 'general-surgery' | 'neurosurgery' | 'cardiothoracic';
  priority: 'routine' | 'urgent' | 'emergent';
  reason: string;
  referredAtEpoch: number;
}

export interface ManagementPlan {
  workingDiagnosisId: string | null;
  medications: PrescribedMedication[];
  procedures: PerformedProcedure[];
  referral: SurgicalReferral | null;
  monitoringOrders: string[];
  notes: string;
  submittedDiagnosisId: string | null;
  submittedAtEpoch: number | null;
}

export interface ManagementAnalytics {
  timeline: TimelineEvent[];
  prescriptionsCount: number;
  proceduresCount: number;
  referralsCount: number;
  diagnosisSubmissionsCount: number;
}

export interface Medication {
  id: string;
  name: string;
  category: string;
  description: string;
  contraindications: string[];
  sideEffects: string[];
}

export interface ClinicalProcedure {
  id: string;
  name: string;
  category: 'emergency' | 'respiratory' | 'cardiac' | 'neurological' | 'general';
  description: string;
}

export interface ProgressionStage {
  state: PatientState;
  triggerMinutes: number; // elapsed simulation minutes to trigger this stage if untreated
  vitalsDelta: Partial<VitalSigns>; // modification to base vitals
  description: string;
}

export interface DiseaseProgressionRule {
  diseaseId: string;
  initialState: PatientState;
  stages: ProgressionStage[];
  criticalInterventions: {
    medications: string[]; // medication IDs
    procedures: string[];  // procedure IDs
    referralSpecialty?: string;
  };
  emergencyResolvers: Record<string, string>; // e.g. { 'cardiac-arrest': 'defibrillation', 'respiratory-arrest': 'intubation' }
}

export interface SimulationAnalytics {
  timeToDiagnosis: number | null;
  timeToTreatment: number | null;
  timeToReferral: number | null;
  timeToImprovement: number | null;
  /** Seconds elapsed at the time each emergency was first triggered */
  emergencyResponseTime: Record<string, number>;
  outcome: OutcomeCategory | null;
  complications: string[];
  /** Count of emergency events that occurred during the case */
  emergenciesEncountered: number;
  /** Count of emergency events that were successfully resolved */
  emergenciesResolved: number;
}
