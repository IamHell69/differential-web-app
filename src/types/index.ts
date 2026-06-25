export type AccountType = 'guest' | 'google';

export type MedicalRank = 
  | 'Medical Student'
  | 'Intern'
  | 'Junior Resident'
  | 'Senior Resident'
  | 'Chief Resident'
  | 'Consultant'
  | 'Senior Consultant';

export interface CompetencyProgress {
  level: number;
  xp: number;
  casesCompleted: number;
}

export interface UserCompetencies {
  cardiology: CompetencyProgress;
  respiratory: CompetencyProgress;
  gastroenterology: CompetencyProgress;
  neurology: CompetencyProgress;
  endocrinology: CompetencyProgress;
  emergencyMedicine: CompetencyProgress;
  diagnostics: CompetencyProgress;
  pharmacology: CompetencyProgress;
  procedures: CompetencyProgress;
  clinicalReasoning: CompetencyProgress;
}

export interface UserStatistics {
  casesAttempted: number;
  casesCompleted: number;
  patientsSaved: number;
  patientsDeteriorated: number;
  patientsDeceased: number;
  correctDiagnosesCount: number;
  perfectShiftsCount: number;
  totalTimeSpentSeconds: number;
  longestStreak?: number;
  currentStreak?: number;
  averageScore?: number;
}

export interface UserProfile {
  id: string;
  displayName: string;
  email?: string;
  accountType: AccountType;
  createdDate: string;
  rank: MedicalRank;
  xp: number;
  unlockedModes: string[];
  competencies: UserCompetencies;
  achievements: string[];
  statistics: UserStatistics;
}
