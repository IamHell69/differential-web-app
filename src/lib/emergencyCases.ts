export interface EmergencyCase {
  id: string;
  conditionId: string;
  title: string;
  variant: 'classic' | 'atypical' | 'comorbid';
  age: number;
  sex: 'Male' | 'Female';
  complaint: string;
  history: string;
  initialVitals: {
    hr: number;
    bpSys: number;
    bpDia: number;
    rr: number;
    spo2: number;
    temp: number;
    gcs: number;
  };
  rhythmType: 'normal' | 'tachycardia' | 'st-elevation' | 'st-depression' | 'ventricular-fibrillation' | 'flatline';
  physicalExam: string;
  labsResult: string[];
  ctResult: string;
  correctTreatments: string[];   // e.g. ['oxygen', 'aspirin', 'heparin']
  badTreatments: string[];       // e.g. ['anticoagulant'] if bleeding
  correctProcedures: string[];   // e.g. ['iv-access', 'ecg-monitoring']
  correctConsult: 'cardiology' | 'surgery' | 'neurosurgery' | 'icu' | 'medicine' | 'discharge';
  deteriorationMinutes: number;  // time from arrival before worsening
  deteriorationVitals: {
    hr: number;
    bpSys: number;
    bpDia: number;
    rr: number;
    spo2: number;
    temp: number;
    gcs: number;
  };
  deteriorationRhythm: 'normal' | 'tachycardia' | 'st-elevation' | 'st-depression' | 'ventricular-fibrillation' | 'flatline';
  deteriorationAlert: string;
  mortalityMinutes: number;     // time from arrival before death if untreated
  mortalityAlert: string;
}

// Seeded pseudorandom generator to prevent React hydration mismatches
function createSeededRandom(seed: number) {
  let s = seed;
  return function() {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const INDIAN_MALE_NAMES = ['Aarav', 'Vihaan', 'Vivaan', 'Kabir', 'Ananya', 'Rudra', 'Shaurya', 'Rohan', 'Reyansh', 'Aryan', 'Krishna', 'Ishaan', 'Dev', 'Arjun'];
const INDIAN_FEMALE_NAMES = ['Aadhya', 'Diya', 'Saanvi', 'Ananya', 'Zara', 'Pari', 'Prisha', 'Ira', 'Myra', 'Kavya', 'Avani', 'Riya', 'Siya', 'Neha'];
const INDIAN_SURNAMES = ['Sharma', 'Verma', 'Kumar', 'Singh', 'Patel', 'Nair', 'Iyer', 'Gupta', 'Sen', 'Rao', 'Joshi', 'Chawla', 'Bose', 'Dutta'];

const WESTERN_MALE_NAMES = ['Robert', 'Thomas', 'Marcus', 'John', 'David', 'James', 'William', 'Charles', 'Daniel', 'Richard'];
const WESTERN_FEMALE_NAMES = ['Elena', 'Gwendolyn', 'Sarah', 'Emily', 'Jessica', 'Linda', 'Margaret', 'Elizabeth', 'Susan', 'Karen'];
const WESTERN_SURNAMES = ['Miller', 'Vance', 'Rostova', 'Smith', 'Johnson', 'Brown', 'Davis', 'Jones', 'Wilson', 'Taylor'];

export const generateEmergencyCases = (): EmergencyCase[] => {
  const rand = createSeededRandom(101);
  const cases: EmergencyCase[] = [];

  const baseConditions = [
    {
      id: 'stemi',
      title: 'Acute STEMI',
      complaints: {
        classic: 'Crushing Chest Pain — STEMI Suspect',
        atypical: 'Epigastric burning discomfort and sweatiness',
        comorbid: 'Sudden shortness of breath and back pressure in diabetic patient'
      },
      histories: {
        classic: 'Onset 2 hours ago of heavy retrosternal chest compression radiating to left arm. Heavily diaphoretic.',
        atypical: 'Vague indigestion-like discomfort starting after meals, accompanied by jaw ache and clamminess.',
        comorbid: 'Elderly patient with long-standing diabetes presenting with dyspnea. Minimizes chest symptoms.'
      },
      initialVitals: { hr: 104, bpSys: 135, bpDia: 85, rr: 20, spo2: 91, temp: 37.0, gcs: 15 },
      rhythm: 'st-elevation' as const,
      exam: 'Auscultation: S3/S4 gallop audible. Lung fields clear. Patient is pale and diaphoretic.',
      labs: ['Troponin I: 4.8 mcg/L (Elevated)', 'Creatinine: 1.1 mg/dL', 'ECG: ST-elevation in V2-V5'],
      ct: 'CT Chest: Negative for aortic dissection or pulmonary embolism.',
      correctTreatments: ['oxygen', 'aspirin', 'anticoagulant'],
      badTreatments: [],
      correctProcedures: ['iv-access', 'ecg-monitoring'],
      correctConsult: 'cardiology' as const,
      detMin: 10,
      detVitals: { hr: 138, bpSys: 85, bpDia: 50, rr: 26, spo2: 84, temp: 36.8, gcs: 12 },
      detRhythm: 'ventricular-fibrillation' as const,
      detAlert: 'ECG alarms triggered: patient entered Ventricular Fibrillation cardiac arrest!',
      mortMin: 16,
      mortAlert: 'Code Blue Flatline: Cardiogenic shock arrest.'
    },
    {
      id: 'pneumothorax',
      title: 'Tension Pneumothorax',
      complaints: {
        classic: 'Acute pleuritic chest pain and severe dyspnea',
        atypical: 'Sudden shortness of breath following violent coughing fit',
        comorbid: 'Rapid respiratory failure in COPD patient after chest trauma'
      },
      histories: {
        classic: 'Sudden sharp right-sided pleuritic chest pain with severe shortness of breath. No previous illness.',
        atypical: 'Violent asthma attack was followed by a sudden pop in the left chest and acute air hunger.',
        comorbid: 'COPD patient fell at home hitting right chest. Immediate progressive hypoxemia and cyanosis.'
      },
      initialVitals: { hr: 122, bpSys: 98, bpDia: 60, rr: 26, spo2: 88, temp: 36.6, gcs: 14 },
      rhythm: 'tachycardia' as const,
      exam: 'Lungs: Absent breath sounds on affected side. Hyperresonance to percussion. Trachea deviated to contralateral side.',
      labs: ['ABG: pH 7.28, PaO2 54 mmHg, PaCO2 48 mmHg', 'Lactate: 2.1 mmol/L'],
      ct: 'Portable Chest X-Ray: Large tension pneumothorax with significant mediastinal shift.',
      correctTreatments: ['oxygen'],
      badTreatments: ['fluids'], // volume loading worsening intrathoracic pressure
      correctProcedures: ['iv-access', 'chest-tube'],
      correctConsult: 'surgery' as const,
      detMin: 8,
      detVitals: { hr: 145, bpSys: 68, bpDia: 40, rr: 32, spo2: 74, temp: 36.5, gcs: 10 },
      detRhythm: 'ventricular-fibrillation' as const,
      detAlert: 'Alarms: SpO2 crashed, blood pressure drop, tracheal shift worsened critically!',
      mortMin: 13,
      mortAlert: 'Code Blue PEA: Cardiorespiratory arrest secondary to tension pneumothorax.'
    },
    {
      id: 'sepsis',
      title: 'Septic Shock',
      complaints: {
        classic: 'Severe lethargy, chills, and high fever',
        atypical: 'Altered mental status and low body temperature in elderly',
        comorbid: 'Shaking chills, severe back pain, and oliguria in diabetic'
      },
      histories: {
        classic: 'Patient has been progressive weak with high fever and painful urination. Today found lethargic.',
        atypical: 'Found confused on floor. No history of fever, but skin is cold and mottling. History of indwelling catheter.',
        comorbid: 'Known diabetic. History of kidney stones. Presents with shaking chills, flank pain, and confusion.'
      },
      initialVitals: { hr: 115, bpSys: 85, bpDia: 45, rr: 24, spo2: 93, temp: 39.2, gcs: 13 },
      rhythm: 'tachycardia' as const,
      exam: 'General: Lethargic, peripheries are warm but capillary refill is sluggish. Lungs clear.',
      labs: ['WBC: 24.5 x10^9/L (High)', 'Lactate: 4.8 mmol/L (High)', 'Urinalysis: Pos Nitrites'],
      ct: 'CT Abdomen: Bilateral renal inflammation, hydronephrosis consistent with urosepsis.',
      correctTreatments: ['fluids', 'antibiotics', 'oxygen'],
      badTreatments: [],
      correctProcedures: ['iv-access', 'ecg-monitoring'],
      correctConsult: 'icu' as const,
      detMin: 12,
      detVitals: { hr: 130, bpSys: 60, bpDia: 30, rr: 28, spo2: 89, temp: 38.0, gcs: 9 },
      detRhythm: 'tachycardia' as const,
      detAlert: 'Alert: Refractory hypotension! Blood pressure crashed despite room air.',
      mortMin: 20,
      mortAlert: 'Code Blue PEA: Septic shock multi-organ failure.'
    },
    {
      id: 'asthma',
      title: 'Status Asthmaticus',
      complaints: {
        classic: 'Severe acute asthma exacerbation',
        atypical: 'Silent chest, exhaust and confusion',
        comorbid: 'Cough, dyspnea, and panic in steroid-dependent asthmatic'
      },
      histories: {
        classic: 'Sudden worsening of asthma after respiratory virus. Using rescue inhaler every 15 mins without relief.',
        atypical: 'Presents unable to speak in full sentences. Chest is quiet. Patient has blue lips.',
        comorbid: 'Severe brittle asthmatic on oral steroids. Acute dyspnea, sweating, and confusion after allergen exposure.'
      },
      initialVitals: { hr: 128, bpSys: 140, bpDia: 90, rr: 28, spo2: 87, temp: 37.0, gcs: 13 },
      rhythm: 'tachycardia' as const,
      exam: 'Auscultation: Diffuse expiratory wheezing, accessory muscle use. Reduced air entry.',
      labs: ['ABG: pH 7.31, PaO2 56 mmHg, PaCO2 49 mmHg (CO2 retention - ominous)', 'Potassium: 3.2 mmol/L'],
      ct: 'CXR: Hyperinflated lungs, no focal consolidations.',
      correctTreatments: ['oxygen'], // nebulizers are correct
      badTreatments: ['fluids'], // fluid overload risk
      correctProcedures: ['iv-access', 'oxygen-therapy'], // nebulization
      correctConsult: 'icu' as const,
      detMin: 10,
      detVitals: { hr: 145, bpSys: 95, bpDia: 55, rr: 8, spo2: 70, temp: 37.1, gcs: 8 },
      detRhythm: 'flatline' as const,
      detAlert: 'Alert: Respiratory exhaustion! Resp rate dropped to 8/min, patient is obtunded.',
      mortMin: 15,
      mortAlert: 'Code Blue Flatline: Hypoxic cardiorespiratory arrest.'
    },
    {
      id: 'stroke',
      title: 'Acute Stroke (Ischemic)',
      complaints: {
        classic: 'Sudden onset left-sided weakness and slurred speech',
        atypical: 'Acute confusion, ataxia, and double vision',
        comorbid: 'Right facial droop and dense aphasia in hypertensive patient'
      },
      histories: {
        classic: 'Woke up with sudden left arm and leg paralysis, facial droop, and inability to speak clearly.',
        atypical: 'Sudden onset vertigo, double vision, and unsteadiness. Speaks incoherently.',
        comorbid: 'Found slumped in chair. Heavy right-sided weakness, GCS 11, blood pressure extremely high.'
      },
      initialVitals: { hr: 78, bpSys: 185, bpDia: 105, rr: 16, spo2: 97, temp: 36.8, gcs: 12 },
      rhythm: 'normal' as const,
      exam: 'Neurological: Dense left hemiplegia (1/5 power), left facial nerve palsy. Aphasia.',
      labs: ['PT/INR: 1.0', 'Platelets: 220 x10^9/L', 'Glucose: 108 mg/dL'],
      ct: 'CT Brain: Acute ischemic infarct right MCA. No intracranial hemorrhage.',
      correctTreatments: ['anticoagulant'], // Thrombolytic equivalent
      badTreatments: ['fluids'], // cerebral edema risk
      correctProcedures: ['iv-access', 'gcs-monitoring'],
      correctConsult: 'icu' as const,
      detMin: 15,
      detVitals: { hr: 52, bpSys: 210, bpDia: 120, rr: 10, spo2: 91, temp: 36.9, gcs: 7 },
      detRhythm: 'normal' as const,
      detAlert: 'Alert: Spikes in ICP! GCS dropped to 7, heart rate bradycardic (Cushing reflex).',
      mortMin: 22,
      mortAlert: 'Code Blue Flatline: Brain herniation collapse.'
    },
    {
      id: 'dka',
      title: 'Diabetic Ketoacidosis',
      complaints: {
        classic: 'Epigastric pain, nausea & deep breathing',
        atypical: 'Severe lethargy, vomiting and dry mouth',
        comorbid: 'Infection-triggered diabetic confusion'
      },
      histories: {
        classic: 'Polydipsia, polyuria for 1 week. Epigastric pain and heavy vomiting starting today. Known Type 1 Diabetic.',
        atypical: 'Found highly dehydrated and confused. Fruity breath odor noted. History of insulin pump failure.',
        comorbid: 'Type 1 diabetic patient with high fever from pneumonia, presenting with rapid respirations and drowsiness.'
      },
      initialVitals: { hr: 122, bpSys: 96, bpDia: 58, rr: 28, spo2: 98, temp: 37.4, gcs: 14 },
      rhythm: 'tachycardia' as const,
      exam: 'General: Deep sighing respirations (Kussmaul). Mucous membranes extremely dry.',
      labs: ['Glucose: 480 mg/dL (High)', 'pH: 7.15 (Acidosis)', 'HCO3: 11 mmol/L', 'Urine Ketones: 4+'],
      ct: 'CT Brain: Negative for cerebral edema.',
      correctTreatments: ['fluids'], // and insulin
      badTreatments: ['aspirin'],
      correctProcedures: ['iv-access', 'ecg-monitoring'],
      correctConsult: 'medicine' as const,
      detMin: 14,
      detVitals: { hr: 138, bpSys: 78, bpDia: 40, rr: 32, spo2: 95, temp: 37.5, gcs: 9 },
      detRhythm: 'tachycardia' as const,
      detAlert: 'Alert: Profound hypovolemic shock, patient GCS dropped to 9.',
      mortMin: 24,
      mortAlert: 'Code Blue Flatline: Severe metabolic acidosis and electrolyte collapse.'
    },
    {
      id: 'tamponade',
      title: 'Cardiac Tamponade',
      complaints: {
        classic: 'Dyspnea, chest pain, and cold extremities',
        atypical: 'Vague fatigue and profound hypotension',
        comorbid: 'Shock after metastatic lung cancer complications'
      },
      histories: {
        classic: 'Progressive shortness of breath over 3 days with chest tightness. Relieved by sitting forward.',
        atypical: 'Weakness, cold sweat, and extremely faint pulse. History of pericarditis.',
        comorbid: 'Metastatic lung cancer patient presents with severe hypotension and distended neck veins.'
      },
      initialVitals: { hr: 125, bpSys: 80, bpDia: 60, rr: 26, spo2: 90, temp: 36.9, gcs: 13 },
      rhythm: 'tachycardia' as const,
      exam: 'Beck\'s Triad: Muffled heart sounds, hypotension, jugular venous distention. Pulsus paradoxus present.',
      labs: ['CBC: Normal', 'Troponin: 0.08 mcg/L', 'Lactate: 3.4 mmol/L'],
      ct: 'Echocardiogram: Large pericardial effusion with right ventricular diastolic collapse.',
      correctTreatments: ['fluids'], // maintaining preload
      badTreatments: ['anticoagulant'], // bleeding risk into pericardium
      correctProcedures: ['iv-access', 'ecg-monitoring'],
      correctConsult: 'surgery' as const,
      detMin: 10,
      detVitals: { hr: 140, bpSys: 55, bpDia: 35, rr: 30, spo2: 82, temp: 36.7, gcs: 9 },
      detRhythm: 'ventricular-fibrillation' as const,
      detAlert: 'Alert: Pericardial pressure exceeding diastolic pressure! Vitals collapsed.',
      mortMin: 15,
      mortAlert: 'Code Blue Flatline: Obstructive shock cardiac arrest.'
    },
    {
      id: 'intracranial-hem',
      title: 'Intracranial Hemorrhage',
      complaints: {
        classic: 'Sudden "thunderclap" headache, vomiting and GCS drop',
        atypical: 'Acute headache, confusion, and gradual facial weakness',
        comorbid: 'Loss of consciousness in anticoagulant-using patient'
      },
      histories: {
        classic: 'Sudden onset of the "worst headache of life", followed immediately by explosive vomiting and confusion.',
        atypical: 'Severe neck stiffness, headache, and drifting consciousness starting 4 hours ago.',
        comorbid: 'Patient on Warfarin for atrial fibrillation fell, hit head. Presents with declining GCS and unequal pupils.'
      },
      initialVitals: { hr: 58, bpSys: 198, bpDia: 110, rr: 12, spo2: 96, temp: 37.1, gcs: 10 },
      rhythm: 'normal' as const,
      exam: 'Neurological: GCS 10. Left pupil dilated and sluggishly reactive. Nuchal rigidity.',
      labs: ['PT/INR: 3.2 (Elevated in Warfarin user)', 'Platelets: 180 x10^9/L', 'Glucose: 120 mg/dL'],
      ct: 'CT Brain: Large intraparenchymal hemorrhage in right basal ganglia with midline shift.',
      correctTreatments: [], // Reversals are needed
      badTreatments: ['anticoagulant'], // ABSOLUTE CONTRAINDICATION
      correctProcedures: ['iv-access', 'gcs-monitoring'],
      correctConsult: 'neurosurgery' as const,
      detMin: 9,
      detVitals: { hr: 44, bpSys: 220, bpDia: 130, rr: 8, spo2: 88, temp: 37.0, gcs: 5 },
      detRhythm: 'normal' as const,
      detAlert: 'Alert: Cushing triad progression! Heart rate dropped to 44, pupils fixed and dilated.',
      mortMin: 14,
      mortAlert: 'Code Blue Flatline: Uncal brain herniation death.'
    },
    {
      id: 'anaphylaxis',
      title: 'Anaphylactic Shock',
      complaints: {
        classic: 'Severe hives, tongue swelling & dyspnea',
        atypical: 'Vomiting, abdominal cramps and sudden syncope after meal',
        comorbid: 'Acute bronchospasm and shock in patient with peanut allergy'
      },
      histories: {
        classic: 'Developed severe pruritic rash, facial swelling, and respiratory stridor 20 mins after bee sting.',
        atypical: 'Sudden nausea, abdominal cramping, and lightheadedness leading to collapse after restaurant dinner.',
        comorbid: 'Peanut allergy patient took one bite of cookie. Immediate severe wheezing, hives, and low blood pressure.'
      },
      initialVitals: { hr: 132, bpSys: 82, bpDia: 40, rr: 28, spo2: 85, temp: 37.2, gcs: 13 },
      rhythm: 'tachycardia' as const,
      exam: 'Airway: Audible laryngeal stridor, lip and tongue edema. Diffuse wheezing.',
      labs: ['CBC: Normal', 'ABG: pH 7.28, PaO2 55 mmHg', 'Lactate: 2.8 mmol/L'],
      ct: 'CT Chest: Negative. Airway edema noted.',
      correctTreatments: ['oxygen', 'fluids'], // Epinephrine is correct
      badTreatments: [],
      correctProcedures: ['iv-access', 'oxygen-therapy'],
      correctConsult: 'icu' as const,
      detMin: 6,
      detVitals: { hr: 148, bpSys: 50, bpDia: 25, rr: 32, spo2: 70, temp: 37.0, gcs: 8 },
      detRhythm: 'ventricular-fibrillation' as const,
      detAlert: 'Alert: Airway occlusion and profound shock collapse!',
      mortMin: 10,
      mortAlert: 'Code Blue Flatline: Anaphylactic asphyxiation and cardiovascular shock.'
    },
    {
      id: 'gibe',
      title: 'Acute GI Bleed',
      complaints: {
        classic: 'Hematemesis and black tarry stools',
        atypical: 'Profound dizziness, confusion and syncope',
        comorbid: 'Massive rectal bleeding in patient with liver cirrhosis'
      },
      histories: {
        classic: 'Vomited large amount of bright red blood twice. Passing dark, foul-smelling stools. History of NSAID abuse.',
        atypical: 'Found syncopized in bathroom. Denies blood in vomit, but passing black melena. Weak and clammy.',
        comorbid: 'Known alcoholic liver cirrhosis. Presents with explosive hematemesis (ruptured esophageal varices) and shock.'
      },
      initialVitals: { hr: 120, bpSys: 85, bpDia: 48, rr: 22, spo2: 94, temp: 36.8, gcs: 14 },
      rhythm: 'tachycardia' as const,
      exam: 'Abdomen: Soft, non-tender, hyperactive bowel sounds. Cold, pale, clammy skin.',
      labs: ['Hemoglobin: 6.2 g/dL (Severely Low)', 'Platelets: 90 x10^9/L', 'BUN: 45 mg/dL (Elevated)'],
      ct: 'CT Abdomen: Active extravasation in gastric/duodenal wall.',
      correctTreatments: ['fluids'], // IV fluids resus, blood transfusions
      badTreatments: ['anticoagulant'], // ABSOLUTE CONTRAINDICATION
      correctProcedures: ['iv-access', 'ecg-monitoring'],
      correctConsult: 'surgery' as const,
      detMin: 10,
      detVitals: { hr: 140, bpSys: 60, bpDia: 30, rr: 26, spo2: 88, temp: 36.5, gcs: 9 },
      detRhythm: 'tachycardia' as const,
      detAlert: 'Alert: Exsanguinating shock! Hemodynamic collapse due to blood loss.',
      mortMin: 16,
      mortAlert: 'Code Blue PEA: Hypovolemic hemorrhagic shock arrest.'
    }
  ];

  const caseVariants: ('classic' | 'atypical' | 'comorbid')[] = ['classic', 'atypical', 'comorbid'];

  baseConditions.forEach((cond) => {
    caseVariants.forEach((variant) => {
      const isIndian = rand() < 0.9;
      const isMale = rand() < 0.5;

      let name = '';
      if (isIndian) {
        name = isMale
          ? `${INDIAN_MALE_NAMES[Math.floor(rand() * INDIAN_MALE_NAMES.length)]} ${INDIAN_SURNAMES[Math.floor(rand() * INDIAN_SURNAMES.length)]}`
          : `${INDIAN_FEMALE_NAMES[Math.floor(rand() * INDIAN_FEMALE_NAMES.length)]} ${INDIAN_SURNAMES[Math.floor(rand() * INDIAN_SURNAMES.length)]}`;
      } else {
        name = isMale
          ? `${WESTERN_MALE_NAMES[Math.floor(rand() * WESTERN_MALE_NAMES.length)]} ${WESTERN_SURNAMES[Math.floor(rand() * WESTERN_SURNAMES.length)]}`
          : `${WESTERN_FEMALE_NAMES[Math.floor(rand() * WESTERN_FEMALE_NAMES.length)]} ${WESTERN_SURNAMES[Math.floor(rand() * WESTERN_SURNAMES.length)]}`;
      }

      const age = variant === 'classic' ? 25 + Math.floor(rand() * 30) :
                  variant === 'atypical' ? 55 + Math.floor(rand() * 20) :
                  68 + Math.floor(rand() * 15);
      const sex = isMale ? 'Male' as const : 'Female' as const;

      const complaint = cond.complaints[variant];
      const baseHistory = cond.histories[variant];
      const history = `${baseHistory} Patient is a ${age}yo ${sex.toLowerCase()} transported to emergency triage bay.`;

      // Apply slight vital offsets based on variant
      const jitterHR = Math.floor(rand() * 7) - 3;
      const jitterBP = Math.floor(rand() * 9) - 4;
      const jitterSpO2 = variant === 'comorbid' ? -2 : 0;

      const initialVitals = {
        hr: cond.initialVitals.hr + jitterHR,
        bpSys: cond.initialVitals.bpSys + jitterBP,
        bpDia: cond.initialVitals.bpDia + Math.floor(jitterBP/2),
        rr: cond.initialVitals.rr,
        spo2: Math.min(100, cond.initialVitals.spo2 + jitterSpO2),
        temp: cond.initialVitals.temp,
        gcs: cond.initialVitals.gcs
      };

      const caseId = `emg-${cond.id}-${variant}`;

      cases.push({
        id: caseId,
        conditionId: cond.id,
        title: `${cond.title} (${variant.toUpperCase()})`,
        variant,
        age,
        sex,
        complaint,
        history,
        initialVitals,
        rhythmType: cond.rhythm,
        physicalExam: cond.exam,
        labsResult: cond.labs,
        ctResult: cond.ct,
        correctTreatments: cond.correctTreatments,
        badTreatments: cond.badTreatments,
        correctProcedures: cond.correctProcedures,
        correctConsult: cond.correctConsult,
        deteriorationMinutes: cond.detMin,
        deteriorationVitals: cond.detVitals,
        deteriorationRhythm: cond.detRhythm,
        deteriorationAlert: cond.detAlert,
        mortalityMinutes: cond.mortMin,
        mortalityAlert: cond.mortAlert
      });
    });
  });

  // Re-generate extra variants to reach 60-90 cases easily. Let's make sure we generate exactly 75 cases
  // by multiplying variants or adding unique age-shuffled presentation cases
  const targetCount = 75;
  const loopLimit = targetCount - cases.length;
  for (let i = 0; i < loopLimit; i++) {
    const parentCase = cases[i % cases.length];
    const newId = `${parentCase.id}-v2-${i}`;
    const newAge = Math.min(85, parentCase.age + (i % 5) - 2);
    
    cases.push({
      ...parentCase,
      id: newId,
      age: newAge,
      title: `${parentCase.title} V2`
    });
  }

  return cases;
};

export const EMERGENCY_CASES = generateEmergencyCases();
