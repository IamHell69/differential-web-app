'use client';

import React, { createContext, useContext, useState, useEffect, useRef, useCallback } from 'react';
import {
  ClinicalCase, Patient, Disease, ClinicalDifficulty, ChatMessage, InterviewAnalytics,
  ExamAnalytics, OrderedInvestigation, InvestigationAnalytics, DifferentialBoard,
  ReasoningAnalytics, DifferentialEntry, TimelineEvent, ManagementPlan, ManagementAnalytics,
  PrescribedMedication, PerformedProcedure, SurgicalReferral, SimulationAnalytics, VitalSigns,
  PatientState
} from '../types/clinical';
import {
  SimulationTimelineEvent, EmergencyEvent, VitalsTrend, VITALS_TREND_CAPACITY, CaseSeverity,
  OutcomeResult
} from '../types/simulation';
import { clinicalService } from '../services/clinical';
import { authService } from '../services/auth';
import { getClinicalResponse, getLocalResponse, classifyIntent } from '../services/interview';
import { INVESTIGATIONS } from '../lib/investigations';
import { PROGRESSION_RULES } from '../lib/progression';
import { computeInterventionScore } from '../lib/diseaseEffects';
import { patientStateMachine } from '../services/patientStateMachine';
import { emergencyEventService } from '../services/emergencyEventService';
import { outcomeEngine } from '../services/outcomeEngine';
import { useAuth } from './useAuth';
import { UserCompetencies, UserProfile } from '../types';

// ─── Context Interface ─────────────────────────────────────────────────────────

interface ClinicalContextType {
  // Core case data
  activeCase: ClinicalCase | null;
  activePatient: Patient | null;
  activeDisease: Disease | null;
  loading: boolean;
  error: string | null;

  // Interview
  chatLog: ChatMessage[];
  analytics: InterviewAnalytics;

  // Examination
  performedExams: Record<string, boolean>;
  examAnalytics: ExamAnalytics;

  // Investigations
  orderedInvestigations: Record<string, OrderedInvestigation>;
  investigationAnalytics: InvestigationAnalytics;

  // Differential board
  differentialBoard: DifferentialBoard;
  reasoningAnalytics: ReasoningAnalytics;

  // Management
  managementPlan: ManagementPlan;
  managementAnalytics: ManagementAnalytics;

  // ─ Phase 8: Time & Simulation ─
  simTimeElapsed: number;
  effectiveSimTimeElapsed: number;
  isPaused: boolean;
  setIsPaused: (paused: boolean) => void;

  // ─ Phase 8: Emergencies ─
  /** @deprecated Use activeEmergencies instead */
  emergencies: string[];
  activeEmergencies: EmergencyEvent[];

  // ─ Phase 8: Analytics ─
  simulationAnalytics: SimulationAnalytics;

  // ─ Phase 8: Timeline ─
  clinicalTimeline: SimulationTimelineEvent[];

  // ─ Phase 8: Vitals Trend ─
  vitalsHistory: VitalsTrend;

  // ─ Phase 8: Case Severity ─
  caseSeverity: CaseSeverity;

  // ─ Phase 8: Outcome ─
  outcomeResult: OutcomeResult | null;

  // Actions
  loadCase: (caseId: string) => Promise<boolean>;
  loadRandomCase: (difficulty?: ClinicalDifficulty) => Promise<boolean>;
  clearActiveSession: () => void;
  updatePatientState: (state: Patient['currentState']) => void;
  askPatient: (question: string) => Promise<void>;
  exploreCategory: (intent: string, label: string) => Promise<void>;
  performExamination: (category: string, section: string) => void;
  orderInvestigation: (id: string) => void;
  reviewInvestigation: (id: string) => void;
  addDifferential: (diseaseId: string) => void;
  removeDifferential: (diseaseId: string) => void;
  updateConfidence: (diseaseId: string, confidence: number) => void;
  updateRank: (diseaseId: string, newRank: number) => void;
  linkEvidence: (diseaseId: string, evidenceText: string, type: 'support' | 'contradict') => void;
  unlinkEvidence: (diseaseId: string, evidenceText: string, type: 'support' | 'contradict') => void;
  setWorkingDiagnosis: (diseaseId: string | null) => void;
  updateClinicalNotes: (notes: string) => void;
  prescribeMedication: (medicationId: string, name: string, dosage: string, route: string, frequency: string) => void;
  deprescribeMedication: (medicationId: string) => void;
  performProcedure: (procedureId: string, name: string) => void;
  cancelProcedure: (procedureId: string) => void;
  submitSurgicalReferral: (specialty: SurgicalReferral['specialty'], priority: SurgicalReferral['priority'], reason: string) => void;
  cancelSurgicalReferral: () => void;
  toggleMonitoringOrder: (orderId: string) => void;
  updateManagementNotes: (notes: string) => void;
  submitFinalDiagnosis: (diseaseId: string, confidence?: number) => void;
  triggerEmergencyIntervention: (procedureId: string) => void;
  resetSimulation: () => void;
}

const ClinicalContext = createContext<ClinicalContextType | undefined>(undefined);

// ─── Default State Factories ──────────────────────────────────────────────────

const defaultInterviewAnalytics = (): InterviewAnalytics => ({
  questionsAsked: 0, durationSeconds: 0, categoriesExplored: [], completed: false,
});
const defaultExamAnalytics = (): ExamAnalytics => ({
  examsPerformed: 0, sectionsOpened: [], durationSeconds: 0, examOrder: [],
});
const defaultInvAnalytics = (): InvestigationAnalytics => ({
  testsOrdered: 0, totalCost: 0, totalDurationSeconds: 0, orderSequence: [],
});
const defaultDifferentialBoard = (): DifferentialBoard => ({
  entries: {}, workingDiagnosisId: null, notes: '',
});
const defaultReasoningAnalytics = (): ReasoningAnalytics => ({
  addedCount: 0, removedCount: 0, rankChanges: 0, confidenceChanges: 0,
  evidenceLinksCount: 0, workingDiagnosisChanges: 0, timeline: [],
});
const defaultManagementPlan = (): ManagementPlan => ({
  workingDiagnosisId: null, medications: [], procedures: [], referral: null,
  monitoringOrders: [], notes: '', submittedDiagnosisId: null, submittedAtEpoch: null,
});
const defaultManagementAnalytics = (): ManagementAnalytics => ({
  timeline: [], prescriptionsCount: 0, proceduresCount: 0, referralsCount: 0,
  diagnosisSubmissionsCount: 0,
});
const defaultSimAnalytics = (): SimulationAnalytics => ({
  timeToDiagnosis: null, timeToTreatment: null, timeToReferral: null, timeToImprovement: null,
  emergencyResponseTime: {}, outcome: null, complications: [],
  emergenciesEncountered: 0, emergenciesResolved: 0,
});
const defaultVitalsHistory = (): VitalsTrend => ({
  hr: [], spo2: [], rr: [], temp: [], bpSys: [], bpDia: [],
});

function pushVitalsTrend(history: VitalsTrend, vitals: VitalSigns): VitalsTrend {
  const cap = VITALS_TREND_CAPACITY;
  const bpParts = vitals.bp.split('/');
  const sys = parseInt(bpParts[0], 10) || 120;
  const dia = parseInt(bpParts[1], 10) || 80;
  const trim = <T,>(arr: T[]) => arr.length >= cap ? arr.slice(arr.length - cap + 1) : [...arr];
  return {
    hr:    [...trim(history.hr),    vitals.hr],
    spo2:  [...trim(history.spo2),  vitals.spo2],
    rr:    [...trim(history.rr),    vitals.rr],
    temp:  [...trim(history.temp),  vitals.temp],
    bpSys: [...trim(history.bpSys), sys],
    bpDia: [...trim(history.bpDia), dia],
  };
}

// ─── Provider ─────────────────────────────────────────────────────────────────

export const ClinicalProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { gainXP, user, refreshUser } = useAuth();
  const [activeCase,    setActiveCase]    = useState<ClinicalCase | null>(null);
  const [activePatient, setActivePatient] = useState<Patient | null>(null);
  const [activeDisease, setActiveDisease] = useState<Disease | null>(null);
  const [loading,       setLoading]       = useState<boolean>(false);
  const [error,         setError]         = useState<string | null>(null);

  const [chatLog,   setChatLog]   = useState<ChatMessage[]>([]);
  const [analytics, setAnalytics] = useState<InterviewAnalytics>(defaultInterviewAnalytics());

  const [performedExams, setPerformedExams] = useState<Record<string, boolean>>({});
  const [examAnalytics,  setExamAnalytics]  = useState<ExamAnalytics>(defaultExamAnalytics());

  const [orderedInvestigations, setOrderedInvestigations] = useState<Record<string, OrderedInvestigation>>({});
  const [investigationAnalytics, setInvestigationAnalytics] = useState<InvestigationAnalytics>(defaultInvAnalytics());

  const [differentialBoard,   setDifferentialBoard]   = useState<DifferentialBoard>(defaultDifferentialBoard());
  const [reasoningAnalytics,  setReasoningAnalytics]  = useState<ReasoningAnalytics>(defaultReasoningAnalytics());

  const [managementPlan,      setManagementPlan]      = useState<ManagementPlan>(defaultManagementPlan());
  const [managementAnalytics, setManagementAnalytics] = useState<ManagementAnalytics>(defaultManagementAnalytics());

  // Phase 8 state
  const [simTimeElapsed,          setSimTimeElapsed]          = useState<number>(0);
  const [effectiveSimTimeElapsed, setEffectiveSimTimeElapsed] = useState<number>(0);
  const [isPaused,                setIsPaused]                = useState<boolean>(false);
  const [activeEmergencies,       setActiveEmergencies]       = useState<EmergencyEvent[]>([]);
  const [simulationAnalytics,     setSimulationAnalytics]     = useState<SimulationAnalytics>(defaultSimAnalytics());
  const [clinicalTimeline,        setClinicalTimeline]        = useState<SimulationTimelineEvent[]>([]);
  const [vitalsHistory,           setVitalsHistory]           = useState<VitalsTrend>(defaultVitalsHistory());
  const [caseSeverity,            setCaseSeverity]            = useState<CaseSeverity>('moderate');
  const [outcomeResult,           setOutcomeResult]           = useState<OutcomeResult | null>(null);

  // ─ Refs to avoid stale closures in setInterval ─
  const simAnalyticsRef     = useRef<SimulationAnalytics>(defaultSimAnalytics());
  const activePatientRef    = useRef<Patient | null>(null);
  const activeCaseRef       = useRef<ClinicalCase | null>(null);
  const managementPlanRef   = useRef<ManagementPlan>(defaultManagementPlan());
  const activeEmergenciesRef = useRef<EmergencyEvent[]>([]);
  const simTimeElapsedRef   = useRef<number>(0);
  const effTimeElapsedRef   = useRef<number>(0);
  const performedExamsRef = useRef<Record<string, boolean>>({});
  const orderedInvestigationsRef = useRef<Record<string, OrderedInvestigation>>({});
  const differentialBoardRef = useRef<DifferentialBoard>(defaultDifferentialBoard());
  const lastOrderedRealTimeRef = useRef<number>(0);
  const batchMaxTATRef = useRef<number>(0);

  useEffect(() => { simAnalyticsRef.current   = simulationAnalytics; },     [simulationAnalytics]);
  useEffect(() => { activePatientRef.current  = activePatient; },           [activePatient]);
  useEffect(() => { activeCaseRef.current     = activeCase; },              [activeCase]);
  useEffect(() => { managementPlanRef.current = managementPlan; },          [managementPlan]);
  useEffect(() => { activeEmergenciesRef.current = activeEmergencies; },    [activeEmergencies]);
  useEffect(() => { simTimeElapsedRef.current = simTimeElapsed; },          [simTimeElapsed]);
  useEffect(() => { effTimeElapsedRef.current = effectiveSimTimeElapsed; }, [effectiveSimTimeElapsed]);
  useEffect(() => { performedExamsRef.current = performedExams; },          [performedExams]);
  useEffect(() => { orderedInvestigationsRef.current = orderedInvestigations; }, [orderedInvestigations]);
  useEffect(() => { differentialBoardRef.current = differentialBoard; }, [differentialBoard]);

  // ─── Persistence to localStorage ─────────────────────────────────────────

  useEffect(() => { localStorage.setItem('differential_sim_time', simTimeElapsed.toString()); }, [simTimeElapsed]);
  useEffect(() => { localStorage.setItem('differential_effective_sim_time', effectiveSimTimeElapsed.toString()); }, [effectiveSimTimeElapsed]);
  useEffect(() => { localStorage.setItem('differential_active_emergencies', JSON.stringify(activeEmergencies)); }, [activeEmergencies]);
  useEffect(() => { localStorage.setItem('differential_sim_analytics', JSON.stringify(simulationAnalytics)); }, [simulationAnalytics]);
  useEffect(() => { localStorage.setItem('differential_clinical_timeline', JSON.stringify(clinicalTimeline)); }, [clinicalTimeline]);

  // ─── Timeline Helper ──────────────────────────────────────────────────────

  const addTimelineEvent = useCallback((event: Omit<SimulationTimelineEvent, 'id' | 'simTimeSeconds' | 'realTimestamp'>) => {
    const fullEvent: SimulationTimelineEvent = {
      ...event,
      id: `tl-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      simTimeSeconds: simTimeElapsedRef.current,
      realTimestamp: new Date().toISOString(),
    };
    setClinicalTimeline(prev => {
      const updated = [...prev, fullEvent];
      localStorage.setItem('differential_clinical_timeline', JSON.stringify(updated));
      return updated;
    });
  }, []);

  // ─── Vitals Calculator ────────────────────────────────────────────────────

  const calculateVitals = useCallback((base: VitalSigns, delta: Partial<VitalSigns>): VitalSigns => {
    const parseBP = (bpStr: string) => {
      const parts = bpStr.split('/');
      return { sys: parseInt(parts[0], 10) || 120, dia: parseInt(parts[1], 10) || 80 };
    };
    let sysDelta = 0, diaDelta = 0;
    if (delta.bp) {
      const parts = delta.bp.split('/');
      sysDelta = parseInt(parts[0], 10) || 0;
      diaDelta = parseInt(parts[1], 10) || 0;
    }
    const baseBP = parseBP(base.bp);
    const finalSys = Math.max(0, baseBP.sys + sysDelta);
    const finalDia = Math.max(0, baseBP.dia + diaDelta);
    return {
      temp: Number((base.temp + (delta.temp ?? 0)).toFixed(1)),
      hr:   Math.max(0, base.hr + (delta.hr ?? 0)),
      bp:   `${finalSys}/${finalDia}`,
      spo2: Math.max(0, Math.min(100, base.spo2 + (delta.spo2 ?? 0))),
      rr:   Math.max(0, base.rr + (delta.rr ?? 0)),
    };
  }, []);

  // ─── Intervention Score (uses diseaseEffects service) ────────────────────

  const calculateInterventionScore = useCallback((
    plan: ManagementPlan,
    caseData: ClinicalCase | null,
    currentSimSeconds: number
  ): number => {
    if (!caseData) return 0;
    return computeInterventionScore({
      diseaseId: caseData.diseaseId,
      activeMedicationIds: plan.medications.map(m => m.medicationId),
      activeProcedureIds:  plan.procedures.map(p => p.procedureId),
      referralSpecialty:   plan.referral?.specialty ?? null,
      simTimeElapsedSeconds: currentSimSeconds,
    });
  }, []);

  // ─── State Transition Checker ─────────────────────────────────────────────

  const checkStateTransitions = useCallback((
    nextEffTime: number,
    plan: ManagementPlan,
    patient: Patient,
    caseData: ClinicalCase
  ) => {
    const rule = PROGRESSION_RULES.find(r => r.diseaseId === caseData.diseaseId);
    if (!rule) return;

    const monitoringActive = plan.monitoringOrders.length > 0;
    const effectiveMinutes = nextEffTime / 60;
    const monitoringOffset = monitoringActive ? 5 : 0;

    const sortedStages = [...rule.stages].sort((a, b) => a.triggerMinutes - b.triggerMinutes);
    let matchedStage = sortedStages[0];
    for (const stage of sortedStages) {
      const target = Math.max(0, stage.triggerMinutes - monitoringOffset);
      if (effectiveMinutes >= target) matchedStage = stage;
    }

    if (matchedStage.state !== patient.currentState) {
      const newVitals = calculateVitals(caseData.vitalSigns, matchedStage.vitalsDelta);
      const updatedPat: Patient = { ...patient, currentState: matchedStage.state as PatientState, vitalSigns: newVitals };

      setActivePatient(updatedPat);
      localStorage.setItem('differential_active_patient', JSON.stringify(updatedPat));

      // Update vitals history
      setVitalsHistory(prev => pushVitalsTrend(prev, newVitals));

      // Fire emergency event if transitioning to emergency state
      const isEmergency = patientStateMachine.isEmergency(matchedStage.state as PatientState);
      if (isEmergency) {
        const existing = activeEmergenciesRef.current.find(
          e => e.stateKey === matchedStage.state && !e.wasResolved
        );
        if (!existing) {
          const newEmergency = emergencyEventService.createEmergency(
            matchedStage.state,
            simTimeElapsedRef.current
          );
          setActiveEmergencies(prev => {
            const updated = [...prev, newEmergency];
            localStorage.setItem('differential_active_emergencies', JSON.stringify(updated));
            return updated;
          });
          setSimulationAnalytics(prev => ({
            ...prev,
            emergenciesEncountered: prev.emergenciesEncountered + 1,
            emergencyResponseTime: {
              ...prev.emergencyResponseTime,
              [matchedStage.state]: 0,
            },
          }));
          addTimelineEvent({
            category: 'emergency',
            severity: 'critical',
            title: `EMERGENCY: ${matchedStage.state.replace(/-/g, ' ').toUpperCase()}`,
            description: matchedStage.description,
          });
        }
      } else if (matchedStage.state === 'deceased') {
        addTimelineEvent({
          category: 'deterioration',
          severity: 'critical',
          title: 'Patient Deceased',
          description: matchedStage.description,
        });
        setSimulationAnalytics(prev => ({ ...prev, outcome: 'deceased' }));
      } else {
        addTimelineEvent({
          category: 'deterioration',
          severity: ['worsening', 'unstable'].includes(matchedStage.state) ? 'warning' : 'critical',
          title: `Condition Change: ${patientStateMachine.getMetadata(matchedStage.state as PatientState).displayName}`,
          description: matchedStage.description,
        });
      }
    } else {
      // Same state, update vitals only
      const newVitals = calculateVitals(caseData.vitalSigns, matchedStage.vitalsDelta);
      const updatedPat: Patient = { ...patient, vitalSigns: newVitals };
      setActivePatient(updatedPat);
      localStorage.setItem('differential_active_patient', JSON.stringify(updatedPat));
      setVitalsHistory(prev => pushVitalsTrend(prev, newVitals));
    }
  }, [calculateVitals, addTimelineEvent]);

  // ─── Time Jump (action-triggered) ────────────────────────────────────────

  const handleTimeJump = useCallback((seconds: number) => {
    const patient = activePatientRef.current;
    const caseData = activeCaseRef.current;
    if (!patient || patient.currentState === 'deceased') return;

    const plan = managementPlanRef.current;
    const currentSimSec = simTimeElapsedRef.current;
    const interventionScore = calculateInterventionScore(plan, caseData, currentSimSec);
    const monitoringActive = plan.monitoringOrders.length > 0;
    const speedMultiplier  = monitoringActive ? 0.7 : 1.0;

    setSimTimeElapsed(prev => {
      const nextSim = prev + seconds;
      simTimeElapsedRef.current = nextSim;
      return nextSim;
    });

    setEffectiveSimTimeElapsed(prev => {
      const emergencyStates = ['cardiac-arrest', 'respiratory-arrest', 'septic-shock'];
      const inArrest = emergencyStates.includes(patient.currentState);
      let delta = seconds * (1 - interventionScore) * speedMultiplier;
      if (interventionScore >= 0.75 && !inArrest) {
        delta = -seconds * 0.5; // good treatment reverses effective time
      }
      const nextEff = Math.max(0, prev + delta);
      effTimeElapsedRef.current = nextEff;
      if (caseData) checkStateTransitions(nextEff, plan, patient, caseData);
      return nextEff;
    });
  }, [calculateInterventionScore, checkStateTransitions]);

  // ─── Emergency Intervention ───────────────────────────────────────────────

  const triggerEmergencyIntervention = useCallback((procedureId: string) => {
    const patient  = activePatientRef.current;
    const caseData = activeCaseRef.current;
    if (!patient || !caseData) return;

    const currentState = patient.currentState;
    const isValidResolver = emergencyEventService.isValidResolver(caseData.diseaseId, currentState, procedureId);

    if (isValidResolver) {
      // Resolve the emergency
      const rule = PROGRESSION_RULES.find(r => r.diseaseId === caseData.diseaseId);
      const currentStageIndex = rule?.stages.findIndex(s => s.state === currentState) ?? -1;
      let rollbackTime = 0;
      if (currentStageIndex > 0 && rule) {
        rollbackTime = rule.stages[currentStageIndex - 1].triggerMinutes * 60;
      }

      setEffectiveSimTimeElapsed(rollbackTime);
      effTimeElapsedRef.current = rollbackTime;

      const rollbackState: PatientState = 'critical';
      const targetStage = rule?.stages.find(s => s.state === rollbackState) ?? rule?.stages[0];
      const newVitals = (targetStage && caseData)
        ? calculateVitals(caseData.vitalSigns, targetStage.vitalsDelta)
        : patient.vitalSigns;

      const updatedPat: Patient = { ...patient, currentState: rollbackState, vitalSigns: newVitals };
      setActivePatient(updatedPat);
      activePatientRef.current = updatedPat;
      localStorage.setItem('differential_active_patient', JSON.stringify(updatedPat));
      setVitalsHistory(prev => pushVitalsTrend(prev, newVitals));

      // Resolve the matching EmergencyEvent
      setActiveEmergencies(prev => {
        const updated = prev.map(e => {
          if (e.stateKey === currentState && !e.wasResolved) {
            return emergencyEventService.resolveEmergency(e, procedureId, simTimeElapsedRef.current);
          }
          return e;
        });
        localStorage.setItem('differential_active_emergencies', JSON.stringify(updated));
        return updated;
      });

      setSimulationAnalytics(prev => ({
        ...prev,
        emergenciesResolved: prev.emergenciesResolved + 1,
      }));

      addTimelineEvent({
        category: 'emergency',
        severity: 'success',
        title: `Emergency Resolved: ${procedureId.replace(/-/g, ' ')}`,
        description: `${currentState.replace(/-/g, ' ')} successfully managed. Patient stabilised to critical.`,
      });

      // Management timeline
      setManagementAnalytics(prev => ({
        ...prev,
        timeline: [
          ...prev.timeline,
          {
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            event: `SUCCESS: ${procedureId} resolved ${currentState}. Patient resuscitated.`,
          },
        ],
      }));
    } else {
      addTimelineEvent({
        category: 'procedure',
        severity: 'warning',
        title: `Ineffective Intervention: ${procedureId}`,
        description: `${procedureId.replace(/-/g, ' ')} was not the correct emergency intervention for ${currentState.replace(/-/g, ' ')}.`,
      });
      setManagementAnalytics(prev => ({
        ...prev,
        timeline: [
          ...prev.timeline,
          {
            timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
            event: `FAILED: ${procedureId} — ineffective or not indicated for ${currentState}.`,
          },
        ],
      }));
    }
  }, [calculateVitals, addTimelineEvent]);

  // ─── Reset Simulation ─────────────────────────────────────────────────────

  const resetSimulation = useCallback(() => {
    const c = activeCaseRef.current;
    if (!c) return;

    // Reset patient
    const initialPat = clinicalService.instantiatePatient(c);
    setActivePatient(initialPat);
    activePatientRef.current = initialPat;
    localStorage.setItem('differential_active_patient', JSON.stringify(initialPat));

    // Clear session progress but keep the case active
    setChatLog([]);
    setPerformedExams({});
    setAnalytics(defaultInterviewAnalytics());
    setExamAnalytics(defaultExamAnalytics());
    setOrderedInvestigations({});
    setInvestigationAnalytics(defaultInvAnalytics());
    setDifferentialBoard(defaultDifferentialBoard());
    setReasoningAnalytics(defaultReasoningAnalytics());
    
    const plan = defaultManagementPlan();
    setManagementPlan(plan);
    managementPlanRef.current = plan;
    localStorage.setItem('differential_management_plan', JSON.stringify(plan));

    setManagementAnalytics(defaultManagementAnalytics());
    setSimTimeElapsed(0);
    setEffectiveSimTimeElapsed(0);
    simTimeElapsedRef.current = 0;
    effTimeElapsedRef.current = 0;
    lastOrderedRealTimeRef.current = 0;
    batchMaxTATRef.current = 0;
    setIsPaused(false);
    setActiveEmergencies([]);
    activeEmergenciesRef.current = [];
    
    const simAnalytics = defaultSimAnalytics();
    setSimulationAnalytics(simAnalytics);
    simAnalyticsRef.current = simAnalytics;
    
    setClinicalTimeline([]);
    setVitalsHistory(defaultVitalsHistory());
    setOutcomeResult(null);
    setError(null);
    
    // Save to local storage
    localStorage.setItem('differential_chat_log', JSON.stringify([]));
    localStorage.setItem('differential_performed_exams', JSON.stringify({}));
    localStorage.setItem('differential_analytics', JSON.stringify(defaultInterviewAnalytics()));
    localStorage.setItem('differential_exam_analytics', JSON.stringify(defaultExamAnalytics()));
    localStorage.setItem('differential_ordered_investigations', JSON.stringify({}));
    localStorage.setItem('differential_investigation_analytics', JSON.stringify(defaultInvAnalytics()));
    localStorage.setItem('differential_board', JSON.stringify(defaultDifferentialBoard()));
    localStorage.setItem('differential_reasoning_analytics', JSON.stringify(defaultReasoningAnalytics()));
    localStorage.setItem('differential_management_analytics', JSON.stringify(defaultManagementAnalytics()));
    localStorage.setItem('differential_active_emergencies', JSON.stringify([]));
    localStorage.setItem('differential_sim_analytics', JSON.stringify(simAnalytics));
    localStorage.setItem('differential_clinical_timeline', JSON.stringify([]));
  }, []);

  // ─── Simulation Tick Loop ─────────────────────────────────────────────────

  useEffect(() => {
    const patient  = activePatientRef.current;
    const caseData = activeCaseRef.current;

    if (!patient || isPaused || patientStateMachine.isTerminal(patient.currentState) || managementPlan.submittedDiagnosisId !== null) return;

    const interval = setInterval(() => {
      const currentPatient  = activePatientRef.current;
      const currentCase     = activeCaseRef.current;
      const currentPlan     = managementPlanRef.current;
      const currentAnalytics = simAnalyticsRef.current;

      if (!currentPatient || !currentCase) return;
      if (patientStateMachine.isTerminal(currentPatient.currentState)) return;

      const TICK = 5; // seconds
      const interventionScore = calculateInterventionScore(currentPlan, currentCase, simTimeElapsedRef.current);
      const monitoringActive  = currentPlan.monitoringOrders.length > 0;
      const speedMultiplier   = monitoringActive ? 0.7 : 1.0;

      const nextSimSec = simTimeElapsedRef.current + TICK;
      const limit = (currentCase.difficulty === 'hard' || currentCase.difficulty === 'expert') ? 1800 : 1200;
      if (nextSimSec >= limit) {
        clearInterval(interval);
        simTimeElapsedRef.current = limit;
        setSimTimeElapsed(limit);
        
        const diseaseObj = clinicalService.getDiseaseById(currentCase.diseaseId);
        const isEmergency = diseaseObj?.isEmergency || ['mi', 'stroke', 'sepsis', 'dka', 'anaphylaxis'].includes(currentCase.diseaseId);
        
        if (isEmergency) {
          const deadPat: Patient = {
            ...currentPatient,
            currentState: 'deceased',
            vitalSigns: {
              temp: 36.5,
              hr: 0,
              bp: '0/0',
              spo2: 0,
              rr: 0
            }
          };
          setActivePatient(deadPat);
          activePatientRef.current = deadPat;
          localStorage.setItem('differential_active_patient', JSON.stringify(deadPat));
          
          submitFinalDiagnosis(differentialBoardRef.current.workingDiagnosisId || 'unknown_timeout', 0);
          alert('Emergency Timeout Alert: The patient has deteriorated and expired before a definitive diagnosis was submitted. Case closed.');
        } else {
          const dischargedPat: Patient = {
            ...currentPatient,
            currentState: 'discharged'
          };
          setActivePatient(dischargedPat);
          activePatientRef.current = dischargedPat;
          localStorage.setItem('differential_active_patient', JSON.stringify(dischargedPat));
          
          submitFinalDiagnosis(differentialBoardRef.current.workingDiagnosisId || 'unknown_timeout', 0);
          alert('Timeout Alert: The patient grew frustrated waiting and has left the facility before a definitive diagnosis was submitted. Case closed.');
        }
        return;
      }

      simTimeElapsedRef.current = nextSimSec;
      setSimTimeElapsed(nextSimSec);

      const emergencyStates = ['cardiac-arrest', 'respiratory-arrest', 'septic-shock'];
      const inArrest = emergencyStates.includes(currentPatient.currentState);
      let effDelta = TICK * (1 - interventionScore) * speedMultiplier;
      if (interventionScore >= 0.75 && !inArrest) {
        effDelta = -TICK * 0.5;
      }
      const nextEffSec = Math.max(0, effTimeElapsedRef.current + effDelta);
      effTimeElapsedRef.current = nextEffSec;
      setEffectiveSimTimeElapsed(nextEffSec);

      checkStateTransitions(nextEffSec, currentPlan, currentPatient, currentCase);

      // ─ Arrest timeout check (uses ref — no stale closure) ─
      if (inArrest) {
        setSimulationAnalytics(prev => {
          const nextLatency = { ...prev.emergencyResponseTime };
          if (nextLatency[currentPatient.currentState] !== undefined) {
            nextLatency[currentPatient.currentState] += TICK;
          }
          const latency = nextLatency[currentPatient.currentState] ?? 0;
          const deathTimeout = emergencyEventService.getDeathTimeout(currentPatient.currentState);

          if (latency >= deathTimeout) {
            // Patient dies
            const rule = PROGRESSION_RULES.find(r => r.diseaseId === currentCase.diseaseId);
            const deceasedStage = rule?.stages.find(s => s.state === 'deceased');
            const newVitals = deceasedStage ? calculateVitals(currentCase.vitalSigns, deceasedStage.vitalsDelta) : currentPatient.vitalSigns;
            const deadPat: Patient = { ...currentPatient, currentState: 'deceased', vitalSigns: newVitals };
            setActivePatient(deadPat);
            activePatientRef.current = deadPat;
            localStorage.setItem('differential_active_patient', JSON.stringify(deadPat));
            return { ...prev, emergencyResponseTime: nextLatency, outcome: 'deceased' };
          }

          return { ...prev, emergencyResponseTime: nextLatency };
        });
      }

      // ─ Track analytics thresholds ─
      setSimulationAnalytics(prev => {
        let updated = { ...prev };
        const hasCorrectTreatment = interventionScore > 0;
        if (hasCorrectTreatment && prev.timeToTreatment === null) {
          updated.timeToTreatment = nextSimSec;
        }
        const rule = PROGRESSION_RULES.find(r => r.diseaseId === currentCase.diseaseId);
        const referredCorrectly = rule?.criticalInterventions.referralSpecialty &&
          currentPlan.referral?.specialty === rule.criticalInterventions.referralSpecialty;
        if (referredCorrectly && prev.timeToReferral === null) {
          updated.timeToReferral = nextSimSec;
        }
        if (interventionScore >= 0.75 && prev.timeToImprovement === null) {
          updated.timeToImprovement = nextSimSec;
        }
        return updated;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isPaused, managementPlan.submittedDiagnosisId, calculateInterventionScore, checkStateTransitions, calculateVitals]);

  // ─── Interview Duration Timer ─────────────────────────────────────────────

  useEffect(() => {
    if (!activePatient || analytics.completed) return;
    const interval = setInterval(() => {
      setAnalytics(prev => {
        const updated = { ...prev, durationSeconds: prev.durationSeconds + 1 };
        localStorage.setItem('differential_analytics', JSON.stringify(updated));
        return updated;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [activePatient, analytics.completed]);

  // ─── Exam Duration Timer ──────────────────────────────────────────────────

  useEffect(() => {
    if (!activePatient) return;
    const interval = setInterval(() => {
      setExamAnalytics(prev => {
        const updated = { ...prev, durationSeconds: prev.durationSeconds + 1 };
        localStorage.setItem('differential_exam_analytics', JSON.stringify(updated));
        return updated;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [activePatient]);

  // ─── Session Persistence (hydrate from localStorage) ─────────────────────

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const savedCaseId = localStorage.getItem('differential_active_case_id');
    const savedPatientStr = localStorage.getItem('differential_active_patient');
    if (!savedCaseId || !savedPatientStr) return;

    setLoading(true);
    try {
      const clinicalCase = clinicalService.getCaseById(savedCaseId);
      if (!clinicalCase) throw new Error('Case not found');
      const disease = clinicalService.getDiseaseById(clinicalCase.diseaseId);
      const patient = JSON.parse(savedPatientStr) as Patient;

      setActiveCase(clinicalCase);
      setActiveDisease(disease);
      setActivePatient(patient);
      activeCaseRef.current    = clinicalCase;
      activePatientRef.current = patient;
      setCaseSeverity((clinicalCase as any).severity ?? 'moderate');

      const tryLoad = <T,>(key: string, setter: (v: T) => void) => {
        const raw = localStorage.getItem(key);
        if (raw) { try { setter(JSON.parse(raw)); } catch {} }
      };

      tryLoad<ChatMessage[]>('differential_chat_log', setChatLog);
      tryLoad<InterviewAnalytics>('differential_analytics', v => { setAnalytics(v); });
      tryLoad<Record<string, boolean>>('differential_performed_exams', setPerformedExams);
      tryLoad<ExamAnalytics>('differential_exam_analytics', setExamAnalytics);
      tryLoad<Record<string, OrderedInvestigation>>('differential_ordered_investigations', setOrderedInvestigations);
      tryLoad<InvestigationAnalytics>('differential_investigation_analytics', setInvestigationAnalytics);
      tryLoad<DifferentialBoard>('differential_board', setDifferentialBoard);
      tryLoad<ReasoningAnalytics>('differential_reasoning_analytics', setReasoningAnalytics);
      tryLoad<ManagementPlan>('differential_management_plan', v => { setManagementPlan(v); managementPlanRef.current = v; });
      tryLoad<ManagementAnalytics>('differential_management_analytics', setManagementAnalytics);
      tryLoad<EmergencyEvent[]>('differential_active_emergencies', v => { setActiveEmergencies(v); activeEmergenciesRef.current = v; });
      tryLoad<SimulationAnalytics>('differential_sim_analytics', v => { setSimulationAnalytics(v); simAnalyticsRef.current = v; });
      tryLoad<SimulationTimelineEvent[]>('differential_clinical_timeline', setClinicalTimeline);

      const savedSim = localStorage.getItem('differential_sim_time');
      if (savedSim) { const n = parseInt(savedSim, 10); setSimTimeElapsed(n); simTimeElapsedRef.current = n; }
      const savedEff = localStorage.getItem('differential_effective_sim_time');
      if (savedEff) { const n = parseInt(savedEff, 10); setEffectiveSimTimeElapsed(n); effTimeElapsedRef.current = n; }
    } catch (err) {
      console.error('[ClinicalContext] Error reloading session:', err);
      localStorage.removeItem('differential_active_case_id');
      localStorage.removeItem('differential_active_patient');
    } finally {
      setLoading(false);
    }
  }, []);

  // ─── Load Case / Load Random ──────────────────────────────────────────────

  const initializeSession = useCallback((clinicalCase: ClinicalCase) => {
    const disease = clinicalService.getDiseaseById(clinicalCase.diseaseId);
    const patient = clinicalService.instantiatePatient(clinicalCase);
    const severity: CaseSeverity = (clinicalCase as any).severity ?? 'moderate';

    setActiveCase(clinicalCase);
    setActiveDisease(disease);
    setActivePatient(patient);
    activeCaseRef.current    = clinicalCase;
    activePatientRef.current = patient;
    setCaseSeverity(severity);
    setChatLog([]);
    setPerformedExams({});
    setAnalytics(defaultInterviewAnalytics());
    setExamAnalytics(defaultExamAnalytics());
    setOrderedInvestigations({});
    setInvestigationAnalytics(defaultInvAnalytics());
    setDifferentialBoard(defaultDifferentialBoard());
    setReasoningAnalytics(defaultReasoningAnalytics());

    const plan = defaultManagementPlan();
    setManagementPlan(plan);
    managementPlanRef.current = plan;
    setManagementAnalytics(defaultManagementAnalytics());

    setSimTimeElapsed(0);
    setEffectiveSimTimeElapsed(0);
    simTimeElapsedRef.current = 0;
    effTimeElapsedRef.current = 0;
    lastOrderedRealTimeRef.current = 0;
    batchMaxTATRef.current = 0;
    setIsPaused(false);
    setActiveEmergencies([]);
    activeEmergenciesRef.current = [];

    const simAnalytics = defaultSimAnalytics();
    setSimulationAnalytics(simAnalytics);
    simAnalyticsRef.current = simAnalytics;
    setClinicalTimeline([]);
    setVitalsHistory(defaultVitalsHistory());
    setOutcomeResult(null);

    // Persist
    localStorage.setItem('differential_active_case_id', clinicalCase.id);
    localStorage.setItem('differential_active_patient', JSON.stringify(patient));
    localStorage.setItem('differential_chat_log', JSON.stringify([]));
    localStorage.setItem('differential_analytics', JSON.stringify(defaultInterviewAnalytics()));
    localStorage.setItem('differential_performed_exams', JSON.stringify({}));
    localStorage.setItem('differential_exam_analytics', JSON.stringify(defaultExamAnalytics()));
    localStorage.setItem('differential_sim_time', '0');
    localStorage.setItem('differential_effective_sim_time', '0');
    localStorage.setItem('differential_active_emergencies', JSON.stringify([]));
    localStorage.setItem('differential_sim_analytics', JSON.stringify(simAnalytics));
    localStorage.setItem('differential_ordered_investigations', JSON.stringify({}));
    localStorage.setItem('differential_investigation_analytics', JSON.stringify(defaultInvAnalytics()));
    localStorage.setItem('differential_board', JSON.stringify(defaultDifferentialBoard()));
    localStorage.setItem('differential_reasoning_analytics', JSON.stringify(defaultReasoningAnalytics()));
    localStorage.setItem('differential_management_plan', JSON.stringify(plan));
    localStorage.setItem('differential_management_analytics', JSON.stringify(defaultManagementAnalytics()));
    localStorage.setItem('differential_clinical_timeline', JSON.stringify([]));
  }, []);

  const loadCase = useCallback(async (caseId: string): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const clinicalCase = clinicalService.getCaseById(caseId);
      if (!clinicalCase) { setError(`Case "${caseId}" not found.`); setLoading(false); return false; }
      initializeSession(clinicalCase);
      setLoading(false);
      return true;
    } catch (err: any) {
      setError(err.message || 'Unexpected error loading case.');
      setLoading(false);
      return false;
    }
  }, [initializeSession]);

  const loadRandomCase = useCallback(async (difficulty?: ClinicalDifficulty): Promise<boolean> => {
    setLoading(true);
    setError(null);
    try {
      const clinicalCase = clinicalService.getRandomCase(difficulty);
      if (!clinicalCase) { setError('No matching cases found.'); setLoading(false); return false; }
      initializeSession(clinicalCase);
      setLoading(false);
      return true;
    } catch (err: any) {
      setError(err.message || 'Unexpected error loading case.');
      setLoading(false);
      return false;
    }
  }, [initializeSession]);

  const clearActiveSession = useCallback(() => {
    setActiveCase(null); setActivePatient(null); setActiveDisease(null);
    activeCaseRef.current = null; activePatientRef.current = null;
    setChatLog([]); setPerformedExams({});
    setAnalytics(defaultInterviewAnalytics());
    setExamAnalytics(defaultExamAnalytics());
    setOrderedInvestigations({});
    setInvestigationAnalytics(defaultInvAnalytics());
    setDifferentialBoard(defaultDifferentialBoard());
    setReasoningAnalytics(defaultReasoningAnalytics());
    const plan = defaultManagementPlan();
    setManagementPlan(plan); managementPlanRef.current = plan;
    setManagementAnalytics(defaultManagementAnalytics());
    setSimTimeElapsed(0); setEffectiveSimTimeElapsed(0);
    simTimeElapsedRef.current = 0; effTimeElapsedRef.current = 0;
    lastOrderedRealTimeRef.current = 0;
    batchMaxTATRef.current = 0;
    setIsPaused(false);
    setActiveEmergencies([]); activeEmergenciesRef.current = [];
    const simAnalytics = defaultSimAnalytics();
    setSimulationAnalytics(simAnalytics); simAnalyticsRef.current = simAnalytics;
    setClinicalTimeline([]); setVitalsHistory(defaultVitalsHistory());
    setOutcomeResult(null);
    setError(null);

    const keys = [
      'differential_active_case_id','differential_active_patient','differential_chat_log',
      'differential_analytics','differential_performed_exams','differential_exam_analytics',
      'differential_sim_time','differential_effective_sim_time','differential_active_emergencies',
      'differential_sim_analytics','differential_ordered_investigations',
      'differential_investigation_analytics','differential_board','differential_reasoning_analytics',
      'differential_management_plan','differential_management_analytics','differential_clinical_timeline',
    ];
    keys.forEach(k => localStorage.removeItem(k));
  }, []);

  const updatePatientState = useCallback((state: Patient['currentState']) => {
    if (!activePatientRef.current) return;
    const updated: Patient = { ...activePatientRef.current, currentState: state };
    setActivePatient(updated);
    activePatientRef.current = updated;
    localStorage.setItem('differential_active_patient', JSON.stringify(updated));
  }, []);

  // ─── Interview Actions ────────────────────────────────────────────────────

  const askPatient = useCallback(async (question: string) => {
    const caseData = activeCaseRef.current;
    const patient  = activePatientRef.current;
    if (!caseData || !patient) return;
    handleTimeJump(30);

    const userMsg: ChatMessage = {
      id: `msg-usr-${Date.now()}`,
      sender: 'player',
      text: question,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    setChatLog(prev => { const u = [...prev, userMsg]; localStorage.setItem('differential_chat_log', JSON.stringify(u)); return u; });

    const intent = classifyIntent(question);
    let prevMatchCount = 0;
    setChatLog(prev => { prevMatchCount = prev.filter(m => m.sender === 'player' && classifyIntent(m.text) === intent).length; return prev; });

    const { text, intent: matchedIntent } = await getClinicalResponse(question, caseData, patient.name, prevMatchCount);
    const patMsg: ChatMessage = {
      id: `msg-pat-${Date.now()}`,
      sender: 'patient',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      intent: matchedIntent,
    };

    setChatLog(prev => {
      const final = [...prev, patMsg];
      localStorage.setItem('differential_chat_log', JSON.stringify(final));
      const isCompleted = final.filter(m => m.sender === 'patient').length >= 5;
      const updated: InterviewAnalytics = { ...analytics, questionsAsked: analytics.questionsAsked + 1, completed: isCompleted };
      setAnalytics(updated);
      localStorage.setItem('differential_analytics', JSON.stringify(updated));
      return final;
    });

    addTimelineEvent({
      category: 'interview',
      severity: 'info',
      title: 'History Question',
      description: question.length > 80 ? question.slice(0, 80) + '…' : question,
    });
  }, [handleTimeJump, analytics, addTimelineEvent]);

  const exploreCategory = useCallback(async (intent: string, label: string) => {
    const caseData = activeCaseRef.current;
    const patient  = activePatientRef.current;
    if (!caseData || !patient) return;
    handleTimeJump(30);

    const userMsg: ChatMessage = {
      id: `msg-usr-${Date.now()}`,
      sender: 'player',
      text: `Can you tell me about your ${label.toLowerCase()}?`,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      intent,
    };
    setChatLog(prev => { const u = [...prev, userMsg]; localStorage.setItem('differential_chat_log', JSON.stringify(u)); return u; });

    let prevMatchCount = 0;
    setChatLog(prev => { prevMatchCount = prev.filter(m => m.intent === intent).length; return prev; });

    const text = getLocalResponse(intent, caseData, caseData.personality, caseData.historianQuality, prevMatchCount);
    const patMsg: ChatMessage = {
      id: `msg-pat-${Date.now()}`,
      sender: 'patient',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      intent,
    };

    setChatLog(prev => {
      const final = [...prev, patMsg];
      localStorage.setItem('differential_chat_log', JSON.stringify(final));
      const newCats = analytics.categoriesExplored.includes(intent)
        ? analytics.categoriesExplored : [...analytics.categoriesExplored, intent];
      const isCompleted = final.filter(m => m.sender === 'patient').length >= 5;
      const updated: InterviewAnalytics = { ...analytics, questionsAsked: analytics.questionsAsked + 1, categoriesExplored: newCats, completed: isCompleted };
      setAnalytics(updated);
      localStorage.setItem('differential_analytics', JSON.stringify(updated));
      return final;
    });

    addTimelineEvent({ category: 'interview', severity: 'info', title: `Explored: ${label}`, description: `Category review: ${intent}` });
  }, [handleTimeJump, analytics, addTimelineEvent]);

  // ─── Examination Actions ──────────────────────────────────────────────────

  const performExamination = useCallback((category: string, section: string) => {
    const key = `${category}.${section}`;
    if (performedExams[key]) return;

    let durationSeconds = 300;
    const caseData = activeCaseRef.current;
    if (caseData) {
      const catData = caseData.examination[category as keyof typeof caseData.examination];
      if (catData) {
        const secData = (catData as any)[section];
        if (secData?.duration) durationSeconds = secData.duration * 60;
      }
    }
    handleTimeJump(durationSeconds);

    setPerformedExams(prev => {
      const updated = { ...prev, [key]: true };
      localStorage.setItem('differential_performed_exams', JSON.stringify(updated));
      return updated;
    });
    setExamAnalytics(prev => {
      const updatedSecs = prev.sectionsOpened.includes(category) ? prev.sectionsOpened : [...prev.sectionsOpened, category];
      const updated: ExamAnalytics = { ...prev, examsPerformed: prev.examsPerformed + 1, sectionsOpened: updatedSecs, examOrder: [...prev.examOrder, key] };
      localStorage.setItem('differential_exam_analytics', JSON.stringify(updated));
      return updated;
    });
    addTimelineEvent({
      category: 'examination',
      severity: 'info',
      title: `${category.charAt(0).toUpperCase() + category.slice(1)} Examination`,
      description: `Performed: ${section.replace(/([A-Z])/g, ' $1').trim()} (${Math.round(durationSeconds / 60)} min)`,
    });
  }, [performedExams, handleTimeJump, addTimelineEvent]);

  // ─── Investigation Actions ────────────────────────────────────────────────

  const orderInvestigation = useCallback((id: string) => {
    const caseData = activeCaseRef.current;
    if (!caseData || orderedInvestigations[id]) return;
    const definition = INVESTIGATIONS.find(t => t.id === id);
    if (!definition) return;

    const now = Date.now();
    let timeJumpSeconds = 0;
    if (now - lastOrderedRealTimeRef.current < 3000) {
      const deltaTAT = definition.turnaroundTime - batchMaxTATRef.current;
      if (deltaTAT > 0) {
        timeJumpSeconds = deltaTAT * 60;
        batchMaxTATRef.current = definition.turnaroundTime;
      }
    } else {
      batchMaxTATRef.current = definition.turnaroundTime;
      timeJumpSeconds = definition.turnaroundTime * 60;
    }
    lastOrderedRealTimeRef.current = now;

    if (timeJumpSeconds > 0) {
      handleTimeJump(timeJumpSeconds);
    }
    const initial: OrderedInvestigation = {
      id, status: 'ordered', orderedAtEpoch: analytics.durationSeconds,
      completedAtEpoch: analytics.durationSeconds, reviewed: false,
    };
    setOrderedInvestigations(prev => {
      const updated = { ...prev, [id]: initial };
      localStorage.setItem('differential_ordered_investigations', JSON.stringify(updated));
      return updated;
    });
    setTimeout(() => {
      setOrderedInvestigations(prev => {
        if (!prev[id]) return prev;
        const updated = { ...prev, [id]: { ...prev[id], status: 'completed' as const, completedAtEpoch: analytics.durationSeconds + 1 } };
        localStorage.setItem('differential_ordered_investigations', JSON.stringify(updated));
        return updated;
      });
    }, 400);
    setInvestigationAnalytics(prev => {
      const updated = { ...prev, testsOrdered: prev.testsOrdered + 1, totalCost: prev.totalCost + definition.cost, totalDurationSeconds: prev.totalDurationSeconds + definition.turnaroundTime * 60, orderSequence: [...prev.orderSequence, id] };
      localStorage.setItem('differential_investigation_analytics', JSON.stringify(updated));
      return updated;
    });
    addTimelineEvent({
      category: 'investigation',
      severity: 'info',
      title: `Ordered: ${definition.name}`,
      description: `TAT: ${definition.turnaroundTime >= 60 ? `${definition.turnaroundTime / 60}h` : `${definition.turnaroundTime}m`}`,
    });
  }, [orderedInvestigations, analytics.durationSeconds, handleTimeJump, addTimelineEvent]);

  const reviewInvestigation = useCallback((id: string) => {
    if (!orderedInvestigations[id]) return;
    setOrderedInvestigations(prev => {
      if (!prev[id] || prev[id].status !== 'completed') return prev;
      const updated = { ...prev, [id]: { ...prev[id], status: 'reported' as const, reviewed: true } };
      localStorage.setItem('differential_ordered_investigations', JSON.stringify(updated));
      return updated;
    });
  }, [orderedInvestigations]);

  // ─── Differential Board Actions ───────────────────────────────────────────

  const addDifferential = useCallback((diseaseId: string) => {
    const disease = clinicalService.getDiseaseById(diseaseId);
    if (!disease) return;
    setDifferentialBoard(prev => {
      if (prev.entries[diseaseId]) return prev;
      const newEntry: DifferentialEntry = { diseaseId, diseaseName: disease.name, confidence: 50, rank: Object.keys(prev.entries).length + 1, supportingEvidence: [], contradictingEvidence: [] };
      const updated = { ...prev, entries: { ...prev.entries, [diseaseId]: newEntry } };
      localStorage.setItem('differential_board', JSON.stringify(updated));
      return updated;
    });
    setReasoningAnalytics(prev => {
      const tl: TimelineEvent = { timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), event: `Added differential: ${disease.name}` };
      const updated = { ...prev, addedCount: prev.addedCount + 1, timeline: [...prev.timeline, tl] };
      localStorage.setItem('differential_reasoning_analytics', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const removeDifferential = useCallback((diseaseId: string) => {
    const disease = clinicalService.getDiseaseById(diseaseId);
    setDifferentialBoard(prev => {
      if (!prev.entries[diseaseId]) return prev;
      const { [diseaseId]: _, ...rest } = prev.entries;
      const sorted = Object.values(rest).sort((a, b) => a.rank - b.rank);
      const reRanked: Record<string, DifferentialEntry> = {};
      sorted.forEach((e, i) => { reRanked[e.diseaseId] = { ...e, rank: i + 1 }; });
      const updated = { ...prev, entries: reRanked, workingDiagnosisId: prev.workingDiagnosisId === diseaseId ? null : prev.workingDiagnosisId };
      localStorage.setItem('differential_board', JSON.stringify(updated));
      return updated;
    });
    setReasoningAnalytics(prev => {
      const tl: TimelineEvent = { timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), event: `Removed differential: ${disease?.name ?? diseaseId}` };
      const updated = { ...prev, removedCount: prev.removedCount + 1, timeline: [...prev.timeline, tl] };
      localStorage.setItem('differential_reasoning_analytics', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const updateConfidence = useCallback((diseaseId: string, confidence: number) => {
    setDifferentialBoard(prev => {
      if (!prev.entries[diseaseId]) return prev;
      const updated = { ...prev, entries: { ...prev.entries, [diseaseId]: { ...prev.entries[diseaseId], confidence } } };
      localStorage.setItem('differential_board', JSON.stringify(updated));
      return updated;
    });
    setReasoningAnalytics(prev => {
      const disease = clinicalService.getDiseaseById(diseaseId);
      const tl: TimelineEvent = { timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), event: `Updated confidence for ${disease?.name ?? diseaseId} to ${confidence}%` };
      const updated = { ...prev, confidenceChanges: prev.confidenceChanges + 1, timeline: [...prev.timeline, tl] };
      localStorage.setItem('differential_reasoning_analytics', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const updateRank = useCallback((diseaseId: string, newRank: number) => {
    setDifferentialBoard(prev => {
      const list = Object.values(prev.entries).sort((a, b) => a.rank - b.rank);
      const entry = prev.entries[diseaseId];
      if (!entry) return prev;
      const target = Math.max(1, Math.min(newRank, list.length));
      if (entry.rank === target) return prev;
      const remaining = list.filter(e => e.diseaseId !== diseaseId);
      remaining.splice(target - 1, 0, entry);
      const updatedEntries: Record<string, DifferentialEntry> = {};
      remaining.forEach((e, i) => { updatedEntries[e.diseaseId] = { ...e, rank: i + 1 }; });
      const updated = { ...prev, entries: updatedEntries };
      localStorage.setItem('differential_board', JSON.stringify(updated));
      return updated;
    });
    setReasoningAnalytics(prev => {
      const disease = clinicalService.getDiseaseById(diseaseId);
      const tl: TimelineEvent = { timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), event: `Reordered rank of ${disease?.name ?? diseaseId} to ${newRank}` };
      const updated = { ...prev, rankChanges: prev.rankChanges + 1, timeline: [...prev.timeline, tl] };
      localStorage.setItem('differential_reasoning_analytics', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const linkEvidence = useCallback((diseaseId: string, evidenceText: string, type: 'support' | 'contradict') => {
    setDifferentialBoard(prev => {
      const entry = prev.entries[diseaseId];
      if (!entry) return prev;
      const sup = [...entry.supportingEvidence];
      const con = [...entry.contradictingEvidence];
      if (type === 'support') { if (sup.includes(evidenceText)) return prev; sup.push(evidenceText); const i = con.indexOf(evidenceText); if (i > -1) con.splice(i, 1); }
      else { if (con.includes(evidenceText)) return prev; con.push(evidenceText); const i = sup.indexOf(evidenceText); if (i > -1) sup.splice(i, 1); }
      const updated = { ...prev, entries: { ...prev.entries, [diseaseId]: { ...entry, supportingEvidence: sup, contradictingEvidence: con } } };
      localStorage.setItem('differential_board', JSON.stringify(updated));
      return updated;
    });
    setReasoningAnalytics(prev => {
      const disease = clinicalService.getDiseaseById(diseaseId);
      const short = evidenceText.length > 40 ? evidenceText.slice(0, 40) + '…' : evidenceText;
      const tl: TimelineEvent = { timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), event: `Linked ${type}ing evidence to ${disease?.name ?? diseaseId}: "${short}"` };
      const updated = { ...prev, evidenceLinksCount: prev.evidenceLinksCount + 1, timeline: [...prev.timeline, tl] };
      localStorage.setItem('differential_reasoning_analytics', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const unlinkEvidence = useCallback((diseaseId: string, evidenceText: string, type: 'support' | 'contradict') => {
    setDifferentialBoard(prev => {
      const entry = prev.entries[diseaseId];
      if (!entry) return prev;
      const sup = [...entry.supportingEvidence];
      const con = [...entry.contradictingEvidence];
      if (type === 'support') { const i = sup.indexOf(evidenceText); if (i > -1) sup.splice(i, 1); }
      else { const i = con.indexOf(evidenceText); if (i > -1) con.splice(i, 1); }
      const updated = { ...prev, entries: { ...prev.entries, [diseaseId]: { ...entry, supportingEvidence: sup, contradictingEvidence: con } } };
      localStorage.setItem('differential_board', JSON.stringify(updated));
      return updated;
    });
    setReasoningAnalytics(prev => {
      const tl: TimelineEvent = { timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), event: `Unlinked ${type}ing evidence` };
      const updated = { ...prev, timeline: [...prev.timeline, tl] };
      localStorage.setItem('differential_reasoning_analytics', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const setWorkingDiagnosis = useCallback((diseaseId: string | null) => {
    setDifferentialBoard(prev => {
      const updated = { ...prev, workingDiagnosisId: diseaseId };
      localStorage.setItem('differential_board', JSON.stringify(updated));
      return updated;
    });
    setReasoningAnalytics(prev => {
      const name = diseaseId ? (clinicalService.getDiseaseById(diseaseId)?.name ?? diseaseId) : 'None';
      const tl: TimelineEvent = { timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), event: `Selected working diagnosis: ${name}` };
      const updated = { ...prev, workingDiagnosisChanges: prev.workingDiagnosisChanges + 1, timeline: [...prev.timeline, tl] };
      localStorage.setItem('differential_reasoning_analytics', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const updateClinicalNotes = useCallback((notes: string) => {
    setDifferentialBoard(prev => {
      const updated = { ...prev, notes };
      localStorage.setItem('differential_board', JSON.stringify(updated));
      return updated;
    });
  }, []);

  // ─── Management Actions ───────────────────────────────────────────────────

  const prescribeMedication = useCallback((medicationId: string, name: string, dosage: string, route: string, frequency: string) => {
    handleTimeJump(120);
    setManagementPlan(prev => {
      if (prev.medications.some(m => m.medicationId === medicationId)) return prev;
      const newMed: PrescribedMedication = { medicationId, name, dosage, route, frequency, prescribedAtEpoch: analytics.durationSeconds };
      const updated = { ...prev, medications: [...prev.medications, newMed] };
      managementPlanRef.current = updated;
      localStorage.setItem('differential_management_plan', JSON.stringify(updated));
      return updated;
    });
    setManagementAnalytics(prev => {
      const tl: TimelineEvent = { timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), event: `Prescribed ${name} (${dosage} ${route} ${frequency})` };
      const updated = { ...prev, prescriptionsCount: prev.prescriptionsCount + 1, timeline: [...prev.timeline, tl] };
      localStorage.setItem('differential_management_analytics', JSON.stringify(updated));
      return updated;
    });
    addTimelineEvent({ category: 'medication', severity: 'info', title: `Prescribed: ${name}`, description: `${dosage} ${route} ${frequency}` });
  }, [handleTimeJump, analytics.durationSeconds, addTimelineEvent]);

  const deprescribeMedication = useCallback((medicationId: string) => {
    let name = medicationId;
    setManagementPlan(prev => {
      const med = prev.medications.find(m => m.medicationId === medicationId);
      if (med) name = med.name;
      const updated = { ...prev, medications: prev.medications.filter(m => m.medicationId !== medicationId) };
      managementPlanRef.current = updated;
      localStorage.setItem('differential_management_plan', JSON.stringify(updated));
      return updated;
    });
    setManagementAnalytics(prev => {
      const tl: TimelineEvent = { timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), event: `Discontinued medication: ${name}` };
      const updated = { ...prev, timeline: [...prev.timeline, tl] };
      localStorage.setItem('differential_management_analytics', JSON.stringify(updated));
      return updated;
    });
    addTimelineEvent({ category: 'medication', severity: 'warning', title: `Discontinued: ${name}`, description: 'Medication removed from active list' });
  }, [addTimelineEvent]);

  const performProcedure = useCallback((procedureId: string, name: string) => {
    handleTimeJump(120);
    triggerEmergencyIntervention(procedureId);
    setManagementPlan(prev => {
      if (prev.procedures.some(p => p.procedureId === procedureId)) return prev;
      const newProc: PerformedProcedure = { procedureId, name, status: 'completed', orderedAtEpoch: analytics.durationSeconds, completedAtEpoch: analytics.durationSeconds };
      const updated = { ...prev, procedures: [...prev.procedures, newProc] };
      managementPlanRef.current = updated;
      localStorage.setItem('differential_management_plan', JSON.stringify(updated));
      return updated;
    });
    setManagementAnalytics(prev => {
      const tl: TimelineEvent = { timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), event: `Performed procedure: ${name}` };
      const updated = { ...prev, proceduresCount: prev.proceduresCount + 1, timeline: [...prev.timeline, tl] };
      localStorage.setItem('differential_management_analytics', JSON.stringify(updated));
      return updated;
    });
    addTimelineEvent({ category: 'procedure', severity: 'info', title: `Procedure: ${name}`, description: 'Procedure performed and recorded' });
  }, [handleTimeJump, triggerEmergencyIntervention, analytics.durationSeconds, addTimelineEvent]);

  const cancelProcedure = useCallback((procedureId: string) => {
    let name = procedureId;
    setManagementPlan(prev => {
      const proc = prev.procedures.find(p => p.procedureId === procedureId);
      if (proc) name = proc.name;
      const updated = { ...prev, procedures: prev.procedures.filter(p => p.procedureId !== procedureId) };
      managementPlanRef.current = updated;
      localStorage.setItem('differential_management_plan', JSON.stringify(updated));
      return updated;
    });
    setManagementAnalytics(prev => {
      const tl: TimelineEvent = { timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), event: `Reversed procedure: ${name}` };
      const updated = { ...prev, timeline: [...prev.timeline, tl] };
      localStorage.setItem('differential_management_analytics', JSON.stringify(updated));
      return updated;
    });
  }, []);

  const submitSurgicalReferral = useCallback((specialty: SurgicalReferral['specialty'], priority: SurgicalReferral['priority'], reason: string) => {
    handleTimeJump(600);
    const formatted = specialty.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    setManagementPlan(prev => {
      const newRef: SurgicalReferral = { specialty, priority, reason, referredAtEpoch: analytics.durationSeconds };
      const updated = { ...prev, referral: newRef };
      managementPlanRef.current = updated;
      localStorage.setItem('differential_management_plan', JSON.stringify(updated));
      return updated;
    });
    setManagementAnalytics(prev => {
      const tl: TimelineEvent = { timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), event: `Submitted ${priority} referral to ${formatted}` };
      const updated = { ...prev, referralsCount: prev.referralsCount + 1, timeline: [...prev.timeline, tl] };
      localStorage.setItem('differential_management_analytics', JSON.stringify(updated));
      return updated;
    });
    addTimelineEvent({ category: 'referral', severity: priority === 'emergent' ? 'critical' : 'info', title: `${priority.toUpperCase()} Referral: ${formatted}`, description: reason.length > 60 ? reason.slice(0, 60) + '…' : reason });
  }, [handleTimeJump, analytics.durationSeconds, addTimelineEvent]);

  const cancelSurgicalReferral = useCallback(() => {
    let specialtyStr = '';
    setManagementPlan(prev => {
      if (prev.referral) specialtyStr = prev.referral.specialty;
      const updated = { ...prev, referral: null };
      managementPlanRef.current = updated;
      localStorage.setItem('differential_management_plan', JSON.stringify(updated));
      return updated;
    });
    if (specialtyStr) {
      setManagementAnalytics(prev => {
        const tl: TimelineEvent = { timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), event: `Cancelled referral to ${specialtyStr}` };
        const updated = { ...prev, timeline: [...prev.timeline, tl] };
        localStorage.setItem('differential_management_analytics', JSON.stringify(updated));
        return updated;
      });
    }
  }, []);

  const toggleMonitoringOrder = useCallback((orderId: string) => {
    const formatted = orderId.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
    let isNowActive = false;
    setManagementPlan(prev => {
      const active = prev.monitoringOrders.includes(orderId);
      const updatedOrders = active ? prev.monitoringOrders.filter(o => o !== orderId) : [...prev.monitoringOrders, orderId];
      isNowActive = !active;
      const updated = { ...prev, monitoringOrders: updatedOrders };
      managementPlanRef.current = updated;
      localStorage.setItem('differential_management_plan', JSON.stringify(updated));
      return updated;
    });
    setManagementAnalytics(prev => {
      const tl: TimelineEvent = { timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), event: `${isNowActive ? 'Started' : 'Discontinued'} monitoring: ${formatted}` };
      const updated = { ...prev, timeline: [...prev.timeline, tl] };
      localStorage.setItem('differential_management_analytics', JSON.stringify(updated));
      return updated;
    });
    addTimelineEvent({
      category: 'monitoring',
      severity: 'info',
      title: `${isNowActive ? 'Monitoring Started' : 'Monitoring Stopped'}: ${formatted}`,
      description: isNowActive ? 'Active monitoring will improve early warning detection.' : 'Monitoring discontinued.',
    });
  }, [addTimelineEvent]);

  const updateManagementNotes = useCallback((notes: string) => {
    setManagementPlan(prev => {
      const updated = { ...prev, notes };
      managementPlanRef.current = updated;
      localStorage.setItem('differential_management_plan', JSON.stringify(updated));
      return updated;
    });
  }, []);

  // ─── Final Diagnosis Submission ───────────────────────────────────────────

  const submitFinalDiagnosis = useCallback((diseaseId: string, confidence = 85) => {
    const caseData = activeCaseRef.current;
    const patient  = activePatientRef.current;
    const plan     = managementPlanRef.current;
    const simTime  = simTimeElapsedRef.current;
    const emergencies = activeEmergenciesRef.current;
    const disease  = clinicalService.getDiseaseById(diseaseId);
    const diseaseName = disease?.name ?? diseaseId;

    const isCorrect   = diseaseId === caseData?.correctDiagnosisId;
    const wasDeceased = patient?.currentState === 'deceased';
    const intScore    = calculateInterventionScore(plan, caseData, simTime);

    const resolved  = emergencies.filter(e => e.wasResolved).length;
    const encountered = emergencies.length;

    // Run outcome engine
    const factors = {
      diagnosisCorrect:         isCorrect,
      interventionScore:        intScore,
      timeToDiagnosisSeconds:   simTime,
      timeToTreatmentSeconds:   simAnalyticsRef.current.timeToTreatment,
      timeToReferralSeconds:    simAnalyticsRef.current.timeToReferral,
      emergenciesEncountered:   encountered,
      emergenciesResolved:      resolved,
      caseSeverity:             caseSeverity,
      wasDeceased:              wasDeceased,
      monitoringWasActive:      plan.monitoringOrders.length > 0,
      complications:            simAnalyticsRef.current.complications,
      diseaseId:                caseData?.diseaseId || '',
      medicationIds:            plan.medications.map(m => m.medicationId),
      procedureIds:             plan.procedures.map(p => p.procedureId),
      referralSpecialty:        plan.referral?.specialty || null,
      performedExamsList:       Object.keys(performedExamsRef.current || {}),
      orderedInvestigationsList: Object.keys(orderedInvestigationsRef.current || {}),
    };
    const result = outcomeEngine.calculateOutcome(factors);
    setOutcomeResult(result);

    setSimulationAnalytics(prev => {
      const updated: SimulationAnalytics = {
        ...prev,
        timeToDiagnosis:       simTime,
        outcome:               result.category,
        complications:         result.complications,
        emergenciesEncountered: encountered,
        emergenciesResolved:   resolved,
      };
      localStorage.setItem('differential_sim_analytics', JSON.stringify(updated));
      return updated;
    });

    setManagementPlan(prev => {
      const updated = { ...prev, submittedDiagnosisId: diseaseId, submittedAtEpoch: analytics.durationSeconds };
      managementPlanRef.current = updated;
      localStorage.setItem('differential_management_plan', JSON.stringify(updated));
      return updated;
    });

    setManagementAnalytics(prev => {
      const tl: TimelineEvent = { timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }), event: `Submitted Final Diagnosis: ${diseaseName}` };
      const updated = { ...prev, diagnosisSubmissionsCount: prev.diagnosisSubmissionsCount + 1, timeline: [...prev.timeline, tl] };
      localStorage.setItem('differential_management_analytics', JSON.stringify(updated));
      return updated;
    });

    addTimelineEvent({
      category: 'diagnosis',
      severity: isCorrect ? 'success' : 'critical',
      title: `Final Diagnosis: ${diseaseName}`,
      description: isCorrect ? 'Correct diagnosis submitted. Case closed.' : `Incorrect. Correct answer: ${caseData?.correctDiagnosisId ?? '—'}`,
    });

    const totalInvestigationCost = Object.keys(orderedInvestigationsRef.current).reduce((acc, testId) => {
      const testDef = INVESTIGATIONS.find(t => t.id === testId);
      return acc + (testDef?.cost ?? 0);
    }, 0);

    if (totalInvestigationCost > 2000) {
      addTimelineEvent({
        category: 'investigation',
        severity: 'warning',
        title: 'Over-spending Penalty',
        description: `Total investigation cost of ₹${totalInvestigationCost} exceeded the ₹2000 limit. 50 XP deducted.`,
      });
    }

    // Progression & Career updates
    if (user) {
      (async () => {
        try {
          const scores = result.scores || {
            overallScore: 0,
            diagnosisScore: 0,
            treatmentScore: 0,
            timingScore: 0,
            grade: 'F' as const
          };

          // Calculate XP Earned
          let isCorrectSystem = false;
          if (!isCorrect && caseData) {
            const correctDisease = clinicalService.getDiseaseById(caseData.correctDiagnosisId);
            if (correctDisease && disease && correctDisease.category === disease.category) {
              isCorrectSystem = true;
            }
          }

          let baseXP = 0;
          if (isCorrect) {
            baseXP += 100;
            if (scores.grade === 'A+') baseXP += 150;
            else if (scores.grade === 'A') baseXP += 100;
            else if (scores.grade === 'B') baseXP += 50;
            else if (scores.grade === 'C') baseXP += 20;

            if (simTime < 600) baseXP += 50; // Speed bonus
          } else if (isCorrectSystem) {
            baseXP += 40; // Partial system match
          } else {
            baseXP += 10; // Try XP
          }

          const diffMultiplier = 
            caseSeverity === 'critical' ? 3 :
            caseSeverity === 'severe' ? 2 :
            caseSeverity === 'moderate' ? 1.5 : 1;

          let xpEarned = Math.round(baseXP * diffMultiplier);
          if (totalInvestigationCost > 2000) {
            xpEarned = xpEarned - 50;
          }
          const newXP = Math.max(0, user.xp + xpEarned);

          // Helper to calculate rank based on XP
          const calculateNewRank = (xp: number) => {
            if (xp >= 50000) return 'Senior Consultant';
            if (xp >= 20000) return 'Consultant';
            if (xp >= 10000) return 'Chief Resident';
            if (xp >= 5000) return 'Senior Resident';
            if (xp >= 2000) return 'Junior Resident';
            if (xp >= 500) return 'Intern';
            return 'Medical Student';
          };
          const newRank = calculateNewRank(newXP);

          // Update Competencies
          const updatedCompetencies = { ...user.competencies };
          
          // Match category
          const categoryString = disease?.category ?? '';
          const compKeysMap: Record<string, keyof UserCompetencies> = {
            'Cardiology': 'cardiology',
            'Respiratory': 'respiratory',
            'Gastroenterology': 'gastroenterology',
            'Neurology': 'neurology',
            'Endocrinology': 'endocrinology',
          };
          const activeCompKey = compKeysMap[categoryString];

          const compGain = isCorrect ? 100 : 10;
          if (activeCompKey && updatedCompetencies[activeCompKey]) {
            const comp = updatedCompetencies[activeCompKey];
            const newCompXp = comp.xp + compGain;
            updatedCompetencies[activeCompKey] = {
              level: Math.floor(Math.sqrt(newCompXp / 100)) + 1,
              xp: newCompXp,
              casesCompleted: comp.casesCompleted + 1,
            };
          }

          // Diagnostics Competency
          if (updatedCompetencies.diagnostics) {
            const newDiagXp = updatedCompetencies.diagnostics.xp + (isCorrect ? 50 : 5);
            updatedCompetencies.diagnostics = {
              level: Math.floor(Math.sqrt(newDiagXp / 100)) + 1,
              xp: newDiagXp,
              casesCompleted: updatedCompetencies.diagnostics.casesCompleted + 1,
            };
          }

          // Clinical Reasoning Competency
          if (updatedCompetencies.clinicalReasoning) {
            const newReasXp = updatedCompetencies.clinicalReasoning.xp + (isCorrect ? 50 : 5);
            updatedCompetencies.clinicalReasoning = {
              level: Math.floor(Math.sqrt(newReasXp / 100)) + 1,
              xp: newReasXp,
              casesCompleted: updatedCompetencies.clinicalReasoning.casesCompleted + 1,
            };
          }

          // Pharmacology Competency
          if (updatedCompetencies.pharmacology && plan.medications.length > 0) {
            const newPharmXp = updatedCompetencies.pharmacology.xp + (intScore >= 0.7 ? 40 : 10);
            updatedCompetencies.pharmacology = {
              level: Math.floor(Math.sqrt(newPharmXp / 100)) + 1,
              xp: newPharmXp,
              casesCompleted: updatedCompetencies.pharmacology.casesCompleted + 1,
            };
          }

          // Procedures Competency
          if (updatedCompetencies.procedures && plan.procedures.length > 0) {
            const newProcXp = updatedCompetencies.procedures.xp + (intScore >= 0.7 ? 40 : 10);
            updatedCompetencies.procedures = {
              level: Math.floor(Math.sqrt(newProcXp / 100)) + 1,
              xp: newProcXp,
              casesCompleted: updatedCompetencies.procedures.casesCompleted + 1,
            };
          }

          // Emergency Medicine Competency
          if (updatedCompetencies.emergencyMedicine && encountered > 0) {
            const newEmergXp = updatedCompetencies.emergencyMedicine.xp + (resolved === encountered ? 50 : 10);
            updatedCompetencies.emergencyMedicine = {
              level: Math.floor(Math.sqrt(newEmergXp / 100)) + 1,
              xp: newEmergXp,
              casesCompleted: updatedCompetencies.emergencyMedicine.casesCompleted + 1,
            };
          }

          // Update Achievements
          const updatedAchievements = [...user.achievements];
          const unlockAchievement = (id: string) => {
            if (!updatedAchievements.includes(id)) {
              updatedAchievements.push(id);
              if (typeof window !== 'undefined') {
                window.dispatchEvent(new CustomEvent('achievementUnlocked', { detail: { id } }));
              }
            }
          };

          const isSaved = isCorrect && !wasDeceased;
          if (isSaved) unlockAchievement('first_saved');
          if (scores.overallScore >= 95) unlockAchievement('perfect_shift');
          if (isCorrect && scores.timingScore >= 90) unlockAchievement('diagnostic_master');
          if (scores.treatmentScore >= 90 && encountered > 0) unlockAchievement('code_blue');

          // Endless Shift Achievements
          if (isSaved && (caseData?.difficulty === 'hard' || caseData?.difficulty === 'expert')) {
            unlockAchievement('endless_admittance');
            
            const currentStreak = (user.statistics.currentStreak || 0) + 1;
            if (currentStreak >= 3) unlockAchievement('endless_streak_3');
            if (currentStreak >= 5) unlockAchievement('endless_streak_5');
            if (scores.overallScore >= 90 && caseData?.difficulty === 'expert') {
              unlockAchievement('endless_perfect');
            }
          }

          // Update Statistics
          const oldStats = user.statistics;
          const currentStreakVal = isSaved && (caseData?.difficulty === 'hard' || caseData?.difficulty === 'expert')
            ? (oldStats.currentStreak || 0) + 1
            : 0;
          const longestStreakVal = Math.max(oldStats.longestStreak || 0, currentStreakVal);

          const totalSolved = oldStats.casesCompleted + 1;
          const averageScoreVal = Math.round(((oldStats.averageScore || 0) * oldStats.casesCompleted + scores.overallScore) / totalSolved);

          const updatedStatistics = {
            ...oldStats,
            casesAttempted: oldStats.casesAttempted + 1,
            casesCompleted: totalSolved,
            patientsSaved: isSaved ? oldStats.patientsSaved + 1 : oldStats.patientsSaved,
            patientsDeceased: !isSaved ? oldStats.patientsDeceased + 1 : oldStats.patientsDeceased,
            patientsDeteriorated: result.complications.length > 0 ? oldStats.patientsDeteriorated + 1 : oldStats.patientsDeteriorated,
            correctDiagnosesCount: isCorrect ? oldStats.correctDiagnosesCount + 1 : oldStats.correctDiagnosesCount,
            perfectShiftsCount: scores.overallScore >= 95 ? oldStats.perfectShiftsCount + 1 : oldStats.perfectShiftsCount,
            totalTimeSpentSeconds: oldStats.totalTimeSpentSeconds + simTime,
            currentStreak: currentStreakVal,
            longestStreak: longestStreakVal,
            averageScore: averageScoreVal,
          };

          const updatedProfile: UserProfile = {
            ...user,
            xp: newXP,
            rank: newRank,
            competencies: updatedCompetencies,
            achievements: updatedAchievements,
            statistics: updatedStatistics,
          };

          await authService.updateProfile(updatedProfile);
          await refreshUser();
        } catch (err) {
          console.error('[ClinicalContext] Failed to update user career profile:', err);
        }
      })();
    }
  }, [calculateInterventionScore, caseSeverity, analytics.durationSeconds, addTimelineEvent, user, refreshUser]);

  // ─── Derived backward-compat value ───────────────────────────────────────

  const emergencies = activeEmergencies
    .filter(e => !e.wasResolved)
    .map(e => e.stateKey);

  // ─── Context Value ────────────────────────────────────────────────────────

  return (
    <ClinicalContext.Provider
      value={{
        activeCase, activePatient, activeDisease, loading, error,
        chatLog, analytics,
        performedExams, examAnalytics,
        orderedInvestigations, investigationAnalytics,
        differentialBoard, reasoningAnalytics,
        managementPlan, managementAnalytics,
        simTimeElapsed, effectiveSimTimeElapsed, isPaused, setIsPaused,
        emergencies, activeEmergencies,
        simulationAnalytics, clinicalTimeline, vitalsHistory, caseSeverity, outcomeResult,
        loadCase, loadRandomCase, clearActiveSession,
        updatePatientState,
        askPatient, exploreCategory,
        performExamination,
        orderInvestigation, reviewInvestigation,
        addDifferential, removeDifferential, updateConfidence, updateRank,
        linkEvidence, unlinkEvidence, setWorkingDiagnosis, updateClinicalNotes,
        prescribeMedication, deprescribeMedication,
        performProcedure, cancelProcedure,
        submitSurgicalReferral, cancelSurgicalReferral,
        toggleMonitoringOrder, updateManagementNotes,
        submitFinalDiagnosis,
        triggerEmergencyIntervention,
        resetSimulation,
      }}
    >
      {children}
    </ClinicalContext.Provider>
  );
};

export const useClinical = () => {
  const context = useContext(ClinicalContext);
  if (context === undefined) throw new Error('useClinical must be used within a ClinicalProvider');
  return context;
};

export default useClinical;
