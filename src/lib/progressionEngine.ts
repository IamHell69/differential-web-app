import { DiseaseProgressionRule, ProgressionStage } from '../types/clinical';
import { BASE_DISEASES } from './clinicalDataEngine';

export function generateProgressionRules(): DiseaseProgressionRule[] {
  return BASE_DISEASES.map(disease => {
    let stages: ProgressionStage[] = [];
    let emergencyResolvers: Record<string, string> = {};
    let meds: string[] = ['oxygen'];
    let procs: string[] = ['iv-access'];
    let referral: string | undefined = undefined;

    const cat = disease.category;

    if (cat === 'Cardiology') {
      stages = [
        { state: 'stable', triggerMinutes: 0, vitalsDelta: {}, description: 'Hemodynamically compensated, displaying mild chest discomfort.' },
        { state: 'worsening', triggerMinutes: 10, vitalsDelta: { hr: 12, bp: '10/5', rr: 2, spo2: -2 }, description: 'Myocardial ischemia increasing. Tachycardia and mild dyspnea presenting.' },
        { state: 'critical', triggerMinutes: 20, vitalsDelta: { hr: 25, bp: '-20/-10', rr: 6, spo2: -5 }, description: 'Hypoperfusion worsening. Cold extremities and cyanotic appearance.' },
        { state: 'cardiac-arrest', triggerMinutes: 30, vitalsDelta: { hr: 80, bp: '-90/-60', rr: -15, spo2: -40 }, description: 'Ventricular fibrillation or asystole. Unresponsive, pulseless.' },
        { state: 'deceased', triggerMinutes: 35, vitalsDelta: { hr: -150, bp: '-140/-90', rr: -25, spo2: -95 }, description: 'Asystolic flatline. Irreversible cellular necrosis.' }
      ];
      emergencyResolvers = { 'cardiac-arrest': 'defibrillation' };
      meds = ['aspirin', 'heparin'];
      procs = ['iv-access'];
      referral = 'cardiology';
    } else if (cat === 'Respiratory') {
      stages = [
        { state: 'stable', triggerMinutes: 0, vitalsDelta: {}, description: 'Displaying mild to moderate respiratory distress with chest tightness.' },
        { state: 'worsening', triggerMinutes: 12, vitalsDelta: { hr: 10, rr: 4, spo2: -3 }, description: 'Increased work of breathing, accessory neck muscle pull, expiratory wheeze.' },
        { state: 'critical', triggerMinutes: 25, vitalsDelta: { hr: 20, bp: '10/5', rr: 10, spo2: -8 }, description: 'Significant hypoxia and exhaustion. Poor gas exchange.' },
        { state: 'respiratory-arrest', triggerMinutes: 40, vitalsDelta: { hr: -30, bp: '-30/-15', rr: -18, spo2: -30 }, description: 'Ventilatory drive exhausted. Ceased spontaneous breathing, bradycardic collapse.' },
        { state: 'deceased', triggerMinutes: 45, vitalsDelta: { hr: -100, bp: '-110/-70', rr: -22, spo2: -95 }, description: 'Hypoxic cardiopulmonary arrest.' }
      ];
      emergencyResolvers = { 'respiratory-arrest': 'intubation' };
      meds = ['albuterol'];
      procs = ['iv-access'];
    } else if (['Gastroenterology', 'Infectious', 'Nephrology'].includes(cat)) {
      stages = [
        { state: 'stable', triggerMinutes: 0, vitalsDelta: {}, description: 'Infectious focus causing low-grade fever and mild hemodynamic stress.' },
        { state: 'worsening', triggerMinutes: 15, vitalsDelta: { temp: 1.0, hr: 12, bp: '-10/-5', rr: 3, spo2: -1 }, description: 'Inflammatory cascade expanding. Vasodilation and mild hypotension.' },
        { state: 'critical', triggerMinutes: 35, vitalsDelta: { temp: 1.8, hr: 25, bp: '-20/-10', rr: 8, spo2: -4 }, description: 'SIRS criteria fully met. Disseminated hypoperfusion.' },
        { state: 'septic-shock', triggerMinutes: 50, vitalsDelta: { temp: -1.5, hr: 35, bp: '-35/-15', rr: 12, spo2: -8 }, description: 'Refractory hypotension despite compensatory vasoconstriction.' },
        { state: 'deceased', triggerMinutes: 60, vitalsDelta: { hr: -120, bp: '-110/-70', rr: -25, spo2: -95 }, description: 'Multi-organ failure and circulatory collapse.' }
      ];
      emergencyResolvers = { 'septic-shock': 'iv-access' };
      meds = ['ceftriaxone'];
      procs = ['iv-access'];
      if (disease.id === 'appendicitis') {
        referral = 'general-surgery';
      }
    } else if (cat === 'Neurology') {
      stages = [
        { state: 'stable', triggerMinutes: 0, vitalsDelta: {}, description: 'Neurologically intact but presenting with focal deficits or cephalalgia.' },
        { state: 'worsening', triggerMinutes: 15, vitalsDelta: { hr: -5, bp: '15/5', rr: -2 }, description: 'Intracranial pressure rising or ischemia propagating. Focal deficits worsening.' },
        { state: 'critical', triggerMinutes: 30, vitalsDelta: { hr: -15, bp: '30/10', rr: -6, spo2: -2 }, description: 'Cushing\'s reflex beginning (bradycardia, hypertension). Obtundation.' },
        { state: 'unstable', triggerMinutes: 45, vitalsDelta: { hr: 25, bp: '20/10', rr: 8, spo2: -10 }, description: 'Generalized tonic-clonic activity, unresponsive, risk of aspiration.' },
        { state: 'deceased', triggerMinutes: 55, vitalsDelta: { hr: -120, bp: '-110/-70', rr: -20, spo2: -95 }, description: 'Brain herniation and brainstem failure.' }
      ];
      emergencyResolvers = {};
      procs = ['iv-access'];
      if (disease.id === 'stroke') {
        referral = 'neurosurgery';
      }
    } else {
      // General/default progression
      stages = [
        { state: 'stable', triggerMinutes: 0, vitalsDelta: {}, description: 'Metabolic or hematological baseline stable. Undergoing diagnostics.' },
        { state: 'worsening', triggerMinutes: 20, vitalsDelta: { hr: 8, bp: '-5/-3', rr: 2, spo2: -1 }, description: 'Electrolyte imbalance or cellular dysfunction worsening.' },
        { state: 'critical', triggerMinutes: 45, vitalsDelta: { hr: 18, bp: '-15/-8', rr: 5, spo2: -3 }, description: 'Severe compensatory strain, patient increasingly lethargic.' },
        { state: 'unstable', triggerMinutes: 70, vitalsDelta: { hr: 28, bp: '-30/-15', rr: 10, spo2: -6 }, description: 'Imminent cardiac shock due to severe metabolic derangement.' },
        { state: 'deceased', triggerMinutes: 85, vitalsDelta: { hr: -110, bp: '-100/-65', rr: -20, spo2: -95 }, description: 'Metabolic shock resulting in asystole.' }
      ];
      emergencyResolvers = {};
      procs = ['iv-access'];
    }

    return {
      diseaseId: disease.id,
      initialState: 'stable',
      stages,
      criticalInterventions: {
        medications: meds,
        procedures: procs,
        referralSpecialty: referral
      },
      emergencyResolvers
    };
  });
}
