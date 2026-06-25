import { InvestigationDefinition } from '../types/clinical';

export const INVESTIGATIONS: InvestigationDefinition[] = [
  // --- BLOOD TESTS (Category: blood) ---
  {
    id: 'cbc',
    name: 'Complete Blood Count (CBC)',
    category: 'blood',
    description: 'Measures red blood cells, white blood cells, platelets, hemoglobin, and hematocrit to screen for anemia and infection.',
    turnaroundTime: 10,
    cost: 100,
    resultType: 'mixed',
    referenceRange: 'Hb: 13.5-17.5 g/dL (M), 12.0-15.5 g/dL (F); WBC: 4.0-11.0 x10^9/L; Platelets: 150-400 x10^9/L'
  },
  {
    id: 'electrolytes',
    name: 'Serum Electrolytes (Na/K/Cl)',
    category: 'blood',
    description: 'Measures core blood electrolytes (Sodium, Potassium, Chloride) essential for cellular metabolism and cardiac function.',
    turnaroundTime: 10,
    cost: 120,
    resultType: 'mixed',
    referenceRange: 'Sodium: 135-145 mmol/L; Potassium: 3.5-5.0 mmol/L; Chloride: 98-106 mmol/L'
  },
  {
    id: 'rft',
    name: 'Renal Function Tests (BUN/Creatinine)',
    category: 'blood',
    description: 'Assesses kidney function by measuring blood urea nitrogen (BUN) and creatinine filtration.',
    turnaroundTime: 10,
    cost: 150,
    resultType: 'mixed',
    referenceRange: 'Creatinine: 60-110 umol/L (M), 45-90 umol/L (F); BUN: 2.5-7.8 mmol/L'
  },
  {
    id: 'lft',
    name: 'Liver Function Tests (LFT)',
    category: 'blood',
    description: 'Evaluates liver health by measuring enzymes (ALT, AST, ALP), bilirubin, and albumin synthesis.',
    turnaroundTime: 12,
    cost: 200,
    resultType: 'mixed',
    referenceRange: 'ALT: < 45 U/L; AST: < 35 U/L; ALP: 30-120 U/L; Bilirubin: 5-21 umol/L; Albumin: 35-50 g/L'
  },
  {
    id: 'troponin',
    name: 'Cardiac Troponin I',
    category: 'blood',
    description: 'A highly sensitive marker for myocardial cell injury. Used to rule in or rule out myocardial infarction.',
    turnaroundTime: 15,
    cost: 300,
    resultType: 'numeric',
    units: 'mcg/L',
    referenceRange: '< 0.04 mcg/L'
  },
  {
    id: 'crp',
    name: 'C-Reactive Protein (CRP)',
    category: 'blood',
    description: 'An acute-phase reactant synthesized by the liver, rising rapidly in response to inflammation and infection.',
    turnaroundTime: 10,
    cost: 150,
    resultType: 'numeric',
    units: 'mg/L',
    referenceRange: '< 5.0 mg/L'
  },
  {
    id: 'esr',
    name: 'Erythrocyte Sedimentation Rate (ESR)',
    category: 'blood',
    description: 'Measures the rate at which red blood cells settle, indicating chronic or acute systemic inflammation.',
    turnaroundTime: 15,
    cost: 50,
    resultType: 'numeric',
    units: 'mm/hr',
    referenceRange: '< 15 mm/hr (M), < 20 mm/hr (F)'
  },
  {
    id: 'glucose',
    name: 'Random Blood Glucose',
    category: 'blood',
    description: 'Measures circulating glucose concentrations to screen for hyperglycemia, hypoglycemia, and diabetes complications.',
    turnaroundTime: 5,
    cost: 50,
    resultType: 'numeric',
    units: 'mmol/L',
    referenceRange: '4.0-7.8 mmol/L'
  },
  {
    id: 'hba1c',
    name: 'HbA1c (Glycated Hemoglobin)',
    category: 'blood',
    description: 'Reflects average blood sugar levels over the past 3 months. Essential for diagnosing and monitoring diabetes.',
    turnaroundTime: 15,
    cost: 250,
    resultType: 'numeric',
    units: '%',
    referenceRange: '< 5.7% (Normal), 5.7-6.4% (Pre-diabetes), >= 6.5% (Diabetes)'
  },
  {
    id: 'abg',
    name: 'Arterial Blood Gas (ABG)',
    category: 'blood',
    description: 'Measures pH, oxygen, carbon dioxide, and bicarbonate in arterial blood to check lung function and acid-base balance.',
    turnaroundTime: 10,
    cost: 200,
    resultType: 'mixed',
    referenceRange: 'pH: 7.35-7.45; pCO2: 35-45 mmHg; pO2: 80-100 mmHg; HCO3: 22-26 mmol/L; SaO2: 95-100%'
  },
  {
    id: 'coagulation',
    name: 'Coagulation Profile (PT/INR/aPTT)',
    category: 'blood',
    description: 'Tests blood clotting speed to monitor anticoagulant therapy (warfarin/heparin) or screen for bleeding disorders.',
    turnaroundTime: 10,
    cost: 150,
    resultType: 'mixed',
    referenceRange: 'PT: 11-13.5s; INR: 0.8-1.2; aPTT: 25-35s'
  },
  {
    id: 'd_dimer',
    name: 'D-Dimer',
    category: 'blood',
    description: 'Measures fibrin degradation products. A high result suggests abnormal blood clotting (DVT/PE/DIC).',
    turnaroundTime: 15,
    cost: 400,
    resultType: 'numeric',
    units: 'ng/mL',
    referenceRange: '< 500 ng/mL'
  },
  {
    id: 'lactate',
    name: 'Serum Lactate',
    category: 'blood',
    description: 'Indicates tissue perfusion and oxygenation. Highly useful for screening and monitoring sepsis severity.',
    turnaroundTime: 10,
    cost: 150,
    resultType: 'numeric',
    units: 'mmol/L',
    referenceRange: '0.5-2.0 mmol/L'
  },
  {
    id: 'lipid',
    name: 'Lipid Profile',
    category: 'blood',
    description: 'Measures cholesterol fractions and triglycerides to calculate cardiovascular risk.',
    turnaroundTime: 15,
    cost: 200,
    resultType: 'mixed',
    referenceRange: 'Cholesterol: < 5.0 mmol/L; LDL: < 3.0 mmol/L; HDL: > 1.0 mmol/L; Triglycerides: < 1.7 mmol/L'
  },
  {
    id: 'tft',
    name: 'Thyroid Function Tests (TSH/FT4)',
    category: 'blood',
    description: 'Evaluates thyroid hormone homeostasis (Thyroid Stimulating Hormone and Free Thyroxine).',
    turnaroundTime: 15,
    cost: 250,
    resultType: 'mixed',
    referenceRange: 'TSH: 0.4-4.0 mIU/L; Free T4: 9.0-25.0 pmol/L'
  },

  // --- URINE TESTS (Category: urine) ---
  {
    id: 'urinalysis',
    name: 'Urinalysis Dipstick',
    category: 'urine',
    description: 'A rapid chemical screen check for protein, glucose, ketones, blood, nitrites, and leukocytes in urine.',
    turnaroundTime: 3,
    cost: 50,
    resultType: 'qualitative',
    referenceRange: 'Negative for Nitrites, Leukocytes, Blood, Glucose, Protein, and Ketones'
  },
  {
    id: 'urine_culture',
    name: 'Urine Culture & Sensitivity',
    category: 'urine',
    description: 'Grows bacteria from a urine sample to confirm urinary tract infections and identify appropriate antibiotics.',
    turnaroundTime: 24 * 60, // 24 hours
    cost: 150,
    resultType: 'text',
    referenceRange: 'No growth after 48 hours'
  },

  // --- CARDIOLOGY (Category: cardiology) ---
  {
    id: 'ecg',
    name: '12-Lead Electrocardiogram (ECG)',
    category: 'cardiology',
    description: 'Records the electrical activity of the heart over time to detect myocardial ischemia, infarct, or arrhythmias.',
    turnaroundTime: 5,
    cost: 100,
    resultType: 'waveform',
    referenceRange: 'Normal sinus rhythm. No acute ST-T segment abnormalities.'
  },
  {
    id: 'echo',
    name: 'Echocardiogram',
    category: 'cardiology',
    description: 'Transthoracic ultrasound of the heart to check ventricular dimensions, contractility, and valve function.',
    turnaroundTime: 45,
    cost: 600,
    resultType: 'imaging',
    referenceRange: 'Normal chamber volumes, LVEF >= 55%, no significant valvular stenosis/regurgitation.'
  },
  {
    id: 'holter',
    name: '24-Hour Holter Monitor',
    category: 'cardiology',
    description: 'Continuous ambulatory ECG recording for 24-48 hours to detect paroxysmal arrhythmias or conduction blocks.',
    turnaroundTime: 24 * 60,
    cost: 500,
    resultType: 'text',
    referenceRange: 'Sinus rhythm. No significant pauses, blocks, or ventricular tachyarrhythmias.'
  },

  // --- RESPIRATORY (Category: respiratory) ---
  {
    id: 'cxr',
    name: 'Chest X-Ray (CXR) PA/AP View',
    category: 'respiratory',
    description: 'Static radiograph of the chest to check lungs, pleura, airway position, and cardiac size.',
    turnaroundTime: 20,
    cost: 150,
    resultType: 'imaging',
    referenceRange: 'Clear lung fields. Normal cardiomediastinal contour. No pleural effusion.'
  },
  {
    id: 'ct_thorax',
    name: 'CT Thorax',
    category: 'respiratory',
    description: 'High-resolution CT imaging of the chest to detail pulmonary parenchymal diseases, nodules, or clots.',
    turnaroundTime: 45,
    cost: 1500,
    resultType: 'imaging',
    referenceRange: 'Normal lungs, bronchi, and mediastinum. No consolidation, effusion, or mass.'
  },
  {
    id: 'peak_flow',
    name: 'Peak Expiratory Flow Rate (PEF)',
    category: 'respiratory',
    description: 'Measures maximum speed of expiration to monitor airway obstruction, especially in asthma.',
    turnaroundTime: 2,
    cost: 50,
    resultType: 'numeric',
    units: 'L/min',
    referenceRange: '80-100% of predicted value (varies by age, height, and sex)'
  },
  {
    id: 'pft',
    name: 'Pulmonary Function Tests (PFT)',
    category: 'respiratory',
    description: 'Spirometric evaluation of lung volumes, capacities, and flow rates to differentiate obstructive and restrictive patterns.',
    turnaroundTime: 30,
    cost: 250,
    resultType: 'mixed',
    referenceRange: 'FEV1/FVC ratio > 70%; FEV1 & FVC > 80% predicted values'
  },
  {
    id: 'sputum_studies',
    name: 'Sputum Stain & Culture',
    category: 'respiratory',
    description: 'Gram stain, AFB smear, and culture of sputum to search for respiratory tract pathogens.',
    turnaroundTime: 12 * 60,
    cost: 100,
    resultType: 'text',
    referenceRange: 'Normal respiratory tract flora. No pathogenic organisms or acid-fast bacilli.'
  },

  // --- GASTROINTESTINAL (Category: gastrointestinal) ---
  {
    id: 'us_abdomen',
    name: 'Abdominal Ultrasound',
    category: 'gastrointestinal',
    description: 'Transabdominal ultrasound scan of solid organs (liver, gallbladder, spleen, kidneys, pancreas) and fluid.',
    turnaroundTime: 30,
    cost: 350,
    resultType: 'imaging',
    referenceRange: 'Normal abdominal organs. No cholelithiasis, biliary dilatation, splenomegaly, or free fluid.'
  },
  {
    id: 'ct_abdomen',
    name: 'CT Abdomen & Pelvis',
    category: 'gastrointestinal',
    description: 'Computed tomography with contrast to diagnose appendicitis, bowel obstruction, or pancreatitis.',
    turnaroundTime: 45,
    cost: 1500,
    resultType: 'imaging',
    referenceRange: 'No acute intra-abdominal process. Bowel, pancreas, appendix, and vessels appear normal.'
  },
  {
    id: 'endoscopy',
    name: 'Upper GI Endoscopy (EGD)',
    category: 'gastrointestinal',
    description: 'Visual exam of esophagus, stomach, and duodenum to search for ulcers, tumors, or source of bleeding.',
    turnaroundTime: 60,
    cost: 1000,
    resultType: 'imaging',
    referenceRange: 'Normal upper GI mucosa. No ulceration, erosions, varices, or mucosal masses.'
  },
  {
    id: 'colonoscopy',
    name: 'Colonoscopy',
    category: 'gastrointestinal',
    description: 'Endoscopic exam of the entire colon and terminal ileum to locate polyps, inflammation, or tumors.',
    turnaroundTime: 90,
    cost: 1500,
    resultType: 'imaging',
    referenceRange: 'Normal colonic mucosal architecture. No polyps, diverticula, or bowel wall thickening.'
  },
  {
    id: 'amylase_lipase',
    name: 'Serum Amylase & Lipase',
    category: 'gastrointestinal',
    description: 'Pancreatic enzymes measured in serum, highly specific for acute pancreatitis when elevated.',
    turnaroundTime: 30,
    cost: 200,
    resultType: 'mixed',
    referenceRange: 'Amylase: 30-110 U/L; Lipase: < 60 U/L'
  },

  // --- NEUROLOGY (Category: neurology) ---
  {
    id: 'ct_brain',
    name: 'CT Brain (Non-Contrast)',
    category: 'neurology',
    description: 'Rapid head scan to rule out intracranial hemorrhage or midline shift in stroke/trauma cases.',
    turnaroundTime: 30,
    cost: 1000,
    resultType: 'imaging',
    referenceRange: 'Normal brain parenchyma. No acute hemorrhage, infarct, mass effect, or midline shift.'
  },
  {
    id: 'mri_brain',
    name: 'MRI Brain',
    category: 'neurology',
    description: 'Highly detailed magnetic resonance imaging of brain tissue for ischemic changes or masses.',
    turnaroundTime: 120,
    cost: 2500,
    resultType: 'imaging',
    referenceRange: 'Normal brain structure and ventricles. No acute ischemic stroke or masses detected.'
  },
  {
    id: 'lp',
    name: 'Lumbar Puncture (CSF)',
    category: 'neurology',
    description: 'Spinal tap to analyze Cerebrospinal Fluid (CSF) pressure, protein, glucose, and cell counts for meningitis.',
    turnaroundTime: 60,
    cost: 500,
    resultType: 'mixed',
    referenceRange: 'CSF Pressure: 10-20 cm H2O; Appearance: Clear; WBC: < 5 cells; Protein: 15-45 mg/dL; Glucose: 50-80 mg/dL'
  },
  {
    id: 'eeg',
    name: 'Electroencephalography (EEG)',
    category: 'neurology',
    description: 'Records cerebral electrical activity to diagnose seizures and confirm epileptic waveforms.',
    turnaroundTime: 45,
    cost: 400,
    resultType: 'text',
    referenceRange: 'Normal awake/asleep EEG patterns. No epileptiform discharges or focal slowing.'
  },

  // --- INFECTIOUS DISEASE (Category: infectious) ---
  {
    id: 'blood_cultures',
    name: 'Blood Cultures (x2 sets)',
    category: 'infectious',
    description: 'Incubates blood samples to isolate systemic bacterial or fungal pathogens in suspected sepsis.',
    turnaroundTime: 24 * 60,
    cost: 250,
    resultType: 'text',
    referenceRange: 'No growth detected after 48 hours.'
  },
  {
    id: 'malaria_smear',
    name: 'Malaria Blood Smear',
    category: 'infectious',
    description: 'Microscopic examination of thick and thin blood smears to detect Plasmodium parasites.',
    turnaroundTime: 30,
    cost: 60,
    resultType: 'text',
    referenceRange: 'No malaria parasites or trophozoites seen in thin or thick smears.'
  },
  {
    id: 'dengue_serology',
    name: 'Dengue NS1 / IgG / IgM Testing',
    category: 'infectious',
    description: 'Serological testing for Dengue virus NS1 antigen (early) and IgM/IgG antibodies (late).',
    turnaroundTime: 45,
    cost: 200,
    resultType: 'text',
    referenceRange: 'Dengue NS1 Antigen: Negative; Dengue IgM: Negative; Dengue IgG: Negative'
  },
  {
    id: 'typhoid_test',
    name: 'Typhoid Serology (Widal/Typhidot)',
    category: 'infectious',
    description: 'Measures agglutination antibodies against Salmonella typhi antigens.',
    turnaroundTime: 45,
    cost: 150,
    resultType: 'text',
    referenceRange: 'TO and TH titers < 1:80 (Negative)'
  },
  {
    id: 'hiv_combo',
    name: 'HIV-1/2 Combo Antigen/Antibody',
    category: 'infectious',
    description: 'Evaluates HIV infection via p24 antigen and gp120/gp41 antibodies.',
    turnaroundTime: 45,
    cost: 150,
    resultType: 'text',
    referenceRange: 'HIV 1/2 Combo: Non-Reactive'
  },
  {
    id: 'tb_genexpert',
    name: 'Sputum GeneXpert MTB/RIF',
    category: 'infectious',
    description: 'Rapid molecular test for Mycobacterium tuberculosis DNA and rifampicin resistance.',
    turnaroundTime: 60,
    cost: 500,
    resultType: 'text',
    referenceRange: 'MTB not detected. Rifampicin resistance not detected.'
  }
];

export const getSuggestedListByComplaint = (complaint: string): string[] => {
  const c = complaint.toLowerCase();
  if (c.includes('chest pain') || c.includes('pressure') || c.includes('shoulder')) {
    return ['ecg', 'troponin', 'cbc', 'electrolytes', 'cxr'];
  }
  if (c.includes('breath') || c.includes('cough') || c.includes('wheez') || c.includes('sputum')) {
    return ['cxr', 'cbc', 'abg', 'peak_flow', 'sputum_studies'];
  }
  if (c.includes('pain') && (c.includes('abdomen') || c.includes('belly') || c.includes('stomach') || c.includes('quadrant'))) {
    return ['cbc', 'us_abdomen', 'ct_abdomen', 'amylase_lipase', 'urinalysis'];
  }
  if (c.includes('weakness') || c.includes('droop') || c.includes('slur') || c.includes('speech') || c.includes('seizure') || c.includes('headache')) {
    return ['ct_brain', 'glucose', 'cbc', 'electrolytes', 'mri_brain'];
  }
  if (c.includes('fever') || c.includes('shiver') || c.includes('chill')) {
    return ['cbc', 'crp', 'blood_cultures', 'urinalysis', 'lactate'];
  }
  // Generic fallback
  return ['cbc', 'electrolytes', 'urinalysis'];
};
