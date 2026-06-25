import { DISEASES, CASES, PATIENT_NAMES } from '../lib/clinicalData';
import { ClinicalCase, Disease, Patient, ClinicalDifficulty, PatientState } from '../types/clinical';

export const clinicalService = {
  // Retrieve all seeded diseases
  getDiseases(): Disease[] {
    return DISEASES;
  },

  // Retrieve a specific disease template
  getDiseaseById(id: string): Disease | null {
    return DISEASES.find(d => d.id === id) || null;
  },

  // Retrieve all cases
  getCases(): ClinicalCase[] {
    return CASES;
  },

  // Retrieve a specific case template
  getCaseById(id: string): ClinicalCase | null {
    return CASES.find(c => c.id === id) || null;
  },

  // Fetch cases filtered by difficulty
  getCasesByDifficulty(difficulty: ClinicalDifficulty): ClinicalCase[] {
    return CASES.filter(c => c.difficulty === difficulty);
  },

  // Fetch cases filtered by specialty category (Cardiology, Respiratory, etc.)
  getCasesByCategory(category: string): ClinicalCase[] {
    const diseaseIds = DISEASES.filter(d => d.category.toLowerCase() === category.toLowerCase()).map(d => d.id);
    return CASES.filter(c => diseaseIds.includes(c.diseaseId));
  },

  // Fetch a random case, optionally filtered by difficulty
  getRandomCase(difficulty?: ClinicalDifficulty): ClinicalCase | null {
    const pool = difficulty ? this.getCasesByDifficulty(difficulty) : CASES;
    if (pool.length === 0) return null;
    const randomIndex = Math.floor(Math.random() * pool.length);
    return pool[randomIndex];
  },

  // Dynamically instantiate a Live Patient session from a Case template
  instantiatePatient(clinicalCase: ClinicalCase): Patient {
    const id = `session-pat-${Math.random().toString(36).substring(2, 11)}`;
    
    // Choose a random name from the demographics library matching patient gender
    const namesPool = PATIENT_NAMES[clinicalCase.sex];
    const randomIndex = Math.floor(Math.random() * namesPool.length);
    const assignedName = namesPool[randomIndex];

    // Determine the vector portrait ID to assign
    // E.g., "male-young", "female-elderly", "male-midage"
    let ageCohort = 'young';
    if (clinicalCase.age >= 60) {
      ageCohort = 'elderly';
    } else if (clinicalCase.age >= 35) {
      ageCohort = 'midage';
    }

    const genderKey = clinicalCase.sex.toLowerCase();
    const portraitId = `${genderKey}-${ageCohort}-01`;

    // Map initial triage status descriptor based on case difficulty
    let triageStatus = 'Awaiting triage evaluation';
    if (clinicalCase.difficulty === 'easy') {
      triageStatus = 'Patient stable. Admitted for diagnostic rounds.';
    } else if (clinicalCase.difficulty === 'medium') {
      triageStatus = 'Active symptoms. Continuous telemetry assigned.';
    } else if (clinicalCase.difficulty === 'hard') {
      triageStatus = 'Fluctuating vitals. High priority check-in.';
    } else if (clinicalCase.difficulty === 'expert') {
      triageStatus = 'Critical condition. Code team notified.';
    }

    return {
      id,
      caseId: clinicalCase.id,
      name: assignedName,
      age: clinicalCase.age,
      sex: clinicalCase.sex,
      occupation: clinicalCase.occupation,
      currentState: 'stable' as PatientState, // Initially stable on ward rounds entry
      portrait: portraitId,
      status: triageStatus,
      vitalSigns: { ...clinicalCase.vitalSigns },
      createdTimestamp: new Date().toISOString()
    };
  }
};
export default clinicalService;
