import { DiseaseProgressionRule } from '../types/clinical';

export const PROGRESSION_RULES: DiseaseProgressionRule[] = [
  // ─── Myocardial Infarction ─────────────────────────────────────────────────
  {
    diseaseId: 'mi',
    initialState: 'stable',
    stages: [
      {
        state: 'stable',
        triggerMinutes: 0,
        vitalsDelta: {},
        description: 'Patient is experiencing stable chest discomfort, haemodynamically compensated.',
      },
      {
        state: 'worsening',
        triggerMinutes: 10,
        vitalsDelta: { hr: 15, bp: '10/5', rr: 2, spo2: -2 },
        description: 'Myocardial ischaemia intensifying. Chest pressure worsening with moderate dyspnoea and diaphoresis.',
      },
      {
        state: 'critical',
        triggerMinutes: 20,
        vitalsDelta: { hr: 30, bp: '-25/-15', rr: 6, spo2: -5 },
        description: 'Cardiogenic dysfunction developing. Patient is cold, clammy, and in significant respiratory distress.',
      },
      {
        state: 'cardiac-arrest',
        triggerMinutes: 30,
        vitalsDelta: { hr: 80, bp: '-90/-60', rr: -15, spo2: -40 },
        description: 'V-Fib / pulseless V-Tach on monitor. Patient unresponsive — no palpable pulse.',
      },
      {
        state: 'deceased',
        triggerMinutes: 35,
        vitalsDelta: { hr: -150, bp: '-140/-90', rr: -25, spo2: -95 },
        description: 'Biological death. Asystole confirmed. Irreversible hypoxic brain injury.',
      },
    ],
    criticalInterventions: {
      medications: ['aspirin', 'heparin'],
      procedures: ['ecg-monitoring'],
      referralSpecialty: 'cardiology',
    },
    emergencyResolvers: {
      'cardiac-arrest': 'defibrillation',
    },
  },

  // ─── Community Acquired Pneumonia ──────────────────────────────────────────
  {
    diseaseId: 'pneumonia',
    initialState: 'stable',
    stages: [
      {
        state: 'stable',
        triggerMinutes: 0,
        vitalsDelta: {},
        description: 'Fever and productive cough. Lung expansion symmetrical but slightly laboured.',
      },
      {
        state: 'worsening',
        triggerMinutes: 15,
        vitalsDelta: { temp: 1.5, hr: 12, rr: 4, spo2: -3 },
        description: 'Pulmonary consolidation spreading. Accessory muscle use increasing to maintain ventilation.',
      },
      {
        state: 'critical',
        triggerMinutes: 35,
        vitalsDelta: { temp: 2.2, hr: 25, rr: 10, spo2: -8 },
        description: 'Severe hypoxic respiratory failure. Patient cyanotic and showing altered sensorium.',
      },
      {
        state: 'respiratory-arrest',
        triggerMinutes: 50,
        vitalsDelta: { hr: -30, bp: '-40/-20', rr: -20, spo2: -35 },
        description: 'Ventilatory drive exhausted. Patient has stopped breathing with profound bradycardia.',
      },
      {
        state: 'deceased',
        triggerMinutes: 55,
        vitalsDelta: { hr: -120, bp: '-110/-70', rr: -25, spo2: -95 },
        description: 'Asphyxiation-induced cardiac arrest. Patient has died.',
      },
    ],
    criticalInterventions: {
      medications: ['ceftriaxone', 'azithromycin'],
      procedures: ['oxygen-therapy'],
      referralSpecialty: undefined,
    },
    emergencyResolvers: {
      'respiratory-arrest': 'intubation',
    },
  },

  // ─── Asthma Exacerbation ──────────────────────────────────────────────────
  {
    diseaseId: 'asthma',
    initialState: 'stable',
    stages: [
      {
        state: 'stable',
        triggerMinutes: 0,
        vitalsDelta: {},
        description: 'Expiratory wheeze present. Mild tachypnoea. Patient speaking in full sentences.',
      },
      {
        state: 'worsening',
        triggerMinutes: 10,
        vitalsDelta: { hr: 15, rr: 5, spo2: -4 },
        description: 'Severe bronchospasm. Patient speaking in short phrases. Accessory muscle use evident.',
      },
      {
        state: 'critical',
        triggerMinutes: 25,
        vitalsDelta: { hr: 30, rr: 12, spo2: -10 },
        description: 'Silent chest — air entry almost absent. Altered level of consciousness. Life-threatening.',
      },
      {
        state: 'respiratory-arrest',
        triggerMinutes: 40,
        vitalsDelta: { hr: -40, bp: '-30/-15', rr: -20, spo2: -30 },
        description: 'Apnoea. Complete absence of respiratory effort. Cyanosis.',
      },
      {
        state: 'deceased',
        triggerMinutes: 45,
        vitalsDelta: { hr: -110, bp: '-100/-65', rr: -24, spo2: -95 },
        description: 'Fatal status asthmaticus. Hypoxic cardiac arrest.',
      },
    ],
    criticalInterventions: {
      medications: ['albuterol', 'prednisolone'],
      procedures: ['nebulization'],
      referralSpecialty: undefined,
    },
    emergencyResolvers: {
      'respiratory-arrest': 'intubation',
    },
  },

  // ─── Acute Appendicitis ────────────────────────────────────────────────────
  {
    diseaseId: 'appendicitis',
    initialState: 'stable',
    stages: [
      {
        state: 'stable',
        triggerMinutes: 0,
        vitalsDelta: {},
        description: 'Localised RLQ pain. Low-grade fever. Classical migratory pattern.',
      },
      {
        state: 'worsening',
        triggerMinutes: 15,
        vitalsDelta: { temp: 1.2, hr: 10, rr: 2 },
        description: 'Appendix perforation. Localised peritonitis with severe rebound guarding.',
      },
      {
        state: 'septic-shock',
        triggerMinutes: 35,
        vitalsDelta: { temp: 2.0, hr: 35, bp: '-40/-20', rr: 8 },
        description: 'Systemic inflammatory response progressing to hyperdynamic septic shock. Peritonitis generalised.',
      },
      {
        state: 'deceased',
        triggerMinutes: 50,
        vitalsDelta: { temp: -2.0, hr: -100, bp: '-100/-60', rr: -20, spo2: -90 },
        description: 'Multi-organ failure secondary to untreated sepsis. Cardiovascular collapse.',
      },
    ],
    criticalInterventions: {
      medications: ['ceftriaxone', 'metronidazole'],
      procedures: ['fluid-resuscitation'],
      referralSpecialty: 'general-surgery',
    },
    emergencyResolvers: {
      'septic-shock': 'fluid-resuscitation',
    },
  },

  // ─── Acute Ischaemic Stroke ───────────────────────────────────────────────
  {
    diseaseId: 'stroke',
    initialState: 'stable',
    stages: [
      {
        state: 'stable',
        triggerMinutes: 0,
        vitalsDelta: {},
        description: 'Focal neurological deficits. Stable haemodynamics. Within thrombolysis window.',
      },
      {
        state: 'worsening',
        triggerMinutes: 15,
        vitalsDelta: { hr: 5, bp: '10/5' },
        description: 'Cerebral oedema expanding. Deficits consolidating. GCS beginning to fall.',
      },
      {
        state: 'critical',
        triggerMinutes: 40,
        vitalsDelta: { hr: 15, bp: '30/15', rr: 4 },
        description: 'Brainstem herniation threat. Cushing reflex: hypertension, bradycardia, irregular breathing.',
      },
      {
        state: 'deceased',
        triggerMinutes: 55,
        vitalsDelta: { hr: -80, bp: '-120/-70', rr: -18, spo2: -80 },
        description: 'Neurological death secondary to uncal herniation and brainstem compression.',
      },
    ],
    criticalInterventions: {
      medications: ['aspirin'],
      procedures: ['gcs-monitoring'],
      referralSpecialty: undefined,
    },
    emergencyResolvers: {},
  },
];
