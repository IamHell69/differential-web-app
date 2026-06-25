import { DiseaseProgressionRule } from '../types/clinical';
import { PROGRESSION_RULES as ORIGINAL_RULES } from './progressionOriginal';
import { generateProgressionRules } from './progressionEngine';
import { generateNewProgressionRules } from './clinicalDataNew';

// Combine original, new, and dynamically generated progression rules, avoiding duplicate IDs
export const PROGRESSION_RULES: DiseaseProgressionRule[] = [
  ...ORIGINAL_RULES,
  ...generateNewProgressionRules(),
  ...generateProgressionRules().filter(er => 
    !ORIGINAL_RULES.some(or => or.diseaseId === er.diseaseId) && 
    !generateNewProgressionRules().some(nr => nr.diseaseId === er.diseaseId)
  )
];
