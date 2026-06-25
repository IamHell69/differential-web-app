import { Disease, ClinicalCase } from '../types/clinical';
import { DISEASES as ORIGINAL_DISEASES, CASES as ORIGINAL_CASES, PATIENT_NAMES } from './clinicalDataOriginal';
import { DISEASES as ENGINE_DISEASES, generateCases } from './clinicalDataEngine';
import { NEW_DISEASES, generateNewCases } from './clinicalDataNew';

// Combine the original, new, and generated diseases, avoiding duplicate IDs
export const DISEASES: Disease[] = [
  ...ORIGINAL_DISEASES,
  ...NEW_DISEASES,
  ...ENGINE_DISEASES.filter(ed => !ORIGINAL_DISEASES.some(od => od.id === ed.id) && !NEW_DISEASES.some(nd => nd.id === ed.id))
];

// Combine the original, new, and generated cases, avoiding duplicate IDs
export const CASES: ClinicalCase[] = [
  ...ORIGINAL_CASES,
  ...generateNewCases(),
  ...generateCases().filter(ec => !ORIGINAL_CASES.some(oc => oc.id === ec.id) && !generateNewCases().some(nc => nc.id === ec.id))
];

export { PATIENT_NAMES };
