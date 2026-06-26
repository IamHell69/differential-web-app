import { Disease, ClinicalCase } from '../types/clinical';
import { DISEASES as ORIGINAL_DISEASES, CASES as ORIGINAL_CASES, PATIENT_NAMES } from './clinicalDataOriginal';
import { DISEASES as ENGINE_DISEASES, generateCases } from './clinicalDataEngine';
import { NEW_DISEASES, generateNewCases } from './clinicalDataNew';

// Combine all diseases and deduplicate by ID to guarantee unique keys in UI rendering
const rawDiseases: Disease[] = [
  ...ORIGINAL_DISEASES,
  ...NEW_DISEASES,
  ...ENGINE_DISEASES
];

const uniqueDiseases: Disease[] = [];
const seenDiseaseIds = new Set<string>();

for (const d of rawDiseases) {
  if (d && d.id && !seenDiseaseIds.has(d.id)) {
    seenDiseaseIds.add(d.id);
    uniqueDiseases.push(d);
  }
}

export const DISEASES = uniqueDiseases;

// Combine all cases and deduplicate by ID to guarantee unique keys in UI rendering
const rawCases: ClinicalCase[] = [
  ...ORIGINAL_CASES,
  ...generateNewCases(),
  ...generateCases()
];

const uniqueCases: ClinicalCase[] = [];
const seenCaseIds = new Set<string>();

for (const c of rawCases) {
  if (c && c.id && !seenCaseIds.has(c.id)) {
    seenCaseIds.add(c.id);
    uniqueCases.push(c);
  }
}

export const CASES = uniqueCases;

export { PATIENT_NAMES };

