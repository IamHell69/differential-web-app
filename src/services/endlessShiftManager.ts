import { ClinicalCase, Patient, PatientState, ChatMessage, OrderedInvestigation, DifferentialBoard, ManagementPlan, VitalSigns } from '../types/clinical';
import { EmergencyEvent, VitalsTrend } from '../types/simulation';
import { CASES, DISEASES, PATIENT_NAMES } from '../lib/clinicalData';
import { PROGRESSION_RULES } from '../lib/progression';
import { patientStateMachine } from './patientStateMachine';
import { emergencyEventService } from './emergencyEventService';

export interface BedState {
  bedId: string;
  bedLabel: string;
  patient: Patient | null;
  caseData: ClinicalCase | null;
  chatLog: ChatMessage[];
  performedExams: Record<string, boolean>;
  orderedInvestigations: Record<string, OrderedInvestigation>;
  differentialBoard: DifferentialBoard;
  managementPlan: ManagementPlan;
  activeEmergencies: EmergencyEvent[];
  vitalsHistory: VitalsTrend;
  simTimeElapsed: number;
  waitingTime: number; // in simulation minutes
}

export interface EndlessRun {
  runId: string;
  startTime: string;
  currentShiftTime: number; // in simulation seconds
  patientsManaged: number;
  patientsSaved: number;
  deaths: number;
  complications: number;
  resourcesUsed: {
    bedsUsed: number;
    icuBeds: number;
    credits: number;
  };
  currentDifficulty: number; // 1 to 10 scale
  runStatus: 'active' | 'failed' | 'completed';
  streak: number;
  stability: number; // 0 - 100
  backlog: string[]; // array of caseIds waiting to be admitted
  beds: Record<string, BedState>;
  logs: string[];
  timeline: { time: string; text: string; type: 'info' | 'warning' | 'critical' | 'success' }[];
  seenCaseIds: string[];
  staffWorkload: {
    nurse: number; // %
    resident: number; // %
    consultant: number; // %
  };
  activeEvent: {
    name: string;
    description: string;
    expiresAtSimSeconds: number;
    effect: string;
  } | null;
  averageWaitingTime: number; // minutes
}

const LOCAL_STORAGE_KEY = 'medup_endless_run';

export const endlessShiftManager = {
  // Create a brand new Endless Run state
  createNewRun(): EndlessRun {
    const runId = `endless-run-${Math.random().toString(36).substring(2, 11)}`;
    
    // Seed initial backlog of 3 cases
    const initialBacklog = this.generateNextCases([], 3, 1);

    const beds: Record<string, BedState> = {};
    for (let i = 1; i <= 4; i++) {
      beds[`bed${i}`] = {
        bedId: `bed${i}`,
        bedLabel: `TRAUMA BAY ${i}`,
        patient: null,
        caseData: null,
        chatLog: [],
        performedExams: {},
        orderedInvestigations: {},
        differentialBoard: { entries: {}, workingDiagnosisId: null, notes: '' },
        managementPlan: {
          workingDiagnosisId: null,
          medications: [],
          procedures: [],
          referral: null,
          monitoringOrders: [],
          notes: '',
          submittedDiagnosisId: null,
          submittedAtEpoch: null
        },
        activeEmergencies: [],
        vitalsHistory: { hr: [], spo2: [], rr: [], temp: [], bpSys: [], bpDia: [] },
        simTimeElapsed: 0,
        waitingTime: 0
      };
    }

    const run: EndlessRun = {
      runId,
      startTime: new Date().toISOString(),
      currentShiftTime: 0,
      patientsManaged: 0,
      patientsSaved: 0,
      deaths: 0,
      complications: 0,
      resourcesUsed: {
        bedsUsed: 0,
        icuBeds: 0,
        credits: 1000 // Starting budget
      },
      currentDifficulty: 1,
      runStatus: 'active',
      streak: 0,
      stability: 100,
      backlog: initialBacklog,
      beds,
      logs: ['Endless shift queue scheduler online.', 'Welcome to the clinical endurance challenge.'],
      timeline: [
        { time: '00:00', text: 'Shift Commenced. Admitting initial patients.', type: 'info' }
      ],
      seenCaseIds: [],
      staffWorkload: { nurse: 25, resident: 25, consultant: 20 },
      activeEvent: null,
      averageWaitingTime: 0
    };

    // Auto-admit the first patient from the backlog
    this.admitPatient(run, 'bed1');

    this.saveRun(run);
    return run;
  },

  // Save active run to localStorage
  saveRun(run: EndlessRun): void {
    if (typeof window !== 'undefined') {
      localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(run));
    }
  },

  // Retrieve active run from localStorage
  loadRun(): EndlessRun | null {
    if (typeof window === 'undefined') return null;
    const data = localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!data) return null;
    try {
      return JSON.parse(data) as EndlessRun;
    } catch {
      return null;
    }
  },

  // Delete active run
  clearRun(): void {
    if (typeof window !== 'undefined') {
      localStorage.removeItem(LOCAL_STORAGE_KEY);
    }
  },

  // Procedural Case Sequencer
  generateNextCases(seenIds: string[], count: number, currentDifficulty: number): string[] {
    const pool = CASES;
    if (pool.length === 0) return [];

    // Filter by difficulty based on current run scaling
    // Level 1-2: easy / medium
    // Level 3-5: medium / hard
    // Level >5: hard / expert
    let allowedDiffs: string[] = ['easy', 'medium'];
    if (currentDifficulty >= 6) {
      allowedDiffs = ['hard', 'expert'];
    } else if (currentDifficulty >= 3) {
      allowedDiffs = ['medium', 'hard'];
    }

    let filtered = pool.filter(c => allowedDiffs.includes(c.difficulty));
    if (filtered.length === 0) filtered = pool;

    // Filter out recently seen cases to prevent repetition
    let freshCases = filtered.filter(c => !seenIds.includes(c.id));
    if (freshCases.length === 0) {
      freshCases = filtered; // Reset pool if all seen
    }

    const selected: string[] = [];
    for (let i = 0; i < count; i++) {
      const idx = Math.floor(Math.random() * freshCases.length);
      const caseItem = freshCases[idx];
      selected.push(caseItem.id);
      
      // Prevent duplicates in the same batch
      freshCases = freshCases.filter(c => c.id !== caseItem.id);
      if (freshCases.length === 0) freshCases = filtered;
    }

    return selected;
  },

  // Instantiate and admit a patient into a specific empty bed
  admitPatient(run: EndlessRun, bedId: string): boolean {
    const bed = run.beds[bedId];
    if (!bed || bed.patient !== null) return false; // Bed occupied or invalid

    if (run.backlog.length === 0) {
      // Re-seed backlog
      run.backlog = this.generateNextCases(run.seenCaseIds, 3, run.currentDifficulty);
    }

    const caseId = run.backlog.shift()!;
    const caseData = CASES.find(c => c.id === caseId);
    if (!caseData) return false;

    // Log seen ID
    if (!run.seenCaseIds.includes(caseId)) {
      run.seenCaseIds.push(caseId);
      if (run.seenCaseIds.length > 50) run.seenCaseIds.shift(); // Keep buffer sizes small
    }

    // Instantiate patient details
    const sex = caseData.sex;
    const namesPool = PATIENT_NAMES[sex];
    const patientName = namesPool[Math.floor(Math.random() * namesPool.length)];
    
    // Choose appropriate portrait cohort
    let cohort = 'young';
    if (caseData.age >= 60) cohort = 'elderly';
    else if (caseData.age >= 35) cohort = 'midage';
    const portrait = `${sex.toLowerCase()}-${cohort}-01`;

    const triageText = 
      caseData.difficulty === 'easy' ? 'Stable ward entry' :
      caseData.difficulty === 'medium' ? 'Borderline telemetry signs' :
      caseData.difficulty === 'hard' ? 'High risk cardiac monitor' : 'Immediate ICU resuscitation required';

    const patient: Patient = {
      id: `endless-pat-${Math.random().toString(36).substring(2, 11)}`,
      caseId: caseData.id,
      name: patientName,
      age: caseData.age,
      sex: caseData.sex,
      occupation: caseData.occupation,
      currentState: 'stable',
      portrait,
      status: triageText,
      vitalSigns: { ...caseData.vitalSigns },
      createdTimestamp: new Date().toISOString()
    };

    // Initialize bed state
    run.beds[bedId] = {
      bedId,
      bedLabel: bed.bedLabel,
      patient,
      caseData,
      chatLog: [],
      performedExams: {},
      orderedInvestigations: {},
      differentialBoard: { entries: {}, workingDiagnosisId: null, notes: '' },
      managementPlan: {
        workingDiagnosisId: null,
        medications: [],
        procedures: [],
        referral: null,
        monitoringOrders: [],
        notes: '',
        submittedDiagnosisId: null,
        submittedAtEpoch: null
      },
      activeEmergencies: [],
      vitalsHistory: {
        hr: [caseData.vitalSigns.hr],
        spo2: [caseData.vitalSigns.spo2],
        rr: [caseData.vitalSigns.rr],
        temp: [caseData.vitalSigns.temp],
        bpSys: [parseInt(caseData.vitalSigns.bp.split('/')[0]) || 120],
        bpDia: [parseInt(caseData.vitalSigns.bp.split('/')[1]) || 80]
      },
      simTimeElapsed: 0,
      waitingTime: 0
    };

    run.resourcesUsed.bedsUsed += 1;
    
    // Log admission
    const timeStr = this.formatSimTime(run.currentShiftTime);
    run.logs.push(`[${timeStr}] Admitted ${patient.name} (${caseData.age}${sex[0]}) to ${bed.bedLabel} (Difficulty: ${caseData.difficulty.toUpperCase()}).`);
    run.timeline.push({
      time: timeStr,
      text: `Admitted ${patient.name} to ${bed.bedLabel} for evaluation of ${caseData.chiefComplaint.toLowerCase()}`,
      type: 'info'
    });

    return true;
  },

  // Simulation Time progression loop (seconds increment)
  tick(run: EndlessRun, seconds: number): void {
    if (run.runStatus !== 'active') return;

    run.currentShiftTime += seconds;
    const timeStr = this.formatSimTime(run.currentShiftTime);

    // Dynamic backlog arrival: new patient arrives in the queue periodically based on difficulty
    // Level 1: every 4 minutes (240s)
    // Level 10: every 75 seconds
    const arrivalInterval = Math.max(75, 240 - (run.currentDifficulty * 15));
    if (run.currentShiftTime % arrivalInterval < seconds) {
      const nextId = this.generateNextCases(run.seenCaseIds, 1, run.currentDifficulty)[0];
      if (nextId) {
        run.backlog.push(nextId);
        run.logs.push(`[${timeStr}] New patient arrived in EMS queue. Backlog count: ${run.backlog.length}.`);
        run.timeline.push({
          time: timeStr,
          text: 'New trauma patient queued in admissions',
          type: 'warning'
        });
      }
    }

    // Check backlog limits (Department Overwhelmed failure condition)
    if (run.backlog.length > 5) {
      run.runStatus = 'failed';
      run.logs.push(`[${timeStr}] Department Overwhelmed. Backlog queue exceeded limits.`);
      run.timeline.push({ time: timeStr, text: 'SHIFT SHUTDOWN: Backlog exceeded regulatory capacity', type: 'critical' });
      this.saveRun(run);
      return;
    }

    // Active event updates
    if (run.activeEvent && run.currentShiftTime >= run.activeEvent.expiresAtSimSeconds) {
      run.logs.push(`[${timeStr}] Event Expired: ${run.activeEvent.name}`);
      run.timeline.push({ time: timeStr, text: `Event completed: ${run.activeEvent.name}`, type: 'info' });
      run.activeEvent = null;
    }

    // Trigger rare events periodically (every 8 mins or 480s of shift time)
    if (run.currentShiftTime > 120 && run.currentShiftTime % 480 < seconds) {
      this.triggerRareEvent(run);
    }

    // Dynamic Staff workloads and resources calculated from active beds
    let occupiedBeds = 0;
    let criticalPatients = 0;
    let unstablePatients = 0;

    // Tick each active bed patient
    Object.keys(run.beds).forEach(key => {
      const bed = run.beds[key];
      if (!bed.patient) return;
      
      occupiedBeds++;
      bed.simTimeElapsed += seconds;
      bed.waitingTime += seconds / 60; // in minutes

      const pat = bed.patient;
      const caseData = bed.caseData;
      if (!pat || !caseData) return;

      // Check for delays warning
      if (bed.waitingTime > 45 && bed.waitingTime % 15 < (seconds / 60)) {
        run.stability = Math.max(0, run.stability - 5);
        run.logs.push(`[${timeStr}] ALERT: ${pat.name} in ${bed.bedLabel} has been waiting untreated for over 45 minutes.`);
      }

      // Check progression stages from rule
      const rule = PROGRESSION_RULES.find(r => r.diseaseId === caseData.diseaseId);
      if (rule && pat.currentState !== 'deceased') {
        const elapsedMin = bed.simTimeElapsed / 60;
        
        // Active monitoring benefit slows down time progression by 30%
        const monitoringActive = bed.managementPlan.monitoringOrders.length > 0;
        const speed = monitoringActive ? 0.7 : 1.0;
        const effectiveElapsedMin = elapsedMin * speed;

        const stages = [...rule.stages].sort((a, b) => a.triggerMinutes - b.triggerMinutes);
        let currentStage = stages[0];
        
        for (const stage of stages) {
          if (effectiveElapsedMin >= stage.triggerMinutes) {
            currentStage = stage;
          }
        }

        if (currentStage.state !== pat.currentState) {
          pat.currentState = currentStage.state as PatientState;
          
          // Apply vitals modifications
          const vitals = caseData.vitalSigns;
          const delta = currentStage.vitalsDelta;
          const parseBP = (bpStr: string) => {
            const parts = bpStr.split('/');
            return { sys: parseInt(parts[0], 10) || 120, dia: parseInt(parts[1], 10) || 80 };
          };
          const baseBP = parseBP(vitals.bp);
          const deltaBP = delta.bp ? parseBP(delta.bp) : { sys: 0, dia: 0 };

          pat.vitalSigns = {
            temp: Number((vitals.temp + (delta.temp ?? 0)).toFixed(1)),
            hr: Math.max(0, vitals.hr + (delta.hr ?? 0)),
            bp: `${Math.max(0, baseBP.sys + deltaBP.sys)}/${Math.max(0, baseBP.dia + deltaBP.dia)}`,
            spo2: Math.max(0, Math.min(100, vitals.spo2 + (delta.spo2 ?? 0))),
            rr: Math.max(0, vitals.rr + (delta.rr ?? 0))
          };

          // Log deterioration
          if (pat.currentState === 'deceased') {
            run.deaths += 1;
            run.stability = Math.max(0, run.stability - 30);
            run.logs.push(`[${timeStr}] FATAL: ${pat.name} in ${bed.bedLabel} has expired.`);
            run.timeline.push({ time: timeStr, text: `FATAL: ${pat.name} in ${bed.bedLabel} died of acute progression`, type: 'critical' });
          } else {
            const isEmerg = ['cardiac-arrest', 'respiratory-arrest', 'septic-shock'].includes(pat.currentState);
            if (isEmerg) {
              const newEmergency = emergencyEventService.createEmergency(pat.currentState, bed.simTimeElapsed);
              bed.activeEmergencies.push(newEmergency);
              run.logs.push(`[${timeStr}] CODE ALERT: ${pat.name} in ${bed.bedLabel} entered ${pat.currentState.replace(/-/g, ' ').toUpperCase()}!`);
              run.timeline.push({ time: timeStr, text: `EMERGENCY CODE: ${pat.name} entered ${pat.currentState.replace(/-/g, ' ')}`, type: 'critical' });
            } else {
              run.logs.push(`[${timeStr}] Telemetry Alert: ${pat.name} condition transitioned to ${pat.currentState}.`);
            }
          }
        }

        // Vitals history ring buffer updating
        const sys = parseInt(pat.vitalSigns.bp.split('/')[0]) || 120;
        const dia = parseInt(pat.vitalSigns.bp.split('/')[1]) || 80;
        const trim = <T,>(arr: T[]) => arr.length >= 6 ? arr.slice(1) : [...arr];
        bed.vitalsHistory = {
          hr: [...trim(bed.vitalsHistory.hr), pat.vitalSigns.hr],
          spo2: [...trim(bed.vitalsHistory.spo2), pat.vitalSigns.spo2],
          rr: [...trim(bed.vitalsHistory.rr), pat.vitalSigns.rr],
          temp: [...trim(bed.vitalsHistory.temp), pat.vitalSigns.temp],
          bpSys: [...trim(bed.vitalsHistory.bpSys), sys],
          bpDia: [...trim(bed.vitalsHistory.bpDia), dia]
        };
      }

      // Count metrics
      if (['critical', 'cardiac-arrest', 'respiratory-arrest', 'septic-shock'].includes(pat.currentState)) {
        criticalPatients++;
      } else if (['worsening', 'unstable'].includes(pat.currentState)) {
        unstablePatients++;
      }

      // Lab timers countdown
      Object.keys(bed.orderedInvestigations).forEach(labKey => {
        const lab = bed.orderedInvestigations[labKey];
        if (lab.status === 'pending') {
          // Adjust turnaround time if equipment outage active
          const modifier = (run.activeEvent?.effect === 'labs_delay') ? 2 : 1;
          const elapsed = (run.currentShiftTime - lab.orderedAtEpoch);
          const target = (15 * 60) * modifier; // average 15 mins lab turnaround

          if (elapsed >= target) {
            lab.status = 'completed';
            lab.completedAtEpoch = run.currentShiftTime;
            run.logs.push(`[${timeStr}] Lab results returned for ${pat.name} (Bed ${key.substring(3)}): ${labKey}.`);
          }
        }
      });
    });

    // Update staff pressure workloads
    run.staffWorkload = {
      nurse: Math.min(100, Math.round(20 + (occupiedBeds * 15) + (criticalPatients * 10))),
      resident: Math.min(100, Math.round(15 + (occupiedBeds * 12) + (unstablePatients * 8))),
      consultant: Math.min(100, Math.round(10 + (occupiedBeds * 10) + (criticalPatients * 15)))
    };

    // Calculate stability modifiers
    // Deduct stability if critical patients are active and untreated
    if (criticalPatients > 0) {
      run.stability = Math.max(0, Number((run.stability - (criticalPatients * 0.05 * seconds)).toFixed(2)));
    }

    // Collapse Conditions Checks
    if (run.deaths >= 3) {
      run.runStatus = 'failed';
      run.logs.push(`[${timeStr}] Shift ended: Excessive patient mortality threshold reached.`);
      run.timeline.push({ time: timeStr, text: 'SHIFT CRASH: Mortalities exceeded legal standards', type: 'critical' });
    } else if (run.stability <= 0) {
      run.runStatus = 'failed';
      run.logs.push(`[${timeStr}] Shift ended: Hospital stability indicator collapsed to 0%.`);
      run.timeline.push({ time: timeStr, text: 'SHIFT CRASH: Hospital stability collapsed', type: 'critical' });
    }

    this.saveRun(run);
  },

  // Trigger low-frequency rare events
  triggerRareEvent(run: EndlessRun): void {
    const timeStr = this.formatSimTime(run.currentShiftTime);
    const events = [
      {
        name: 'Mass Casualty Incident',
        description: 'Multi-car collision on the interstate. EMS bringing 3 patients.',
        effect: 'mass_casualty',
        duration: 300 // 5 minutes
      },
      {
        name: 'Critical Equipment Outage',
        description: 'Main clinical pathology analyzer crashed. Labs will take 2x longer to return.',
        effect: 'labs_delay',
        duration: 480 // 8 minutes
      },
      {
        name: 'ICU Capacity Shortage',
        description: 'Hospital ICU is at capacity. Referrals require strict justification and cost +100 credits.',
        effect: 'icu_full',
        duration: 600 // 10 minutes
      },
      {
        name: 'Severe Infectious Outbreak',
        description: 'Local nursing facility reports influenza/pneumonia surge. Admitting high severity respiratory cases.',
        effect: 'outbreak',
        duration: 400
      }
    ];

    const selected = events[Math.floor(Math.random() * events.length)];
    run.activeEvent = {
      name: selected.name,
      description: selected.description,
      expiresAtSimSeconds: run.currentShiftTime + selected.duration,
      effect: selected.effect
    };

    run.logs.push(`[${timeStr}] RARE EVENT TRIGGERED: ${selected.name}. ${selected.description}`);
    run.timeline.push({
      time: timeStr,
      text: `RARE EVENT: ${selected.name}`,
      type: 'warning'
    });

    if (selected.effect === 'mass_casualty') {
      // Add 3 cases to backlog immediately
      const nextBatch = this.generateNextCases(run.seenCaseIds, 3, run.currentDifficulty);
      run.backlog.push(...nextBatch);
    }
  },

  // Submit diagnosis in Endless Mode
  submitBedDiagnosis(run: EndlessRun, bedId: string, diseaseId: string): void {
    const bed = run.beds[bedId];
    if (!bed || !bed.patient || !bed.caseData) return;

    const timeStr = this.formatSimTime(run.currentShiftTime);
    const pat = bed.patient;
    const caseData = bed.caseData;

    const isCorrect = diseaseId === caseData.correctDiagnosisId;
    const isSaved = isCorrect && pat.currentState !== 'deceased';

    if (isSaved) {
      run.patientsSaved += 1;
      run.streak += 1;
      run.currentDifficulty = Math.min(10, Math.floor(run.streak / 2) + 1);
      run.stability = Math.min(100, run.stability + 15);
      
      run.logs.push(`[${timeStr}] SUCCESS: Correctly diagnosed ${pat.name} with ${caseData.title}. Patient discharged.`);
      run.timeline.push({
        time: timeStr,
        text: `SUCCESS: Diagnosed ${pat.name} - ${caseData.title}`,
        type: 'success'
      });
      
      // Earn credits
      run.resourcesUsed.credits += 150 + (run.currentDifficulty * 20);
    } else {
      run.streak = 0;
      run.deaths += 1;
      run.stability = Math.max(0, run.stability - 25);
      run.logs.push(`[${timeStr}] ERROR: Incorrect diagnosis for ${pat.name}. Diagnosis was ${diseaseId}, correct was ${caseData.correctDiagnosisId}.`);
      run.timeline.push({
        time: timeStr,
        text: `FAIL: Misdiagnosed ${pat.name} - submitted ${diseaseId}`,
        type: 'critical'
      });
    }

    run.patientsManaged += 1;
    
    // Check milestones
    this.evaluateMilestones(run);

    // Empty the bed
    bed.patient = null;
    bed.caseData = null;
    run.resourcesUsed.bedsUsed = Math.max(0, run.resourcesUsed.bedsUsed - 1);

    // Try to auto-admit from backlog if beds empty
    this.autoAdmitIfEmpty(run);

    this.saveRun(run);
  },

  evaluateMilestones(run: EndlessRun): void {
    const timeStr = this.formatSimTime(run.currentShiftTime);
    const milestones = [5, 10, 20, 50, 100];
    if (milestones.includes(run.patientsManaged)) {
      run.logs.push(`[${timeStr}] MILESTONE REACHED: Managed ${run.patientsManaged} patients total! Staff morale boosted.`);
      run.timeline.push({ time: timeStr, text: `MILESTONE: Managed ${run.patientsManaged} patients`, type: 'success' });
      run.stability = Math.min(100, run.stability + 10);
    }
  },

  autoAdmitIfEmpty(run: EndlessRun): void {
    Object.keys(run.beds).forEach(key => {
      if (run.beds[key].patient === null && run.backlog.length > 0) {
        this.admitPatient(run, key);
      }
    });
  },

  // Helper to format simulation seconds (HH:MM:SS)
  formatSimTime(seconds: number): string {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    const pad = (n: number) => n.toString().padStart(2, '0');
    return `${pad(hrs)}:${pad(mins)}:${pad(secs)}`;
  }
};
