export interface NightShiftPatientTemplate {
  name: string;
  age: number;
  sex: 'Male' | 'Female';
  complaint: string;
  history: string;
  correctDiagnosis: string;
  vitals: {
    hr: number;
    bp: string;
    temp: number;
    spo2: number;
    rr: number;
  };
  physicalExam: string;
  labsResult: string[];
  ctResult: string;
  requiredTreatments: string[];
  badTreatments?: string[];
  disposition: 'icu' | 'or' | 'ward' | 'discharge';
  status: 'stable' | 'deteriorating' | 'critical';
  handoverAction: 'discharge' | 'observe' | 'escalate';
  deteriorationMinutes?: number;
  deteriorationVitals?: {
    hr: number;
    bp: string;
    temp: number;
    spo2: number;
    rr: number;
  };
  deteriorationAlert?: string;
  mortalityMinutes?: number;
  mortalityAlert?: string;
}

// Deterministic random generator to prevent hydration mismatches
function createSeededRandom(seed: number) {
  let s = seed;
  return function() {
    s = (s * 9301 + 49297) % 233280;
    return s / 233280;
  };
}

const INDIAN_MALE_FIRST = [
  'Amit', 'Rajesh', 'Sanjay', 'Vikram', 'Suresh', 'Ramesh', 'Sunil', 'Anil', 'Rohan', 'Rahul',
  'Vijay', 'Vinay', 'Manoj', 'Harish', 'Sandeep', 'Aditya', 'Sameer', 'Nikhil', 'Abhishek', 'Deepak',
  'Alok', 'Ajay', 'Raj', 'Dev', 'Arjun', 'Varun', 'Karthik', 'Nitin', 'Gaurav', 'Anand',
  'Vivek', 'Pranav', 'Manish', 'Ashish', 'Kapil', 'Pankaj', 'Abhay', 'Anupam', 'Gopal', 'Karan'
];

const INDIAN_FEMALE_FIRST = [
  'Priyanka', 'Deepika', 'Jyoti', 'Swati', 'Leela', 'Meera', 'Ananya', 'Shreya', 'Neha', 'Pooja',
  'Ritu', 'Sneha', 'Divya', 'Aarti', 'Kavita', 'Priya', 'Sunita', 'Geeta', 'Rekha', 'Anjali',
  'Preeti', 'Payal', 'Komal', 'Kiran', 'Nisha', 'Renu', 'Sapna', 'Lata', 'Asha', 'Shalini',
  'Tanvi', 'Rashmi', 'Kriti', 'Megha', 'Riddhi', 'Kavya', 'Suhani', 'Nandini', 'Bhairavi', 'Radhika'
];

const INDIAN_LAST = [
  'Sharma', 'Patel', 'Nair', 'Iyer', 'Gupta', 'Sen', 'Rao', 'Singh', 'Chawla', 'Bhatia',
  'Prasad', 'Deshmukh', 'Kulkarni', 'Kapoor', 'Mishra', 'Chandra', 'Dutta', 'Joshi', 'Malhotra', 'Srinivasan',
  'Verma', 'Kumar', 'Roy', 'Banerjee', 'Reddy', 'Pillai', 'Gowda', 'Bose', 'Mehta', 'Saxena',
  'Pandey', 'Trivedi', 'Jha', 'Acharya', 'Menon', 'Chatterjee', 'Shetty', 'Pande', 'Rastogi', 'Dubey'
];

const WESTERN_MALE_FIRST = ['Thomas', 'Robert', 'David', 'James', 'John', 'William', 'Michael', 'Richard', 'Joseph', 'Charles'];
const WESTERN_FEMALE_FIRST = ['Gwendolyn', 'Sarah', 'Emily', 'Jessica', 'Linda', 'Barbara', 'Elizabeth', 'Susan', 'Margaret', 'Karen'];
const WESTERN_LAST = ['Vance', 'Miller', 'Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Davis', 'Wilson'];

export const generateNightShiftPatients = (): NightShiftPatientTemplate[] => {
  const rand = createSeededRandom(42); // Seeded LCG
  const patients: NightShiftPatientTemplate[] = [];

  const conditions = [
    {
      diagnosis: 'appendicitis',
      complaints: [
        'Atypical Abdominal Pain',
        'Lower abdominal cramps & nausea',
        'Migrating right lower quadrant pain',
        'Abdominal discomfort, anorexia and fever'
      ],
      history: 'Subacute onset of central cramping pain migrating to RLQ. Patient reports low-grade chills and anorexia.',
      vitals: { hr: 98, bp: '106/62', temp: 38.2, spo2: 95, rr: 19 },
      exam: 'Palpation: severe rebound tenderness and guarding RLQ. Positive McBurney\'s and Rosving\'s sign.',
      labs: ['WBC: 16.5 x10^9/L (Elevated)', 'CRP: 48 mg/L (Elevated)', 'Serum Lytes: Normal'],
      ct: 'Abdomen CT: Acutely inflamed appendix with surrounding fat stranding. Localized free fluid, early microperforation.',
      requiredTreatments: ['antibiotics'],
      badTreatments: ['anticoagulant'],
      disposition: 'or',
      status: 'deteriorating',
      handoverAction: 'escalate',
      deteriorationMinutes: 1350,
      deteriorationVitals: { hr: 122, bp: '90/50', temp: 39.0, spo2: 93, rr: 24 },
      deteriorationAlert: 'telemetry alarm: spiking fever, hypotensive drop.',
      mortalityMinutes: 1500,
      mortalityAlert: 'Cardiac arrest secondary to septic peritonitis/shock.'
    },
    {
      diagnosis: 'stroke',
      complaints: [
        'Delirium & Agitation',
        'Sudden onset slurred speech and weakness',
        'Acute left-sided numbness and facial droop',
        'Confusion and left arm drift'
      ],
      history: 'Found confused at home by family. Speaks incoherently. History of hypertension, type 2 diabetes, and atrial fibrillation.',
      vitals: { hr: 84, bp: '120/75', temp: 37.8, spo2: 97, rr: 15 },
      exam: 'Neurological: left-sided hemiparesis, facial asymmetry, and pronator drift noted. GCS 13.',
      labs: ['Glucose: 104 mg/dL', 'PT/INR: 1.0 (Normal)', 'Platelets: 220 x10^9/L'],
      ct: 'CT Brain: Acute ischemic infarct left MCA territory. No intracranial hemorrhage detected.',
      requiredTreatments: ['anticoagulant'],
      badTreatments: ['fluids'],
      disposition: 'icu',
      status: 'stable',
      handoverAction: 'observe',
      deteriorationMinutes: 1785,
      deteriorationVitals: { hr: 110, bp: '178/104', temp: 37.9, spo2: 92, rr: 22 },
      deteriorationAlert: 'neurological status drop: GCS 10, unequal pupils.',
      mortalityMinutes: 1900,
      mortalityAlert: 'Flatted: Herniation secondary to massive cerebral edema.'
    },
    {
      diagnosis: 'mi',
      complaints: [
        'Crushing Chest Pain',
        'Substernal pressure & diaphoresis',
        'Chest pain radiating to the left arm',
        'Severe chest tightness and shortness of breath'
      ],
      history: 'Sudden onset substernal chest pressure radiating to neck and shoulder. Diaphoretic, dyspnea. Known smoker, history of coronary artery disease.',
      vitals: { hr: 112, bp: '138/85', temp: 36.9, spo2: 90, rr: 22 },
      exam: 'Cardiovascular: S3/S4 gallop. Bilateral basilar crackles in lung fields. Diaphoretic.',
      labs: ['Cardiac Troponin I: 4.5 mcg/L (Severely Elevated)', 'CK-MB: 48 U/L', 'ECG: ST-elevation in leads V2-V5'],
      ct: 'Chest X-Ray: Normal cardiothoracic ratio, pulmonary venous congestion.',
      requiredTreatments: ['oxygen', 'aspirin', 'anticoagulant'],
      badTreatments: [],
      disposition: 'or',
      status: 'critical',
      handoverAction: 'escalate',
      deteriorationMinutes: 1450,
      deteriorationVitals: { hr: 138, bp: '82/40', temp: 36.7, spo2: 86, rr: 26 },
      deteriorationAlert: 'telemetry alarm: severe tachycardia, patient reporting extreme chest pain.',
      mortalityMinutes: 1680,
      mortalityAlert: 'Flatted: Ventricular Fibrillation cardiac arrest.'
    },
    {
      diagnosis: 'sepsis',
      complaints: [
        'High Fever and Lethargy',
        'Urosepsis / Altered mental status',
        'Shaking chills and severe back pain',
        'Hypothermia, tachycardia and confusion'
      ],
      history: 'Deteriorating for 3 days with dysuria and flank pain. History of recurrent UTIs and benign prostatic hyperplasia.',
      vitals: { hr: 118, bp: '95/55', temp: 39.4, spo2: 93, rr: 24 },
      exam: 'Abdomen/Flank: Costovertebral angle tenderness bilaterally. Mottle skin, warm extremities.',
      labs: ['WBC: 22.4 x10^9/L (Elevated)', 'Lactate: 3.8 mmol/L (Elevated)', 'Urinalysis: Large Nitrites and Leukocyte Esterase'],
      ct: 'Abdomen/Pelvis CT: Bilateral perinephric stranding, compatible with severe acute pyelonephritis.',
      requiredTreatments: ['fluids', 'antibiotics'],
      badTreatments: ['anticoagulant'],
      disposition: 'icu',
      status: 'critical',
      handoverAction: 'escalate',
      deteriorationMinutes: 1520,
      deteriorationVitals: { hr: 130, bp: '78/38', temp: 38.8, spo2: 89, rr: 28 },
      deteriorationAlert: 'telemetry alarm: profound septic shock, BP refractory.',
      mortalityMinutes: 1720,
      mortalityAlert: 'Flatted: Cardiac arrest secondary to refractory septic shock.'
    },
    {
      diagnosis: 'dka',
      complaints: [
        'Severe nausea, vomiting & rapid breathing',
        'Hyperglycemia and deep sighing breath',
        'Polyuria, polydipsia and confusion',
        'Abdominal pain, dehydration, fruity odor'
      ],
      history: 'Known Type 1 Diabetes patient. Discontinued insulin therapy due to a stomach flu. Expressing extreme thirst.',
      vitals: { hr: 124, bp: '98/60', temp: 37.2, spo2: 99, rr: 28 },
      exam: 'General: Deep, labored respirations (Kussmaul breathing). Dry mucous membranes, skin turgor reduced.',
      labs: ['Glucose: 520 mg/dL (Severely Elevated)', 'Arterial pH: 7.12 (Acidosis)', 'Bicarbonate: 9 mmol/L', 'Urine Ketones: 4+'],
      ct: 'Brain CT: No acute changes. No cerebral edema visualised.',
      requiredTreatments: ['fluids'],
      badTreatments: ['aspirin'],
      disposition: 'icu',
      status: 'deteriorating',
      handoverAction: 'escalate',
      deteriorationMinutes: 1600,
      deteriorationVitals: { hr: 140, bp: '85/45', temp: 37.1, spo2: 97, rr: 32 },
      deteriorationAlert: 'telemetry alarm: severe dehydration shock, GCS dropping.',
      mortalityMinutes: 1800,
      mortalityAlert: 'Flatted: Coma and severe metabolic acidosis arrest.'
    },
    {
      diagnosis: 'pneumothorax',
      complaints: [
        'Sudden shortness of breath & chest pain',
        'Sharp pleuritic pain and breathing difficulty',
        'Acute dyspnea after severe coughing fit',
        'Unilateral chest tightness and air hunger'
      ],
      history: 'Sudden onset of sharp, right-sided pleuritic chest pain. History of asthma and tall, thin body habitus.',
      vitals: { hr: 110, bp: '115/70', temp: 36.8, spo2: 91, rr: 24 },
      exam: 'Lungs: Absent breath sounds on right hemithorax. Hyperresonance to percussion on the right.',
      labs: ['ABG: pH 7.32', 'PaO2 62 mmHg (Hypoxia)', 'PaCO2 42 mmHg'],
      ct: 'Chest X-Ray: Large right pneumothorax with mediastinal shift. Left-sided lung fields normal.',
      requiredTreatments: ['oxygen'],
      badTreatments: ['fluids'],
      disposition: 'icu',
      status: 'deteriorating',
      handoverAction: 'escalate',
      deteriorationMinutes: 1400,
      deteriorationVitals: { hr: 135, bp: '82/48', temp: 36.6, spo2: 81, rr: 30 },
      deteriorationAlert: 'telemetry alarm: tension pneumothorax collapse, SpO2 dropping rapidly.',
      mortalityMinutes: 1550,
      mortalityAlert: 'Flatted: Tension pneumothorax cardiac arrest.'
    },
    {
      diagnosis: 'pancreatitis',
      complaints: [
        'Severe epigastric pain radiating to back',
        'Abdominal pain, nausea & repeated vomiting',
        'Steady upper abdominal pain after alcohol ingestion',
        'Acute mid-epigastric abdominal agony'
      ],
      history: 'Severe steady epigastric pain radiating directly to the back, partially relieved by leaning forward. History of gallstones.',
      vitals: { hr: 104, bp: '118/72', temp: 38.0, spo2: 96, rr: 20 },
      exam: 'Abdomen: Exquisite epigastric tenderness, localized guarding, absent bowel sounds.',
      labs: ['Serum Amylase: 1420 U/L (Elevated)', 'Serum Lipase: 1850 U/L (Highly Elevated)', 'WBC: 14.2 x10^9/L'],
      ct: 'Abdomen CT: Diffuse enlargement of the pancreas with peripancreatic fluid collections and fat necrosis.',
      requiredTreatments: ['fluids'],
      badTreatments: ['anticoagulant'],
      disposition: 'ward',
      status: 'stable',
      handoverAction: 'observe'
    },
    {
      diagnosis: 'pe',
      complaints: [
        'Acute onset dyspnea & pleuritic pain',
        'Shortness of breath, chest pain, and dry cough',
        'Sudden tachycardia and breathing agony',
        'Pleuritic chest discomfort and hypoxia'
      ],
      history: 'Recent long-haul flight 3 days ago. Sudden sharp chest pain on deep inspiration. Swollen and tender right calf.',
      vitals: { hr: 120, bp: '110/68', temp: 37.1, spo2: 89, rr: 26 },
      exam: 'Lungs: Clear. Extremities: Right calf circumference 3cm larger than left, erythematous and tender.',
      labs: ['D-Dimer: 3400 ng/mL (Highly Elevated)', 'Troponin I: 0.15 mcg/L (Mildly Elevated)', 'ECG: S1Q3T3 pattern'],
      ct: 'CT Angiography: Large saddle embolus in the main pulmonary artery trunk, extending into right/left arteries.',
      requiredTreatments: ['oxygen', 'anticoagulant'],
      badTreatments: ['fluids'],
      disposition: 'icu',
      status: 'deteriorating',
      handoverAction: 'escalate',
      deteriorationMinutes: 1650,
      deteriorationVitals: { hr: 142, bp: '82/40', temp: 37.2, spo2: 78, rr: 32 },
      deteriorationAlert: 'telemetry alarm: severe tachycardia, SpO2 crash.',
      mortalityMinutes: 1820,
      mortalityAlert: 'Flatted: Pulseless Electrical Activity (PEA) arrest.'
    }
  ];

  for (let i = 1; i <= 220; i++) {
    const isIndian = rand() < 0.9;
    const isMale = rand() < 0.5;

    let firstName = '';
    let lastName = '';

    if (isIndian) {
      firstName = isMale
        ? INDIAN_MALE_FIRST[Math.floor(rand() * INDIAN_MALE_FIRST.length)]
        : INDIAN_FEMALE_FIRST[Math.floor(rand() * INDIAN_FEMALE_FIRST.length)];
      lastName = INDIAN_LAST[Math.floor(rand() * INDIAN_LAST.length)];
    } else {
      firstName = isMale
        ? WESTERN_MALE_FIRST[Math.floor(rand() * WESTERN_MALE_FIRST.length)]
        : WESTERN_FEMALE_FIRST[Math.floor(rand() * WESTERN_FEMALE_FIRST.length)];
      lastName = WESTERN_LAST[Math.floor(rand() * WESTERN_LAST.length)];
    }

    const name = `${firstName} ${lastName}`;
    const age = Math.floor(rand() * 65) + 18; // 18-82
    const sex = isMale ? 'Male' : 'Female';

    // Pick a clinical condition
    const condIndex = i % conditions.length;
    const cond = conditions[condIndex];

    const complaint = cond.complaints[i % cond.complaints.length];
    
    // Customize history slightly based on name/age
    const history = `${cond.history} Patient is a ${age}yo ${sex.toLowerCase()} presenting via emergency ambulance services.`;

    // Vitals with minor variation
    const pulseJitter = Math.floor(rand() * 9) - 4;
    const bpSysJitter = Math.floor(rand() * 11) - 5;
    const bpDiaJitter = Math.floor(rand() * 7) - 3;
    const tempJitter = Math.round((rand() * 0.4 - 0.2) * 10) / 10;
    const spo2Jitter = Math.floor(rand() * 3) - 1;
    const rrJitter = Math.floor(rand() * 5) - 2;

    const baseSys = parseInt(cond.vitals.bp.split('/')[0]);
    const baseDia = parseInt(cond.vitals.bp.split('/')[1]);

    const vitals = {
      hr: Math.min(150, Math.max(45, cond.vitals.hr + pulseJitter)),
      bp: `${baseSys + bpSysJitter}/${baseDia + bpDiaJitter}`,
      temp: Math.round((cond.vitals.temp + tempJitter) * 10) / 10,
      spo2: Math.min(100, Math.max(60, cond.vitals.spo2 + spo2Jitter)),
      rr: Math.min(40, Math.max(10, cond.vitals.rr + rrJitter))
    };

    const patient: NightShiftPatientTemplate = {
      name,
      age,
      sex,
      complaint,
      history,
      correctDiagnosis: cond.diagnosis,
      vitals,
      physicalExam: cond.exam,
      labsResult: cond.labs,
      ctResult: cond.ct,
      requiredTreatments: cond.requiredTreatments,
      badTreatments: cond.badTreatments,
      disposition: cond.disposition as 'icu' | 'or' | 'ward' | 'discharge',
      status: cond.status as 'stable' | 'deteriorating' | 'critical',
      handoverAction: cond.handoverAction as 'discharge' | 'observe' | 'escalate',
      deteriorationMinutes: cond.deteriorationMinutes,
      deteriorationVitals: cond.deteriorationVitals,
      deteriorationAlert: cond.deteriorationAlert,
      mortalityMinutes: cond.mortalityMinutes,
      mortalityAlert: cond.mortalityAlert
    };

    patients.push(patient);
  }

  return patients;
};

export const NIGHT_SHIFT_PATIENTS = generateNightShiftPatients();
