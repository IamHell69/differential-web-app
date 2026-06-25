import { Disease, ClinicalCase } from '../types/clinical';

// Seeding all 25 requested clinical diseases across various specialties
export const DISEASES: Disease[] = [
  // Cardiology (3)
  {
    id: 'mi',
    name: 'Acute Myocardial Infarction (MI)',
    description: 'Ischemia-induced myocardial necrosis, usually caused by acute coronary artery occlusion.',
    category: 'Cardiology',
    typicalSymptoms: ['Chest pain', 'Radiation to left arm', 'Dyspnea', 'Diaphoresis', 'Nausea'],
    typicalSigns: ['S4 gallop', 'Tachycardia', 'Diaphoresis', 'Hypotension (in cardiogenic shock)'],
    typicalInvestigations: ['12-Lead ECG', 'Cardiac Troponins', 'Complete Blood Count (CBC)', 'Basic Metabolic Panel (BMP)'],
    typicalTreatments: ['Aspirin', 'Clopidogrel', 'Oxygen', 'Sublingual Nitroglycerin', 'Heparin', 'PCI referral']
  },
  {
    id: 'heart-failure',
    name: 'Congestive Heart Failure (CHF)',
    description: 'Impaired cardiac ventricular filling or ejection, leading to systemic or pulmonary congestion.',
    category: 'Cardiology',
    typicalSymptoms: ['Orthopnea', 'Paroxysmal nocturnal dyspnea', 'Fatigue', 'Ankle swelling'],
    typicalSigns: ['Jugular venous distension (JVD)', 'Bilateral lung crackles', 'S3 gallop', 'Pitting pedal edema'],
    typicalInvestigations: ['Brain Natriuretic Peptide (BNP)', 'Chest X-Ray', 'Echocardiogram', 'BMP'],
    typicalTreatments: ['Furosemide', 'Lisinopril', 'Carvedilol', 'Oxygen therapy']
  },
  {
    id: 'hypertension',
    name: 'Essential Hypertension',
    description: 'Chronically elevated systemic arterial blood pressure without an identifiable secondary cause.',
    category: 'Cardiology',
    typicalSymptoms: ['Often asymptomatic', 'Headache (severe)', 'Occipital throbbing', 'Dizziness'],
    typicalSigns: ['Elevated BP reading (>140/90 mmHg)', 'Arteriolar narrowing on fundoscopy'],
    typicalInvestigations: ['BMP (renal check)', 'Urinalysis (protein)', 'ECG (LVH check)'],
    typicalTreatments: ['Amlodipine', 'Lisinopril', 'Hydrochlorothiazide', 'Lifestyle modifications']
  },

  // Respiratory (5)
  {
    id: 'asthma',
    name: 'Bronchial Asthma Exacerbation',
    description: 'Chronic inflammatory airway disease presenting as reversible bronchoconstriction and airway hyperresponsiveness.',
    category: 'Respiratory',
    typicalSymptoms: ['Wheezing', 'Cough (worse at night)', 'Chest tightness', 'Shortness of breath'],
    typicalSigns: ['Expiratory wheeze', 'Accessory muscle use', 'Tachypnea', 'Prolonged expiratory phase'],
    typicalInvestigations: ['Peak Expiratory Flow (PEF)', 'Pulse Oximetry', 'Chest X-Ray (hyperinflation)'],
    typicalTreatments: ['Albuterol nebulizer', 'Ipratropium bromide', 'Oral Prednisolone', 'Intravenous Magnesium']
  },
  {
    id: 'copd',
    name: 'COPD Exacerbation',
    description: 'Persistent airflow limitation, usually progressive, associated with chronic airway inflammation.',
    category: 'Respiratory',
    typicalSymptoms: ['Chronic productive cough', 'Progressive dyspnea', 'Increased sputum purulence'],
    typicalSigns: ['Coarse crackles', 'Pursed-lip breathing', 'Barrel chest', 'Decreased breath sounds'],
    typicalInvestigations: ['Arterial Blood Gas (ABG)', 'Chest X-Ray', 'Sputum Culture', 'CBC'],
    typicalTreatments: ['Oxygen (target 88-92%)', 'Albuterol/Ipratropium', 'Methylprednisolone', 'Antibiotics']
  },
  {
    id: 'pneumonia',
    name: 'Community Acquired Pneumonia',
    description: 'Acute infection of the lung parenchyma acquired outside of a healthcare setting.',
    category: 'Respiratory',
    typicalSymptoms: ['Fever', 'Productive cough (rusty sputum)', 'Pleuritic chest pain', 'Chills'],
    typicalSigns: ['Focal crackles', 'Bronchial breath sounds', 'Dullness to percussion', 'Tachypnea'],
    typicalInvestigations: ['Chest X-Ray (consolidation)', 'CBC (leukocytosis)', 'Sputum culture', 'Blood cultures'],
    typicalTreatments: ['Ceftriaxone', 'Azithromycin', 'Oxygen therapy', 'Antipyretics']
  },
  {
    id: 'tuberculosis',
    name: 'Pulmonary Tuberculosis',
    description: 'Infectious bacterial disease caused by Mycobacterium tuberculosis, primarily affecting the lungs.',
    category: 'Respiratory',
    typicalSymptoms: ['Chronic cough (>3 weeks)', 'Hemoptysis', 'Night sweats', 'Unexplained weight loss'],
    typicalSigns: ['Cachexia', 'Apical crackles', 'Clubbing (rare)'],
    typicalInvestigations: ['Sputum AFB Stain & Culture', 'GeneXpert test', 'Chest X-Ray (cavitation)'],
    typicalTreatments: ['Isoniazid', 'Rifampin', 'Pyrazinamide', 'Ethambutol (RIPE therapy)']
  },
  {
    id: 'pulmonary-embolism',
    name: 'Acute Pulmonary Embolism',
    description: 'Obstruction of the pulmonary arterial bed by a thrombus, typically embolized from deep leg veins.',
    category: 'Respiratory',
    typicalSymptoms: ['Sudden onset dyspnea', 'Pleuritic chest pain', 'Hemoptysis', 'Syncope'],
    typicalSigns: ['Tachycardia', 'Tachypnea', 'Loud P2 heart sound', 'Unilateral leg swelling (DVT)'],
    typicalInvestigations: ['D-Dimer', 'CT Pulmonary Angiography (CTPA)', 'ECG (S1Q3T3 pattern)', 'Troponins'],
    typicalTreatments: ['Unfractionated Heparin', 'Enoxaparin', 'Oxygen', 'Thrombolytic therapy (in massive PE)']
  },

  // Gastroenterology & Hepatology (3)
  {
    id: 'appendicitis',
    name: 'Acute Appendicitis',
    description: 'Acute inflammation of the vermiform appendix, typically due to lumen obstruction.',
    category: 'Gastroenterology',
    typicalSymptoms: ['Periumbilical pain migrating to RLQ', 'Nausea', 'Vomiting', 'Anorexia'],
    typicalSigns: ['McBurney point tenderness', 'Rovsing sign', 'Rebound tenderness', 'Low-grade fever'],
    typicalInvestigations: ['Ultrasound Abdomen', 'CT Abdomen & Pelvis', 'CBC (leukocytosis)', 'Urine pregnancy test'],
    typicalTreatments: ['Intravenous fluids', 'Antibiotics (Metronidazole/Ceftriaxone)', 'Appendectomy referral']
  },
  {
    id: 'cholecystitis',
    name: 'Acute Cholecystitis',
    description: 'Inflammation of the gallbladder wall, typically secondary to cystic duct obstruction by gallstones.',
    category: 'Gastroenterology',
    typicalSymptoms: ['RUQ pain radiating to right shoulder', 'Fever', 'Fatty food intolerance', 'Nausea'],
    typicalSigns: ['Murphy sign', 'RUQ tenderness', 'Guarding'],
    typicalInvestigations: ['Ultrasound RUQ', 'Liver Function Tests (LFTs)', 'CBC', 'Amylase/Lipase'],
    typicalTreatments: ['IV Fluids', 'Broad-spectrum antibiotics', 'Cholecystectomy referral']
  },
  {
    id: 'pancreatitis',
    name: 'Acute Pancreatitis',
    description: 'Inflammatory condition of the pancreas characterized by premature activation of digestive enzymes.',
    category: 'Gastroenterology',
    typicalSymptoms: ['Epigastric pain radiating to back', 'Nausea', 'Vomiting', 'Alleviated by leaning forward'],
    typicalSigns: ['Epigastric tenderness', 'Distended abdomen', 'Grey-Turner sign (rare)', 'Cullen sign (rare)'],
    typicalInvestigations: ['Serum Lipase (diagnostic)', 'Serum Amylase', 'Ultrasound RUQ (gallstone check)', 'CT Abdomen'],
    typicalTreatments: ['Aggressive IV hydration', 'Analgesics (Morphine)', 'NPO status (resting gut)']
  },

  // Neurology (3)
  {
    id: 'stroke',
    name: 'Acute Ischemic Stroke',
    description: 'Focal neurological deficits caused by vascular occlusion and cerebral ischemia.',
    category: 'Neurology',
    typicalSymptoms: ['Sudden weakness/numbness', 'Dysarthria', 'Facial droop', 'Aphasia', 'Visual loss'],
    typicalSigns: ['Hemiparesis', 'Facial asymmetry', 'Babinski sign', 'Pronator drift'],
    typicalInvestigations: ['CT Brain (non-contrast, diagnostic)', 'MRI Brain', 'Fingerstick Glucose (rule out hypo)', 'CBC'],
    typicalTreatments: ['rTPA (Alteplase) within 4.5h', 'Endovascular thrombectomy', 'Aspirin (post-hemorrhage rule out)']
  },
  {
    id: 'epilepsy',
    name: 'Epileptic Seizure',
    description: 'Transient paroxysmal event caused by abnormal synchronous electrical activity in the brain.',
    category: 'Neurology',
    typicalSymptoms: ['Convulsions', 'Loss of consciousness', 'Aura (prior)', 'Post-ictal confusion'],
    typicalSigns: ['Tonic-clonic movements', 'Lateral tongue biting', 'Urinary incontinence', 'Post-ictal lethargy'],
    typicalInvestigations: ['Electroencephalogram (EEG)', 'CT/MRI Brain', 'BMP (electrolytes check)', 'Serum Prolactin'],
    typicalTreatments: ['Lorazepam IV (abort active seizure)', 'Levetiracetam', 'Phenytoin', 'Airway protection']
  },
  {
    id: 'meningitis',
    name: 'Acute Bacterial Meningitis',
    description: 'Inflammatory infection of the meninges surrounding the brain and spinal cord.',
    category: 'Neurology',
    typicalSymptoms: ['Fever', 'Severe headache', 'Photophobia', 'Stiff neck', 'Altered mental status'],
    typicalSigns: ['Nuchal rigidity', 'Kernig sign', 'Brudzinski sign', 'Petechial rash (Meningococcal)'],
    typicalInvestigations: ['Lumbar Puncture (CSF analysis)', 'Blood Cultures', 'CT Brain (prior to LP if indicated)', 'CBC'],
    typicalTreatments: ['Ceftriaxone IV', 'Vancomycin IV', 'Dexamethasone IV (prior to antibiotics)', 'Isolation']
  },

  // Endocrinology (3)
  {
    id: 'type2-diabetes',
    name: 'Type 2 Diabetes Mellitus',
    description: 'Metabolic disorder characterized by insulin resistance and relative insulin deficiency.',
    category: 'Endocrinology',
    typicalSymptoms: ['Polyuria', 'Polydipsia', 'Fatigue', 'Blurred vision', 'Slow healing wounds'],
    typicalSigns: ['Acanthosis nigricans', 'Decreased sensation in feet (neuropathy)'],
    typicalInvestigations: ['HbA1c', 'Fasting Blood Glucose', 'Random Blood Glucose', 'Lipid Panel'],
    typicalTreatments: ['Metformin', 'Glipizide', 'Empagliflozin', 'Dietary controls']
  },
  {
    id: 'dka',
    name: 'Diabetic Ketoacidosis (DKA)',
    description: 'Life-threatening complication of diabetes characterized by triad of hyperglycemia, ketosis, and metabolic acidosis.',
    category: 'Endocrinology',
    typicalSymptoms: ['Nausea', 'Abdominal pain', 'Vomiting', 'Polyuria', 'Polydipsia'],
    typicalSigns: ['Kussmaul breathing', 'Fruity odor breath', 'Dehydration signs', 'Tachycardia'],
    typicalInvestigations: ['BMP (electrolytes/anion gap)', 'Blood/Urine Ketones', 'Arterial Blood Gas (ABG)', 'HbA1c'],
    typicalTreatments: ['Aggressive saline infusion', 'Insulin drip (0.1 U/kg/h)', 'Potassium replacement']
  },
  {
    id: 'hypoglycemia',
    name: 'Acute Hypoglycemia',
    description: 'Abnormally low blood glucose concentration, typically secondary to insulin or sulfonylurea therapy.',
    category: 'Endocrinology',
    typicalSymptoms: ['Sweating', 'Tremors', 'Confusion', 'Palpitations', 'Agitation'],
    typicalSigns: ['Diaphoresis', 'Tachycardia', 'Altered sensorium', 'Dilated pupils'],
    typicalInvestigations: ['Fingerstick blood glucose (immediate)', 'Serum Insulin level'],
    typicalTreatments: ['Oral fast-acting glucose', 'Dextrose IV (D50W)', 'Glucagon IM']
  },

  // Nephrology (3)
  {
    id: 'aki',
    name: 'Acute Kidney Injury (AKI)',
    description: 'Rapid decrease in kidney function resulting in retention of nitrogenous waste products.',
    category: 'Nephrology',
    typicalSymptoms: ['Decreased urine output', 'Nausea', 'Weakness', 'Generalized swelling'],
    typicalSigns: ['Fluid overload (edema, rales)', 'Asterixis (uremic encephalopathy)'],
    typicalInvestigations: ['Serum Creatinine & BUN', 'Urinalysis', 'BMP (potassium check)', 'Renal Ultrasound'],
    typicalTreatments: ['Intravenous hydration (pre-renal)', 'Discontinue nephrotoxic drugs', 'Furosemide']
  },
  {
    id: 'ckd',
    name: 'Chronic Kidney Disease (CKD)',
    description: 'Gradual, progressive loss of kidney function over a period of months or years.',
    category: 'Nephrology',
    typicalSymptoms: ['Fatigue', 'Pruritus', 'Uremic frost', 'Loss of appetite'],
    typicalSigns: ['Pallor', 'Edema', 'Pericardial rub (uremic pericarditis)'],
    typicalInvestigations: ['GFR calculation', 'Creatinine/BUN', 'Urinalysis (protein)', 'Renal Ultrasound'],
    typicalTreatments: ['Enalapril (proteinuria check)', 'Sodium bicarbonate', 'Erythropoietin (anemia)', 'Dialysis']
  },
  {
    id: 'uti',
    name: 'Urinary Tract Infection (UTI)',
    description: 'Bacterial infection of the bladder or urethra, which can migrate to upper renal tracts.',
    category: 'Nephrology',
    typicalSymptoms: ['Dysuria', 'Frequency', 'Urgency', 'Suprapubic pain', 'Hematuria'],
    typicalSigns: ['Suprapubic tenderness', 'Low-grade fever'],
    typicalInvestigations: ['Urine Dipstick', 'Urinalysis & Microscopy', 'Urine Culture'],
    typicalTreatments: ['Nitrofurantoin', 'Trimethoprim/Sulfamethoxazole', 'Hydration']
  },

  // Infectious Diseases & Emergencies (5)
  {
    id: 'dengue',
    name: 'Dengue Fever',
    description: 'Mosquito-borne viral infection caused by Dengue virus, presenting as acute febrile illness.',
    category: 'Infectious Disease',
    typicalSymptoms: ['High fever', 'Retro-orbital pain', 'Severe myalgia (breakbone fever)', 'Rash', 'Headache'],
    typicalSigns: ['Petechiae', 'Thrombocytopenia indicators', 'Maculopapular rash'],
    typicalInvestigations: ['Dengue NS1 Antigen', 'CBC (leukopenia, thrombocytopenia)', 'LFTs'],
    typicalTreatments: ['Supportive hydration', 'Paracetamol (avoid NSAIDs due to bleeding risks)']
  },
  {
    id: 'malaria',
    name: 'Malaria',
    description: 'Parasitic infection caused by Plasmodium species, transmitted through female Anopheles mosquitoes.',
    category: 'Infectious Disease',
    typicalSymptoms: ['Cyclical fevers', 'Chills', 'Sweating', 'Fatigue', 'Headache'],
    typicalSigns: ['Splenomegaly', 'Hepatomegaly', 'Jaundice', 'Pallor'],
    typicalInvestigations: ['Thick & Thin Blood Smear (Gold standard)', 'Rapid Diagnostic Test (RDT)', 'CBC'],
    typicalTreatments: ['Artemether/Lumefantrine', 'Chloroquine', 'Primaquine']
  },
  {
    id: 'sepsis',
    name: 'Sepsis / Septic Shock',
    description: 'Life-threatening organ dysfunction caused by a dysregulated host response to infection.',
    category: 'Infectious Disease',
    typicalSymptoms: ['Shivering', 'Extreme pain', 'Shortness of breath', 'High heart rate'],
    typicalSigns: ['Fever (>38.3C) or Hypothermia (<36C)', 'Hypotension (MAP < 65)', 'Tachycardia', 'Altered mental status'],
    typicalInvestigations: ['Blood Lactate (critical)', 'Blood Cultures x 2', 'CBC', 'Chest X-Ray', 'BMP'],
    typicalTreatments: ['Broad-spectrum antibiotics within 1h', '30 mL/kg saline fluids', 'Norepinephrine vasopressor']
  },
  {
    id: 'anaphylaxis',
    name: 'Acute Anaphylaxis',
    description: 'Severe, life-threatening, systemic hypersensitivity reaction affecting airways, breathing, or circulation.',
    category: 'Emergency Medicine',
    typicalSymptoms: ['Pruritus', 'Swelling of lips/tongue', 'Dyspnea', 'Feeling of impending doom'],
    typicalSigns: ['Urticaria (hives)', 'Stridor/Wheezing', 'Hypotension', 'Angioedema'],
    typicalInvestigations: ['Clinical diagnosis (immediate treatment)', 'Serum Tryptase (retrospective)'],
    typicalTreatments: ['Intramuscular Epinephrine (0.3mg, 1:1000)', 'Salbutamol nebulizer', 'IV Fluids', 'Diphenhydramine']
  },
  {
    id: 'organophosphate-poisoning',
    name: 'Organophosphate Poisoning',
    description: 'Inhibition of acetylcholinesterase by organophosphate pesticides, leading to cholinergic crisis.',
    category: 'Emergency Medicine',
    typicalSymptoms: ['Salivation', 'Lacrimation', 'Urination', 'Defecation', 'Diarrhea', 'Emesis'],
    typicalSigns: ['Miosis (pinpoint pupils)', 'Bradycardia', 'Bronchoconstriction', 'Fasciculations'],
    typicalInvestigations: ['Serum Cholinesterase activity', 'ECG (QT prolongation/bradycardia)'],
    typicalTreatments: ['Atropine IV (repeat until dried secretions)', 'Pralidoxime (2-PAM)', 'Decontamination']
  }
];

// Seeding 15 Handcrafted Clinical Cases across Cardiology, Respiratory, GI, Neurology, and Endocrinology
// Non-developers can easily add new cases here by following this structure.
export const CASES: ClinicalCase[] = [
  // CASE 1: MI (STEMI) - EASY
  {
    id: 'case-mi-01',
    diseaseId: 'mi',
    title: 'Sudden Retrosternal Pressure',
    difficulty: 'easy',
    severity: 'moderate',
    age: 54,
    sex: 'Male',
    occupation: 'Factory Supervisor',
    personality: 'Anxious',
    historianQuality: 'Excellent Historian',
    chiefComplaint: '"I feel this crushing pressure in my chest, and it\'s moving down my left arm."',
    historySummary: '54yo male factory supervisor with no significant past history presents with sudden retrosternal pressure starting 2 hours ago. Describes pain as crushing, 8/10. Associated with dyspnea and sweating.',
    vitalSigns: { temp: 36.9, hr: 98, bp: '142/88', spo2: 95, rr: 20 },
    riskFactors: ['Smoking (30 pack-years)', 'Family history of coronary artery disease'],
    signs: {
      general: 'Diaphoretic, clutching chest, anxious.',
      cardiovascular: 'Heart sounds: S1/S2 audible, soft S4, no murmurs. JVD normal.',
      respiratory: 'Lungs clear bilaterally on auscultation.',
      gastrointestinal: 'Abdomen soft, non-tender, active bowel sounds.',
      neurological: 'Alert and oriented x 3, cranial nerves intact, no motor deficit.'
    },
    investigations: {
      ecg: {
        value: 'ST-segment elevation in V1-V4',
        abnormal: true,
        ecgWaveformType: 'st-elevation',
        ecgInterpretation: '12-lead ECG reveals 3mm ST-segment elevation in leads V1-V4.'
      },
      troponin: {
        value: 1.42,
        abnormal: true
      },
      cbc: {
        value: 'WBC 11.2k/uL, Hgb 14.8 g/dL, Plt 280k/uL',
        abnormal: false
      },
      cxr: {
        report: 'PA/AP Chest View:\nNo acute pulmonary infiltrates or cardiomegaly.\nBilateral lung fields are clear. Costophrenic angles are sharp.\nCardiac silhouette is within normal limits for size and contour.',
        abnormal: false
      }
    },
    treatments: {
      aspirin: { correct: true, consequence: 'Inhibits platelet aggregation.', outcomeEffect: 15 },
      clopidogrel: { correct: true, consequence: 'Dual antiplatelet therapy completed.', outcomeEffect: 15 },
      nitroglycerin: { correct: true, consequence: 'Sublingual tablet relieves chest discomfort.', outcomeEffect: 10 },
      oxygen: { correct: true, consequence: 'Increases myocardial oxygenation.', outcomeEffect: 5 },
      heparin: { correct: true, consequence: 'Anticoagulation initiated.', outcomeEffect: 10 }
    },
    procedures: {
      intubation: { correct: false, outcomeEffect: -20 },
      defibrillation: { correct: false, outcomeEffect: -25 }
    },
    surgicalReferralNeeded: true,
    correctSurgicalSpecialty: 'cardiology', // Refers to cath lab PCI intervention
    correctDiagnosisId: 'mi',
    learningObjectives: ['Recognize STEMI on 12-lead ECG.', 'Apply dual antiplatelet therapy immediately.', 'Refer urgently for coronary angiography.'],
    historyDetails: {
    "presentIllness": "About two hours ago, I was sitting at my desk when this sudden, crushing pressure hit me right in the middle of my chest. It felt like an elephant was standing on my chest. Shortly after, the pain started moving down my left shoulder and arm. I started sweating heavily and felt extremely short of breath.",
    "pastHistory": "I don't have any major medical conditions. I haven't been to a doctor in years, to be honest. I usually feel fine.",
    "medications": "I don't take any regular medications. Sometimes I take an ibuprofen for back pain, but that's about it. No allergies.",
    "familyHistory": "My father died of a sudden heart attack when he was 52. My mother has high blood pressure, but she is still doing okay.",
    "socialHistory": "I work as a supervisor at a manufacturing plant, which can be quite stressful. I've smoked about a pack of cigarettes a day for the last 30 years. I drink a few beers on weekends.",
    "lifestyle": "My diet is mostly fast food and quick meals since I work long hours. I don't really get any exercise other than walking around the factory floor.",
    "symptomsDetail": "The pain is a constant, heavy pressure, about an 8 out of 10. It hasn't let up at all since it started. It radiates down my left arm and up towards my jaw. Taking deep breaths doesn't make it better or worse."
},
    examination: {
    "general": {
        "appearance": {
            "finding": "Visibly diaphoretic, clutching chest, extremely anxious.",
            "abnormal": true,
            "duration": 2
        },
        "skin": {
            "finding": "Skin is pale, cool, clammy, and heavily diaphoretic.",
            "abnormal": true,
            "duration": 2
        },
        "extremities": {
            "finding": "No finger clubbing, no cyanosis, no peripheral edema. Capillary refill < 2 seconds.",
            "abnormal": false,
            "duration": 2
        },
        "hydration": {
            "finding": "Skin turgor is normal, mucous membranes are moist.",
            "abnormal": false,
            "duration": 2
        }
    },
    "cardiovascular": {
        "inspection": {
            "finding": "No visible surgical scars or abnormal chest wall pulsations.",
            "abnormal": false,
            "duration": 2
        },
        "palpation": {
            "finding": "Apex beat palpated in the 5th intercostal space, midclavicular line. No thrills or heaves.",
            "abnormal": false,
            "duration": 3
        },
        "auscultation": {
            "finding": "Dual heart sounds S1 and S2 with an audible S4 gallop rhythm. No murmurs.",
            "abnormal": true,
            "duration": 5
        },
        "perfusion": {
            "finding": "JVP is normal (< 3 cm above sternal angle). Radial and dorsalis pedis pulses are equal and synchronous.",
            "abnormal": false,
            "duration": 3
        }
    },
    "respiratory": {
        "inspection": {
            "finding": "Chest is symmetric, normal respiratory effort, no accessory muscle use.",
            "abnormal": false,
            "duration": 2
        },
        "palpation": {
            "finding": "Trachea is midline, symmetric chest expansion.",
            "abnormal": false,
            "duration": 2
        },
        "percussion": {
            "finding": "Resonant percussion note throughout all lung fields.",
            "abnormal": false,
            "duration": 3
        },
        "auscultation": {
            "finding": "Vesicular breath sounds, clear bilaterally. No crackles or wheezes.",
            "abnormal": false,
            "duration": 5
        }
    },
    "gastrointestinal": {
        "inspection": {
            "finding": "Abdomen is flat, symmetric, no visible scars or distension.",
            "abnormal": false,
            "duration": 2
        },
        "palpation": {
            "finding": "Abdomen is soft, non-tender, no guarding, rigidity, or organomegaly.",
            "abnormal": false,
            "duration": 4
        },
        "percussion": {
            "finding": "Tympanitic note globally, no shifting dullness.",
            "abnormal": false,
            "duration": 3
        },
        "auscultation": {
            "finding": "Bowel sounds are active and normal in all four quadrants.",
            "abnormal": false,
            "duration": 3
        }
    },
    "neurological": {
        "mentalStatus": {
            "finding": "Fully oriented to time, place, and person. GCS 15.",
            "abnormal": false,
            "duration": 2
        },
        "cranialNerves": {
            "finding": "Cranial nerves II-XII are intact. Pupils are equal, round, and reactive to light (PEARL). No facial droop.",
            "abnormal": false,
            "duration": 4
        },
        "motor": {
            "finding": "Motor strength 5/5 in all extremities, normal tone, reflexes 2+ globally, Babinski negative.",
            "abnormal": false,
            "duration": 5
        },
        "sensory": {
            "finding": "Sensation to light touch and pinprick is intact and equal bilaterally.",
            "abnormal": false,
            "duration": 4
        },
        "coordination": {
            "finding": "Coordination is normal. Finger-to-nose and heel-to-shin test completed accurately bilaterally.",
            "abnormal": false,
            "duration": 4
        }
    }
},
    comorbidities: ['Hyperlipidemia']
  },

  // CASE 2: MI (NSTEMI) - HARD
  {
    id: 'case-mi-02',
    diseaseId: 'mi',
    title: 'Silent Epigastric Burning',
    difficulty: 'hard',
    severity: 'severe',
    age: 72,
    sex: 'Female',
    occupation: 'Retired Teacher',
    personality: 'Reserved',
    historianQuality: 'Average Historian',
    chiefComplaint: '"I have this burning feeling in my stomach. I thought it was indigestion, but it won\'t go away."',
    historySummary: '72yo female retired teacher with Type 2 Diabetes and Hypertension presents with epigastric burning starting 6 hours ago. Lacks typical chest pain, presenting instead with mild nausea and severe fatigue.',
    vitalSigns: { temp: 37.0, hr: 84, bp: '118/76', spo2: 94, rr: 18 },
    riskFactors: ['Type 2 Diabetes Mellitus', 'Essential Hypertension', 'Sedentary lifestyle'],
    signs: {
      general: 'Pale, fatigued, breathing slightly heavily.',
      cardiovascular: 'Heart sounds: S1/S2 audible, no S3 or S4. Carotid pulses equal.',
      respiratory: 'Lungs clear. Normal expansion.',
      gastrointestinal: 'Epigastrium mildly tender to palpation, but soft. No rebound.',
      neurological: 'Alert and oriented.'
    },
    investigations: {
      ecg: {
        value: 'ST-segment depression in II, III, aVF',
        abnormal: true,
        ecgWaveformType: 'st-depression',
        ecgInterpretation: 'ECG reveals T-wave inversions and ST-segment depression in inferior leads II, III, and aVF. No ST elevations.'
      },
      troponin: {
        value: 0.88,
        abnormal: true
      },
      amylase_lipase: {
        value: 'Lipase: 34 U/L, Amylase: 62 U/L',
        abnormal: false
      },
      cxr: {
        report: 'PA Chest View:\nLungs clear. No focal infiltrates or consolidation.\nNormal cardiac silhouette and mediastinum.',
        abnormal: false
      }
    },
    treatments: {
      aspirin: { correct: true, consequence: 'Antiplatelet therapy initiated.', outcomeEffect: 15 },
      heparin: { correct: true, consequence: 'Anticoagulation commenced.', outcomeEffect: 15 },
      nitroglycerin: { correct: true, consequence: 'Epigastric burn (anginal equivalent) improves.', outcomeEffect: 10 }
    },
    procedures: {
      intubation: { correct: false, outcomeEffect: -20 }
    },
    surgicalReferralNeeded: true,
    correctSurgicalSpecialty: 'cardiology',
    correctDiagnosisId: 'mi',
    learningObjectives: ['Understand atypical presentations of MI in elderly diabetic females.', 'Differentiate NSTEMI from peptic ulcers or pancreatitis.', 'Commence antiplatelet and heparin therapy.'],
    historyDetails: {
    "presentIllness": "I've had this burning feeling in my upper stomach for about six hours now. I initially thought it was just indigestion or acid reflux from lunch, so I took some antacids, but it hasn't helped at all. I also feel incredibly tired and slightly sick to my stomach, though I haven't vomited.",
    "pastHistory": "I have Type 2 Diabetes, which was diagnosed about ten years ago, and high blood pressure. I also have some mild kidney issues that my doctor has been monitoring.",
    "medications": "I take Metformin 1000mg twice a day for my diabetes, and Lisinopril 20mg daily for my blood pressure. I am not allergic to any medications.",
    "familyHistory": "My mother had diabetes and my brother had a stroke in his late sixties. No direct history of early heart attacks that I know of.",
    "socialHistory": "I am a retired school teacher. I live alone since my husband passed away last year. I have never smoked and I rarely drink alcohol.",
    "lifestyle": "I try to walk in the garden, but I've been feeling quite sluggish lately. My diet is relatively low-sugar, though it's hard cooking for one.",
    "symptomsDetail": "It's a dull, constant burning sensation in the epigastric area, maybe a 4 out of 10. It doesn't move to my back or arms. It feels a bit worse when I lie flat."
},
    examination: {
    "general": {
        "appearance": {
            "finding": "Frail, mildly somnolent, responds slowly to voice commands.",
            "abnormal": true,
            "duration": 2
        },
        "skin": {
            "finding": "Skin color is normal for ethnicity, warm and dry. No rashes.",
            "abnormal": false,
            "duration": 2
        },
        "extremities": {
            "finding": "No finger clubbing, no cyanosis, no peripheral edema. Capillary refill < 2 seconds.",
            "abnormal": false,
            "duration": 2
        },
        "hydration": {
            "finding": "Skin turgor is normal, mucous membranes are moist.",
            "abnormal": false,
            "duration": 2
        }
    },
    "cardiovascular": {
        "inspection": {
            "finding": "No visible surgical scars or abnormal chest wall pulsations.",
            "abnormal": false,
            "duration": 2
        },
        "palpation": {
            "finding": "Apex beat palpated in the 5th intercostal space, midclavicular line. No thrills or heaves.",
            "abnormal": false,
            "duration": 3
        },
        "auscultation": {
            "finding": "Heart sounds S1 and S2 are normal. No murmurs, rubs, or gallops.",
            "abnormal": false,
            "duration": 5
        },
        "perfusion": {
            "finding": "JVP is normal (< 3 cm above sternal angle). Radial and dorsalis pedis pulses are equal and synchronous.",
            "abnormal": false,
            "duration": 3
        }
    },
    "respiratory": {
        "inspection": {
            "finding": "Chest is symmetric, normal respiratory effort, no accessory muscle use.",
            "abnormal": false,
            "duration": 2
        },
        "palpation": {
            "finding": "Trachea is midline, symmetric chest expansion.",
            "abnormal": false,
            "duration": 2
        },
        "percussion": {
            "finding": "Resonant percussion note throughout all lung fields.",
            "abnormal": false,
            "duration": 3
        },
        "auscultation": {
            "finding": "Vesicular breath sounds, clear bilaterally. No crackles or wheezes.",
            "abnormal": false,
            "duration": 5
        }
    },
    "gastrointestinal": {
        "inspection": {
            "finding": "Abdomen is flat, symmetric, no visible scars or distension.",
            "abnormal": false,
            "duration": 2
        },
        "palpation": {
            "finding": "Epigastrium mildly tender to palpation, but soft. No guarding or rebound.",
            "abnormal": true,
            "duration": 4
        },
        "percussion": {
            "finding": "Tympanitic note globally, no shifting dullness.",
            "abnormal": false,
            "duration": 3
        },
        "auscultation": {
            "finding": "Bowel sounds are active and normal in all four quadrants.",
            "abnormal": false,
            "duration": 3
        }
    },
    "neurological": {
        "mentalStatus": {
            "finding": "Fully oriented to time, place, and person. GCS 15.",
            "abnormal": false,
            "duration": 2
        },
        "cranialNerves": {
            "finding": "Cranial nerves II-XII are intact. Pupils are equal, round, and reactive to light (PEARL). No facial droop.",
            "abnormal": false,
            "duration": 4
        },
        "motor": {
            "finding": "Motor strength 5/5 in all extremities, normal tone, reflexes 2+ globally, Babinski negative.",
            "abnormal": false,
            "duration": 5
        },
        "sensory": {
            "finding": "Sensation to light touch and pinprick is intact and equal bilaterally.",
            "abnormal": false,
            "duration": 4
        },
        "coordination": {
            "finding": "Coordination is normal. Finger-to-nose and heel-to-shin test completed accurately bilaterally.",
            "abnormal": false,
            "duration": 4
        }
    }
},
    comorbidities: ['Chronic Kidney Disease Stage 3']
  },

  // CASE 3: Asthma Exacerbation - EASY
  {
    id: 'case-asthma-01',
    diseaseId: 'asthma',
    title: 'Tight Chest and Nocturnal Cough',
    difficulty: 'easy',
    severity: 'moderate',
    age: 22,
    sex: 'Female',
    occupation: 'University Student',
    personality: 'Anxious',
    historianQuality: 'Excellent Historian',
    chiefComplaint: '"My chest feels so tight, and I can\'t stop wheezing since I played tennis in the dust yesterday."',
    historySummary: '22yo female university student with a history of childhood asthma presents with severe shortness of breath, wheezing, and tight chest. Using Albuterol inhaler every 30 minutes at home without significant relief.',
    vitalSigns: { temp: 37.2, hr: 104, bp: '124/78', spo2: 93, rr: 24 },
    riskFactors: ['Childhood Asthma history', 'Allergies to dust mites'],
    signs: {
      general: 'Speaking in short sentences, visibly tachypneic, alert.',
      cardiovascular: 'Tachycardia, heart sounds S1/S2 normal.',
      respiratory: 'Diffuse expiratory wheezing heard throughout both lung fields. Prolonged expiratory phase.',
      gastrointestinal: 'Soft, non-tender.',
      neurological: 'Fully alert.'
    },
    investigations: {
      peak_flow: {
        value: 210,
        abnormal: true
      },
      cxr: {
        report: 'Chest X-Ray (PA View):\nHyperinflation of both lung fields with flattening of the diaphragms.\nNo focal consolidations, pulmonary edema, or pleural effusion.\nNo evidence of pneumothorax.',
        abnormal: false
      },
      cbc: {
        value: 'WBC 7.8k/uL, Hgb 14.2 g/dL, Platelets: 290k/uL. Eosinophils: 6% (mildly elevated)',
        abnormal: false
      }
    },
    treatments: {
      albuterol: { correct: true, consequence: 'Nebulized bronchodilator opens airways.', outcomeEffect: 20 },
      prednisolone: { correct: true, consequence: 'Oral corticosteroid reduces airway swelling.', outcomeEffect: 15 },
      oxygen: { correct: true, consequence: 'Saturations improve to 98% on nasal cannula.', outcomeEffect: 10 }
    },
    procedures: {
      intubation: { correct: false, outcomeEffect: -30 }
    },
    surgicalReferralNeeded: false,
    correctDiagnosisId: 'asthma',
    learningObjectives: ['Measure Peak Flow to gauge asthma severity.', 'Use short-acting beta agonists and oral corticosteroids immediately.', 'Recognize indicators of severe asthma.'],
    historyDetails: {
    "presentIllness": "My chest started feeling really tight yesterday evening after I played tennis outdoors on a dry, dusty court. I woke up several times during the night coughing and wheezing. I've been using my blue Albuterol rescue inhaler every 30 minutes today, but it's only helping for a few minutes before the tightness returns.",
    "pastHistory": "I was diagnosed with asthma when I was seven years old. I also have seasonal allergies and eczema.",
    "medications": "I use an Albuterol inhaler as needed. I was prescribed a brown preventer inhaler, but I haven't used it in months because I felt fine. No allergies.",
    "familyHistory": "My mother has asthma and eczema as well, and my younger sister has severe food allergies.",
    "socialHistory": "I am a university student studying biology. I live in a shared student house. I don't smoke, but some of my housemates vape indoors. I drink socially on weekends.",
    "lifestyle": "I try to stay active by playing tennis. I eat typical student food, but I try to keep it balanced. I have a lot of dust in my room which might be triggering this.",
    "symptomsDetail": "My chest feels very tight, like it's being squeezed by a band. I have a dry, hacking cough and loud wheezing when I breathe out. I feel quite short of breath even when sitting still."
},
    examination: {
    "general": {
        "appearance": {
            "finding": "Speaking in short sentences, tachypneic, using accessory neck muscles.",
            "abnormal": true,
            "duration": 2
        },
        "skin": {
            "finding": "Skin color is normal for ethnicity, warm and dry. No rashes.",
            "abnormal": false,
            "duration": 2
        },
        "extremities": {
            "finding": "No finger clubbing, no cyanosis, no peripheral edema. Capillary refill < 2 seconds.",
            "abnormal": false,
            "duration": 2
        },
        "hydration": {
            "finding": "Skin turgor is normal, mucous membranes are moist.",
            "abnormal": false,
            "duration": 2
        }
    },
    "cardiovascular": {
        "inspection": {
            "finding": "No visible surgical scars or abnormal chest wall pulsations.",
            "abnormal": false,
            "duration": 2
        },
        "palpation": {
            "finding": "Apex beat palpated in the 5th intercostal space, midclavicular line. No thrills or heaves.",
            "abnormal": false,
            "duration": 3
        },
        "auscultation": {
            "finding": "Tachycardia heard, otherwise heart sounds normal. No murmurs.",
            "abnormal": true,
            "duration": 5
        },
        "perfusion": {
            "finding": "JVP is normal (< 3 cm above sternal angle). Radial and dorsalis pedis pulses are equal and synchronous.",
            "abnormal": false,
            "duration": 3
        }
    },
    "respiratory": {
        "inspection": {
            "finding": "Chest expansion symmetric, but marked tachypnea and accessory neck muscle pull.",
            "abnormal": true,
            "duration": 2
        },
        "palpation": {
            "finding": "Trachea is midline, symmetric chest expansion.",
            "abnormal": false,
            "duration": 2
        },
        "percussion": {
            "finding": "Hyper-resonant percussion note globally, suggesting hyperinflation.",
            "abnormal": true,
            "duration": 3
        },
        "auscultation": {
            "finding": "Diffuse expiratory wheezing heard bilaterally throughout both lung fields. Prolonged expiratory phase.",
            "abnormal": true,
            "duration": 5
        }
    },
    "gastrointestinal": {
        "inspection": {
            "finding": "Abdomen is flat, symmetric, no visible scars or distension.",
            "abnormal": false,
            "duration": 2
        },
        "palpation": {
            "finding": "Abdomen is soft, non-tender, no guarding, rigidity, or organomegaly.",
            "abnormal": false,
            "duration": 4
        },
        "percussion": {
            "finding": "Tympanitic note globally, no shifting dullness.",
            "abnormal": false,
            "duration": 3
        },
        "auscultation": {
            "finding": "Bowel sounds are active and normal in all four quadrants.",
            "abnormal": false,
            "duration": 3
        }
    },
    "neurological": {
        "mentalStatus": {
            "finding": "Fully oriented to time, place, and person. GCS 15.",
            "abnormal": false,
            "duration": 2
        },
        "cranialNerves": {
            "finding": "Cranial nerves II-XII are intact. Pupils are equal, round, and reactive to light (PEARL). No facial droop.",
            "abnormal": false,
            "duration": 4
        },
        "motor": {
            "finding": "Motor strength 5/5 in all extremities, normal tone, reflexes 2+ globally, Babinski negative.",
            "abnormal": false,
            "duration": 5
        },
        "sensory": {
            "finding": "Sensation to light touch and pinprick is intact and equal bilaterally.",
            "abnormal": false,
            "duration": 4
        },
        "coordination": {
            "finding": "Coordination is normal. Finger-to-nose and heel-to-shin test completed accurately bilaterally.",
            "abnormal": false,
            "duration": 4
        }
    }
},
    comorbidities: ['Allergic Rhinitis']
  },

  // CASE 4: Asthma (Acute Severe) - MEDIUM
  {
    id: 'case-asthma-02',
    diseaseId: 'asthma',
    title: 'Silent Chest',
    difficulty: 'medium',
    severity: 'moderate',
    age: 29,
    sex: 'Male',
    occupation: 'Baker',
    personality: 'Confused',
    historianQuality: 'Poor Historian',
    chiefComplaint: '"I... can\'t... breathe..." (speaks in single words)',
    historySummary: '29yo male baker with chronic asthma presents with severe respiratory distress. Visibly struggling to breathe, using accessory neck muscles. Lacks visible wheezing on entry, presenting with high-density hypoxia.',
    vitalSigns: { temp: 37.3, hr: 128, bp: '138/92', spo2: 88, rr: 32 },
    riskFactors: ['Flour dust exposure at work', 'Previous ICU admission for asthma'],
    signs: {
      general: 'Agitated, confused, diaphoretic, using accessory muscles.',
      cardiovascular: 'Severe tachycardia. Pulsus paradoxus present.',
      respiratory: 'Auscultation reveals very quiet breath sounds globally. "Silent chest" with minimal air movement.',
      gastrointestinal: 'Soft.',
      neurological: 'Somnolent, confused (impending hypercapnic respiratory failure).'
    },
    investigations: {
      abg: {
        value: 'pH 7.34, pCO2 44 mmHg, pO2 58 mmHg, HCO3 23 mmol/L',
        abnormal: true
      },
      cxr: {
        report: 'Portable AP Chest View:\nLungs are hyperinflated. Diaphragms are somewhat flattened.\nClear pulmonary parenchyma. No focal consolidation, pneumothorax, or pleural effusion.',
        abnormal: false
      }
    },
    treatments: {
      albuterol: { correct: true, consequence: 'Nebulized bronchodilators administered continuously.', outcomeEffect: 20 },
      oxygen: { correct: true, consequence: 'High-flow face mask oxygen raises sat to 94%.', outcomeEffect: 15 },
      heparin: { correct: false, consequence: 'No effect, increases bleeding risks.', outcomeEffect: -10 }
    },
    procedures: {
      intubation: { correct: true, consequence: 'Intubation performed successfully as patient became obtunded.', outcomeEffect: 20 }
    },
    surgicalReferralNeeded: false,
    correctDiagnosisId: 'asthma',
    learningObjectives: ['Identify "silent chest" as a sign of critical, life-threatening asthma.', 'Interpret a normal PaCO2 on ABG during tachypnea as respiratory fatigue.', 'Ready intubation equipment immediately.'],
    historyDetails: {
    "presentIllness": "Cannot... breathe... Chest... so... tight... Started... this morning... at... work... Inhaler... not... working...",
    "pastHistory": "Severe... asthma... since... childhood... Was... in... the... ICU... last... year... for... a... bad... attack...",
    "medications": "Symbicort... daily... Albuterol... inhaler... often... No... allergies...",
    "familyHistory": "Don't... know... Dad... had... breathing... issues...",
    "socialHistory": "Baker... work... around... flour... all... day... Never... smoked...",
    "lifestyle": "Work... is... active... but... hard... to... breathe... around... the... ovens...",
    "symptomsDetail": "Air... won't... go... in... or... out... Constant... gasping..."
},
    examination: {
    "general": {
        "appearance": {
            "finding": "Speaking in short sentences, tachypneic, using accessory neck muscles.",
            "abnormal": true,
            "duration": 2
        },
        "skin": {
            "finding": "Skin is cool and pale, with central cyanosis observed on lips.",
            "abnormal": true,
            "duration": 2
        },
        "extremities": {
            "finding": "No finger clubbing, no cyanosis, no peripheral edema. Capillary refill < 2 seconds.",
            "abnormal": false,
            "duration": 2
        },
        "hydration": {
            "finding": "Skin turgor is normal, mucous membranes are moist.",
            "abnormal": false,
            "duration": 2
        }
    },
    "cardiovascular": {
        "inspection": {
            "finding": "No visible surgical scars or abnormal chest wall pulsations.",
            "abnormal": false,
            "duration": 2
        },
        "palpation": {
            "finding": "Apex beat palpated in the 5th intercostal space, midclavicular line. No thrills or heaves.",
            "abnormal": false,
            "duration": 3
        },
        "auscultation": {
            "finding": "Heart sounds rapid, no murmurs.",
            "abnormal": true,
            "duration": 5
        },
        "perfusion": {
            "finding": "Pulsus paradoxus is present. Capillary refill normal.",
            "abnormal": true,
            "duration": 3
        }
    },
    "respiratory": {
        "inspection": {
            "finding": "Chest expansion symmetric, but marked tachypnea and accessory neck muscle pull.",
            "abnormal": true,
            "duration": 2
        },
        "palpation": {
            "finding": "Trachea is midline, symmetric chest expansion.",
            "abnormal": false,
            "duration": 2
        },
        "percussion": {
            "finding": "Hyper-resonant percussion note globally, suggesting hyperinflation.",
            "abnormal": true,
            "duration": 3
        },
        "auscultation": {
            "finding": "Very quiet breath sounds globally. High-pitched silent chest with minimal air entry.",
            "abnormal": true,
            "duration": 5
        }
    },
    "gastrointestinal": {
        "inspection": {
            "finding": "Abdomen is flat, symmetric, no visible scars or distension.",
            "abnormal": false,
            "duration": 2
        },
        "palpation": {
            "finding": "Abdomen is soft, non-tender, no guarding, rigidity, or organomegaly.",
            "abnormal": false,
            "duration": 4
        },
        "percussion": {
            "finding": "Tympanitic note globally, no shifting dullness.",
            "abnormal": false,
            "duration": 3
        },
        "auscultation": {
            "finding": "Bowel sounds are active and normal in all four quadrants.",
            "abnormal": false,
            "duration": 3
        }
    },
    "neurological": {
        "mentalStatus": {
            "finding": "Somnolent, lethargic, slow to respond, GCS 13.",
            "abnormal": true,
            "duration": 2
        },
        "cranialNerves": {
            "finding": "Cranial nerves II-XII are intact. Pupils are equal, round, and reactive to light (PEARL). No facial droop.",
            "abnormal": false,
            "duration": 4
        },
        "motor": {
            "finding": "Motor strength 5/5 in all extremities, normal tone, reflexes 2+ globally, Babinski negative.",
            "abnormal": false,
            "duration": 5
        },
        "sensory": {
            "finding": "Sensation to light touch and pinprick is intact and equal bilaterally.",
            "abnormal": false,
            "duration": 4
        },
        "coordination": {
            "finding": "Coordination is normal. Finger-to-nose and heel-to-shin test completed accurately bilaterally.",
            "abnormal": false,
            "duration": 4
        }
    }
},
    comorbidities: ['Eczema']
  },

  // CASE 5: Appendicitis - EASY
  {
    id: 'case-appendicitis-01',
    diseaseId: 'appendicitis',
    title: 'Migrating Abdominal Pain',
    difficulty: 'easy',
    severity: 'moderate',
    age: 18,
    sex: 'Male',
    occupation: 'High School Student',
    personality: 'Cooperative',
    historianQuality: 'Excellent Historian',
    chiefComplaint: '"My stomach started hurting around my belly button this morning, but now it\'s really sharp in the lower right side."',
    historySummary: '18yo male high school student presents with abdominal pain. Pain began as a dull ache periumbilically, then migrated to the right lower quadrant and became sharp. Associated with nausea, anorexia, and mild vomiting.',
    vitalSigns: { temp: 37.8, hr: 92, bp: '120/80', spo2: 99, rr: 16 },
    riskFactors: ['No major medical history'],
    signs: {
      general: 'Lying still, guarding abdomen on palpation.',
      cardiovascular: 'Normal S1/S2.',
      respiratory: 'Lungs clear.',
      gastrointestinal: 'Tenderness at McBurney point. Rovsing sign positive. Rebound tenderness present in RLQ.',
      neurological: 'Alert and fully responsive.'
    },
    investigations: {
      cbc: {
        value: 'WBC: 14.5 x10^9/L (H), Hb: 15.1 g/dL, Platelets: 320 x10^9/L. Neutrophils: 84% (H)',
        abnormal: true
      },
      us_abdomen: {
        report: 'Abdominal Ultrasound:\nLiver, gallbladder, and kidneys are normal in size and appearance.\nRight Lower Quadrant (RLQ): Visualization of a non-compressible, blind-ended tubular structure measuring 8mm in diameter.\nSurrounding free fluid and increased vascularity (target sign) noted. Findings are highly suggestive of acute appendicitis.',
        abnormal: true
      },
      urinalysis: {
        value: 'Color: Straw-colored, Nitrites: Negative, Leukocytes: Negative, Blood: Negative, Protein: Negative',
        abnormal: false,
        urineFindings: {
          color: 'Straw-colored',
          glucose: 'negative',
          protein: 'negative',
          ketones: 'negative',
          blood: 'negative',
          nitrite: 'negative',
          leukocytes: 'negative'
        }
      }
    },
    treatments: {
      fluids: { correct: true, consequence: 'IV saline hydration commenced.', outcomeEffect: 10 },
      aspirin: { correct: false, consequence: 'Increases bleeding risk for surgery.', outcomeEffect: -15 }
    },
    procedures: {
      intubation: { correct: false, outcomeEffect: -20 }
    },
    surgicalReferralNeeded: true,
    correctSurgicalSpecialty: 'general-surgery', // Appendectomy referral
    correctDiagnosisId: 'appendicitis',
    learningObjectives: ['Describe the typical pain migration of acute appendicitis.', 'Demonstrate Rovsing and McBurney signs.', 'Keep patient NPO and request surgical referral.'],
    historyDetails: {
    "presentIllness": "I woke up early this morning around 5 AM with a dull, nagging pain right around my belly button. I felt quite sick to my stomach and threw up once. Over the last few hours, the pain has shifted down to the lower right side of my stomach, and now it feels much sharper and worse, especially when I walk or move around.",
    "pastHistory": "I have no past medical conditions. I've never been hospitalized or had surgery.",
    "medications": "I don't take any medications or supplements. No drug allergies.",
    "familyHistory": "No major family history of gastrointestinal diseases. My father had his appendix out when he was a teenager.",
    "socialHistory": "I am a high school student in my senior year. I live with my parents. I don't smoke, drink, or use drugs.",
    "lifestyle": "I play soccer for my school team, so I am very active. I eat a normal diet.",
    "symptomsDetail": "The pain is now a sharp, constant ache in my lower right abdomen, about a 6 out of 10. It gets significantly worse if I cough, jump, or press on that area. I have no appetite at all today."
},
    examination: {
    "general": {
        "appearance": {
            "finding": "Lying completely still, visibly guarding his abdomen when moving.",
            "abnormal": true,
            "duration": 2
        },
        "skin": {
            "finding": "Skin color is normal for ethnicity, warm and dry. No rashes.",
            "abnormal": false,
            "duration": 2
        },
        "extremities": {
            "finding": "No finger clubbing, no cyanosis, no peripheral edema. Capillary refill < 2 seconds.",
            "abnormal": false,
            "duration": 2
        },
        "hydration": {
            "finding": "Skin turgor is normal, mucous membranes are moist.",
            "abnormal": false,
            "duration": 2
        }
    },
    "cardiovascular": {
        "inspection": {
            "finding": "No visible surgical scars or abnormal chest wall pulsations.",
            "abnormal": false,
            "duration": 2
        },
        "palpation": {
            "finding": "Apex beat palpated in the 5th intercostal space, midclavicular line. No thrills or heaves.",
            "abnormal": false,
            "duration": 3
        },
        "auscultation": {
            "finding": "Heart sounds S1 and S2 are normal. No murmurs, rubs, or gallops.",
            "abnormal": false,
            "duration": 5
        },
        "perfusion": {
            "finding": "JVP is normal (< 3 cm above sternal angle). Radial and dorsalis pedis pulses are equal and synchronous.",
            "abnormal": false,
            "duration": 3
        }
    },
    "respiratory": {
        "inspection": {
            "finding": "Chest is symmetric, normal respiratory effort, no accessory muscle use.",
            "abnormal": false,
            "duration": 2
        },
        "palpation": {
            "finding": "Trachea is midline, symmetric chest expansion.",
            "abnormal": false,
            "duration": 2
        },
        "percussion": {
            "finding": "Resonant percussion note throughout all lung fields.",
            "abnormal": false,
            "duration": 3
        },
        "auscultation": {
            "finding": "Vesicular breath sounds, clear bilaterally. No crackles or wheezes.",
            "abnormal": false,
            "duration": 5
        }
    },
    "gastrointestinal": {
        "inspection": {
            "finding": "Abdomen is flat, symmetric, no visible scars or distension.",
            "abnormal": false,
            "duration": 2
        },
        "palpation": {
            "finding": "Abdomen is soft, but severe tenderness in the Right Lower Quadrant (RLQ). Guarding and rebound tenderness present at McBurney's point. No organomegaly.",
            "abnormal": true,
            "duration": 4
        },
        "percussion": {
            "finding": "Tympanitic note globally, no shifting dullness.",
            "abnormal": false,
            "duration": 3
        },
        "auscultation": {
            "finding": "Bowel sounds are active and normal in all four quadrants.",
            "abnormal": false,
            "duration": 3
        }
    },
    "neurological": {
        "mentalStatus": {
            "finding": "Fully oriented to time, place, and person. GCS 15.",
            "abnormal": false,
            "duration": 2
        },
        "cranialNerves": {
            "finding": "Cranial nerves II-XII are intact. Pupils are equal, round, and reactive to light (PEARL). No facial droop.",
            "abnormal": false,
            "duration": 4
        },
        "motor": {
            "finding": "Motor strength 5/5 in all extremities, normal tone, reflexes 2+ globally, Babinski negative.",
            "abnormal": false,
            "duration": 5
        },
        "sensory": {
            "finding": "Sensation to light touch and pinprick is intact and equal bilaterally.",
            "abnormal": false,
            "duration": 4
        },
        "coordination": {
            "finding": "Coordination is normal. Finger-to-nose and heel-to-shin test completed accurately bilaterally.",
            "abnormal": false,
            "duration": 4
        }
    }
},
    comorbidities: []
  },

  // CASE 6: Appendicitis (Atypical/Geriatric) - HARD
  {
    id: 'case-appendicitis-02',
    diseaseId: 'appendicitis',
    title: 'Vague Abdominal Discomfort in Elderly',
    difficulty: 'hard',
    severity: 'severe',
    age: 78,
    sex: 'Female',
    occupation: 'Retired Clerk',
    personality: 'Reserved',
    historianQuality: 'Average Historian',
    chiefComplaint: '"My belly just feels bloated and aches all over. I haven\'t been able to eat since yesterday."',
    historySummary: '78yo female retired clerk with Mild Dementia and Hypertension presents with generalized abdominal pain and bloating. Lacks classic localized McBurney tenderness, presenting instead with confusion and low-grade fever.',
    vitalSigns: { temp: 37.9, hr: 88, bp: '135/82', spo2: 97, rr: 18 },
    riskFactors: ['Dementia', 'Hypertension', 'Constipation history'],
    signs: {
      general: 'Mildly confused, frail, dry mucous membranes.',
      cardiovascular: 'Regular rhythm. Normal heart sounds.',
      respiratory: 'Clear breath sounds.',
      gastrointestinal: 'Abdomen distended. Generalized mild tenderness in lower quadrants. No sharp guarding, soft rebound.',
      neurological: 'Mild cognitive impairment.'
    },
    investigations: {
      cbc: {
        value: 'WBC: 11.8 x10^9/L (H), Hb: 13.2 g/dL, Platelets: 280 x10^9/L. Neutrophils: 78% (H)',
        abnormal: true
      },
      ct_abdomen: {
        report: 'CT Abdomen & Pelvis (with IV contrast):\nRight Lower Quadrant: The appendix is dilated to 11mm, fluid-filled, with wall enhancement.\nThere is discontinuity of the wall, a localized fluid collection measuring 2.4cm, cecal apical wall thickening, and a dense calcified fecalith within the lumen. Surrounding inflammatory fat stranding is severe.\nFindings indicate acute ruptured appendicitis with a localized micro-abscess.',
        abnormal: true
      },
      rft: {
        value: 'Creatinine: 115 umol/L (1.3 mg/dL) (H), BUN: 8.2 mmol/L (H), GFR: 58 mL/min (L)',
        abnormal: true
      }
    },
    treatments: {
      fluids: { correct: true, consequence: 'Intravenous hydration helps kidney function.', outcomeEffect: 15 },
      nitroglycerin: { correct: false, consequence: 'Drops blood pressure unnecessarily.', outcomeEffect: -10 }
    },
    procedures: {
      defibrillation: { correct: false, outcomeEffect: -25 }
    },
    surgicalReferralNeeded: true,
    correctSurgicalSpecialty: 'general-surgery',
    correctDiagnosisId: 'appendicitis',
    learningObjectives: ['Recognize that geriatric patients with appendicitis may present atypically without localized pain.', 'Use CT Abdomen early when diagnosis is unclear in elderly.', 'Recognize appendiceal perforation complications.'],
    historyDetails: {
    "presentIllness": "My stomach has been aching all over and feeling very bloated since yesterday morning. I've felt slightly nauseous and lost my appetite completely. I haven't been able to pass any gas or have a bowel movement, and I just feel very weak and warm.",
    "pastHistory": "I have high blood pressure and mild memory loss, which my daughter helps me manage. I also have a long history of chronic constipation.",
    "medications": "I take Lisinopril 10mg daily, and I take Senna or MiraLAX occasionally for my bowels. No allergies.",
    "familyHistory": "Nothing significant. My parents lived into their eighties with general wear and tear.",
    "socialHistory": "I am a retired clerk. I live with my daughter and her family. I have never smoked and do not drink.",
    "lifestyle": "I am mostly sedentary, spending my time reading or watching television. My daughter cooks healthy meals for me.",
    "symptomsDetail": "It's a vague, generalized dull ache across my entire abdomen, maybe a 4 out of 10. It doesn't seem to be in any single spot. It's just a constant uncomfortable pressure."
},
    examination: {
    "general": {
        "appearance": {
            "finding": "Frail, mildly somnolent, responds slowly to voice commands.",
            "abnormal": true,
            "duration": 2
        },
        "skin": {
            "finding": "Skin color is normal for ethnicity, warm and dry. No rashes.",
            "abnormal": false,
            "duration": 2
        },
        "extremities": {
            "finding": "No finger clubbing, no cyanosis, no peripheral edema. Capillary refill < 2 seconds.",
            "abnormal": false,
            "duration": 2
        },
        "hydration": {
            "finding": "Skin is dry with poor turgor, mucous membranes are dry and parched.",
            "abnormal": true,
            "duration": 2
        }
    },
    "cardiovascular": {
        "inspection": {
            "finding": "No visible surgical scars or abnormal chest wall pulsations.",
            "abnormal": false,
            "duration": 2
        },
        "palpation": {
            "finding": "Apex beat palpated in the 5th intercostal space, midclavicular line. No thrills or heaves.",
            "abnormal": false,
            "duration": 3
        },
        "auscultation": {
            "finding": "Heart sounds S1 and S2 are normal. No murmurs, rubs, or gallops.",
            "abnormal": false,
            "duration": 5
        },
        "perfusion": {
            "finding": "JVP is normal (< 3 cm above sternal angle). Radial and dorsalis pedis pulses are equal and synchronous.",
            "abnormal": false,
            "duration": 3
        }
    },
    "respiratory": {
        "inspection": {
            "finding": "Chest is symmetric, normal respiratory effort, no accessory muscle use.",
            "abnormal": false,
            "duration": 2
        },
        "palpation": {
            "finding": "Trachea is midline, symmetric chest expansion.",
            "abnormal": false,
            "duration": 2
        },
        "percussion": {
            "finding": "Resonant percussion note throughout all lung fields.",
            "abnormal": false,
            "duration": 3
        },
        "auscultation": {
            "finding": "Vesicular breath sounds, clear bilaterally. No crackles or wheezes.",
            "abnormal": false,
            "duration": 5
        }
    },
    "gastrointestinal": {
        "inspection": {
            "finding": "Abdomen is moderately distended and bloated.",
            "abnormal": true,
            "duration": 2
        },
        "palpation": {
            "finding": "Abdomen is distended, with generalized tenderness, guarding, and rebound tenderness in lower quadrants. No organomegaly.",
            "abnormal": true,
            "duration": 4
        },
        "percussion": {
            "finding": "Tympanitic note globally, no shifting dullness.",
            "abnormal": false,
            "duration": 3
        },
        "auscultation": {
            "finding": "Bowel sounds are quiet, sluggish, and nearly absent (sluggish silent abdomen).",
            "abnormal": true,
            "duration": 3
        }
    },
    "neurological": {
        "mentalStatus": {
            "finding": "Mildly confused and disoriented to time, GCS 14.",
            "abnormal": true,
            "duration": 2
        },
        "cranialNerves": {
            "finding": "Cranial nerves II-XII are intact. Pupils are equal, round, and reactive to light (PEARL). No facial droop.",
            "abnormal": false,
            "duration": 4
        },
        "motor": {
            "finding": "Motor strength 5/5 in all extremities, normal tone, reflexes 2+ globally, Babinski negative.",
            "abnormal": false,
            "duration": 5
        },
        "sensory": {
            "finding": "Sensation to light touch and pinprick is intact and equal bilaterally.",
            "abnormal": false,
            "duration": 4
        },
        "coordination": {
            "finding": "Coordination is normal. Finger-to-nose and heel-to-shin test completed accurately bilaterally.",
            "abnormal": false,
            "duration": 4
        }
    }
},
    comorbidities: ['Mild Cognitive Impairment']
  },

  // CASE 7: Ischemic Stroke - EASY
  {
    id: 'case-stroke-01',
    diseaseId: 'stroke',
    title: 'Sudden Weakness on the Left Side',
    difficulty: 'easy',
    severity: 'mild',
    age: 65,
    sex: 'Male',
    occupation: 'Retired Postman',
    personality: 'Anxious',
    historianQuality: 'Average Historian',
    chiefComplaint: '"I woke up from my nap, tried to stand, and my left leg collapsed under me. My speech feels weird too."',
    historySummary: '65yo male retired postman with a history of atrial fibrillation presents with sudden left-sided weakness and slurred speech starting 90 minutes ago. No history of trauma.',
    vitalSigns: { temp: 36.8, hr: 84, bp: '162/94', spo2: 97, rr: 18 },
    riskFactors: ['Atrial Fibrillation (non-compliant with Apixaban)', 'Essential Hypertension'],
    signs: {
      general: 'Lying in bed, left arm flaccid.',
      cardiovascular: 'Irregularly irregular heart rate (atrial fibrillation). S1/S2 normal.',
      respiratory: 'Lungs clear.',
      gastrointestinal: 'Normal bowel sounds.',
      neurological: 'Left facial droop, slurred speech (dysarthria). Left arm and leg motor strength 1/5. Babinski positive on left.'
    },
    investigations: {
      ct_brain: {
        report: 'Non-contrast CT Brain:\nBrain Parenchyma: No evidence of acute intracranial hemorrhage or midline shift.\nThere is very subtle loss of grey-white matter differentiation and sulcal effacement in the right middle cerebral artery (MCA) territory, suggestive of early hyperacute infarction.\nVentricles and basal cisterns are patent and normal in size.',
        abnormal: true
      },
      glucose: {
        value: 6.2,
        abnormal: false
      },
      ecg: {
        value: 'Atrial Fibrillation with RVR',
        abnormal: true,
        ecgWaveformType: 'afib',
        ecgInterpretation: 'ECG reveals irregularly irregular rhythm with absent P-waves and rapid ventricular response (HR 125 bpm). Matches Atrial Fibrillation.'
      }
    },
    treatments: {
      oxygen: { correct: false, consequence: 'Oxygen is already 97%, no clinical utility.', outcomeEffect: 0 },
      aspirin: { correct: true, consequence: 'Dose held for thrombolysis window, then given later.', outcomeEffect: 5 }
    },
    procedures: {
      intubation: { correct: false, outcomeEffect: -20 }
    },
    surgicalReferralNeeded: true,
    correctSurgicalSpecialty: 'neurosurgery', // Stroke / Endovascular neurology referral
    correctDiagnosisId: 'stroke',
    learningObjectives: ['Use non-contrast CT Brain immediately to rule out hemorrhagic stroke.', 'Rule out hypoglycemia as a stroke mimic.', 'Identify thrombolysis (Alteplase) eligibility within 4.5 hours.'],
    historyDetails: {
    "presentIllness": "I took a short nap on the couch after lunch today. When I woke up about an hour and a half ago and tried to stand up, my left leg completely collapsed under me. I fell back onto the couch and realized my left arm was limp too. When I tried to call for my wife, she said my voice sounded very slurred and weird.",
    "pastHistory": "I have high blood pressure and an irregular heartbeat called atrial fibrillation, which was diagnosed two years ago.",
    "medications": "I am prescribed Lisinopril 20mg once a day, and Apixaban 5mg twice a day. To be honest, I haven't been taking the Apixaban regularly because it is very expensive and I sometimes forget. No allergies.",
    "familyHistory": "My father had a fatal stroke when he was 70. My mother had high blood pressure and arthritis.",
    "socialHistory": "I am a retired postman. I live with my wife. I smoked a few cigarettes a day in my twenties but quit decades ago. I drink a glass of wine with dinner occasionally.",
    "lifestyle": "I try to go for daily walks, though my knees bother me. I eat a fairly typical diet.",
    "symptomsDetail": "I have no pain, just complete numbness and weakness on the entire left side of my body. My left arm and leg feel like dead weight. My speech is thick and slurred."
},
    examination: {
    "general": {
        "appearance": {
            "finding": "Lying in bed, left arm flaccid.",
            "abnormal": true,
            "duration": 2
        },
        "skin": {
            "finding": "Skin color is normal for ethnicity, warm and dry. No rashes.",
            "abnormal": false,
            "duration": 2
        },
        "extremities": {
            "finding": "No finger clubbing, no cyanosis, no peripheral edema. Capillary refill < 2 seconds.",
            "abnormal": false,
            "duration": 2
        },
        "hydration": {
            "finding": "Skin turgor is normal, mucous membranes are moist.",
            "abnormal": false,
            "duration": 2
        }
    },
    "cardiovascular": {
        "inspection": {
            "finding": "No visible surgical scars or abnormal chest wall pulsations.",
            "abnormal": false,
            "duration": 2
        },
        "palpation": {
            "finding": "Apex beat palpated in the 5th intercostal space, midclavicular line. No thrills or heaves.",
            "abnormal": false,
            "duration": 3
        },
        "auscultation": {
            "finding": "Heart sounds S1 and S2 are normal. No murmurs, rubs, or gallops.",
            "abnormal": false,
            "duration": 5
        },
        "perfusion": {
            "finding": "JVP is normal. Radial pulses are irregularly irregular, indicating arrhythmia.",
            "abnormal": true,
            "duration": 3
        }
    },
    "respiratory": {
        "inspection": {
            "finding": "Chest is symmetric, normal respiratory effort, no accessory muscle use.",
            "abnormal": false,
            "duration": 2
        },
        "palpation": {
            "finding": "Trachea is midline, symmetric chest expansion.",
            "abnormal": false,
            "duration": 2
        },
        "percussion": {
            "finding": "Resonant percussion note throughout all lung fields.",
            "abnormal": false,
            "duration": 3
        },
        "auscultation": {
            "finding": "Vesicular breath sounds, clear bilaterally. No crackles or wheezes.",
            "abnormal": false,
            "duration": 5
        }
    },
    "gastrointestinal": {
        "inspection": {
            "finding": "Abdomen is flat, symmetric, no visible scars or distension.",
            "abnormal": false,
            "duration": 2
        },
        "palpation": {
            "finding": "Abdomen is soft, non-tender, no guarding, rigidity, or organomegaly.",
            "abnormal": false,
            "duration": 4
        },
        "percussion": {
            "finding": "Tympanitic note globally, no shifting dullness.",
            "abnormal": false,
            "duration": 3
        },
        "auscultation": {
            "finding": "Bowel sounds are active and normal in all four quadrants.",
            "abnormal": false,
            "duration": 3
        }
    },
    "neurological": {
        "mentalStatus": {
            "finding": "Fully oriented to time, place, and person. GCS 15.",
            "abnormal": false,
            "duration": 2
        },
        "cranialNerves": {
            "finding": "Pupils PEARL. Significant left-sided facial droop (sparing the forehead). Dysarthric, slurred speech.",
            "abnormal": true,
            "duration": 4
        },
        "motor": {
            "finding": "Left arm and leg motor strength 1/5, normal on the right. Left-sided reflexes are hyperreflexic (3+), Babinski positive on the left.",
            "abnormal": true,
            "duration": 5
        },
        "sensory": {
            "finding": "Decreased sensation to light touch and pinprick on the entire left side of the body.",
            "abnormal": true,
            "duration": 4
        },
        "coordination": {
            "finding": "Cannot complete coordination tasks on left due to hemiplegia. Right side coordination is normal.",
            "abnormal": true,
            "duration": 4
        }
    }
},
    comorbidities: ['Hyperlipidemia']
  },

  // CASE 8: Diabetic Ketoacidosis (DKA) - MEDIUM
  {
    id: 'case-dka-01',
    diseaseId: 'dka',
    title: 'Fatigue, Nausea, and Deep Breathing',
    difficulty: 'medium',
    severity: 'severe',
    age: 26,
    sex: 'Female',
    occupation: 'Web Designer',
    personality: 'Anxious',
    historianQuality: 'Excellent Historian',
    chiefComplaint: '"I\'ve been vomiting all day, my stomach hurts, and I can\'t drink enough water. I\'m so tired."',
    historySummary: '26yo female web designer with Type 1 Diabetes Mellitus presents with worsening nausea, abdominal pain, and deep breathing. Diagnosed with gastroenteritis yesterday, stopped taking her basal insulin due to poor food intake.',
    vitalSigns: { temp: 37.4, hr: 112, bp: '98/58', spo2: 98, rr: 28 },
    riskFactors: ['Type 1 Diabetes Mellitus', 'Non-adherence to insulin schedule during illness'],
    signs: {
      general: 'Lethargic, deeply breathing (Kussmaul), dry skin and lips.',
      cardiovascular: 'Tachycardia. Heart sounds normal.',
      respiratory: 'Lungs clear. Rapid, deep breaths. Fruity odor detected on breath.',
      gastrointestinal: 'Generalized abdominal tenderness, but soft. No rebound guarding.',
      neurological: 'Lethargic, but responds to voice.'
    },
    investigations: {
      electrolytes: {
        value: 'Sodium: 132 mmol/L (L), Potassium: 3.2 mmol/L (L), Bicarbonate: 10 mmol/L (L), Glucose: 25.0 mmol/L (450 mg/dL) (H)',
        abnormal: true
      },
      urinalysis: {
        value: 'Color: Amber, Glucose: ++++, Ketones: ++++, Nitrites: Negative, Leukocytes: Negative',
        abnormal: true,
        urineFindings: {
          color: 'Amber',
          glucose: '++++',
          protein: 'negative',
          ketones: '++++',
          blood: 'negative',
          nitrite: 'negative',
          leukocytes: 'negative'
        }
      },
      abg: {
        value: 'pH 7.15 (L), pCO2 22 mmHg (L), pO2 96 mmHg, HCO3 10 mmol/L (L)',
        abnormal: true
      }
    },
    treatments: {
      fluids: { correct: true, consequence: 'Aggressive normal saline hydration commenced.', outcomeEffect: 20 },
      aspirin: { correct: false, consequence: 'Not indicated, causes GI distress.', outcomeEffect: -10 }
    },
    procedures: {
      intubation: { correct: false, outcomeEffect: -30 }
    },
    surgicalReferralNeeded: false,
    correctDiagnosisId: 'dka',
    learningObjectives: ['Diagnose DKA using pH, bicarbonate, ketones, and glucose.', 'Delay insulin drip if serum potassium is below 3.3 mEq/L.', 'Administer IV fluid resuscitation immediately.'],
    historyDetails: {
    "presentIllness": "I've been throwing up all day and my stomach hurts terribly. I also feel extremely thirstyâ€”I've drank three pitchers of water today but my mouth is still bone dry. I was diagnosed with stomach flu yesterday by a local clinic, and since I couldn't keep any food down, I decided not to take my long-acting Lantus insulin last night, thinking my blood sugar would go too low.",
    "pastHistory": "I have Type 1 Diabetes, which was diagnosed when I was 12 years old.",
    "medications": "I use Lantus (insulin glargine) 22 units at bedtime, and Humalog (insulin lispro) rapid-acting insulin before meals based on my carbohydrate counts. I have no drug allergies.",
    "familyHistory": "My uncle has Type 1 diabetes, and my maternal grandmother has Type 2 diabetes.",
    "socialHistory": "I work as a freelance web designer, which involves sitting in front of a computer for long hours. I live with my partner. I do not smoke and drink only occasionally.",
    "lifestyle": "I have a lot of deadline stress lately. I eat a healthy, lower-carb diet usually, but my routine is a bit erratic due to my freelance hours.",
    "symptomsDetail": "I have a generalized, cramping abdominal pain, about a 5 out of 10. I am breathing very heavily and feel incredibly weak, dizzy, and exhausted. My head is throbbing."
},
    examination: {
    "general": {
        "appearance": {
            "finding": "Frail, mildly somnolent, responds slowly to voice commands.",
            "abnormal": true,
            "duration": 2
        },
        "skin": {
            "finding": "Skin color is normal for ethnicity, warm and dry. No rashes.",
            "abnormal": false,
            "duration": 2
        },
        "extremities": {
            "finding": "No finger clubbing, no cyanosis, no peripheral edema. Capillary refill < 2 seconds.",
            "abnormal": false,
            "duration": 2
        },
        "hydration": {
            "finding": "Skin is dry with poor turgor, mucous membranes are dry and parched.",
            "abnormal": true,
            "duration": 2
        }
    },
    "cardiovascular": {
        "inspection": {
            "finding": "No visible surgical scars or abnormal chest wall pulsations.",
            "abnormal": false,
            "duration": 2
        },
        "palpation": {
            "finding": "Apex beat palpated in the 5th intercostal space, midclavicular line. No thrills or heaves.",
            "abnormal": false,
            "duration": 3
        },
        "auscultation": {
            "finding": "Sinus tachycardia heard, no murmurs.",
            "abnormal": true,
            "duration": 5
        },
        "perfusion": {
            "finding": "JVP is normal (< 3 cm above sternal angle). Radial and dorsalis pedis pulses are equal and synchronous.",
            "abnormal": false,
            "duration": 3
        }
    },
    "respiratory": {
        "inspection": {
            "finding": "Kussmaul breathing (deep, rapid respirations). A distinct sweet, fruity odor is noted on the breath.",
            "abnormal": true,
            "duration": 2
        },
        "palpation": {
            "finding": "Trachea is midline, symmetric chest expansion.",
            "abnormal": false,
            "duration": 2
        },
        "percussion": {
            "finding": "Resonant percussion note throughout all lung fields.",
            "abnormal": false,
            "duration": 3
        },
        "auscultation": {
            "finding": "Vesicular breath sounds, clear bilaterally. No crackles or wheezes.",
            "abnormal": false,
            "duration": 5
        }
    },
    "gastrointestinal": {
        "inspection": {
            "finding": "Abdomen is flat, symmetric, no visible scars or distension.",
            "abnormal": false,
            "duration": 2
        },
        "palpation": {
            "finding": "Generalized mild abdominal tenderness to palpation, but soft. No rebound, no masses.",
            "abnormal": true,
            "duration": 4
        },
        "percussion": {
            "finding": "Tympanitic note globally, no shifting dullness.",
            "abnormal": false,
            "duration": 3
        },
        "auscultation": {
            "finding": "Bowel sounds are active and normal in all four quadrants.",
            "abnormal": false,
            "duration": 3
        }
    },
    "neurological": {
        "mentalStatus": {
            "finding": "Lethargic but easily arousable to verbal command. GCS 13.",
            "abnormal": true,
            "duration": 2
        },
        "cranialNerves": {
            "finding": "Cranial nerves II-XII are intact. Pupils are equal, round, and reactive to light (PEARL). No facial droop.",
            "abnormal": false,
            "duration": 4
        },
        "motor": {
            "finding": "Motor strength 5/5 in all extremities, normal tone, reflexes 2+ globally, Babinski negative.",
            "abnormal": false,
            "duration": 5
        },
        "sensory": {
            "finding": "Sensation to light touch and pinprick is intact and equal bilaterally.",
            "abnormal": false,
            "duration": 4
        },
        "coordination": {
            "finding": "Coordination is normal. Finger-to-nose and heel-to-shin test completed accurately bilaterally.",
            "abnormal": false,
            "duration": 4
        }
    }
},
    comorbidities: ['Type 1 Diabetes Mellitus']
  },

  // CASE 9: Pneumonia (Community Acquired) - EASY
  {
    id: 'case-pneumonia-01',
    diseaseId: 'pneumonia',
    title: 'Fever and Rusty Sputum',
    difficulty: 'easy',
    severity: 'mild',
    age: 34,
    sex: 'Female',
    occupation: 'Daycare Teacher',
    personality: 'Cooperative',
    historianQuality: 'Excellent Historian',
    chiefComplaint: '"I\'ve had this horrible cough with thick rusty phlegm, and my side hurts when I take a deep breath."',
    historySummary: '34yo female daycare teacher presents with worsening fever, productive cough, and right-sided pleuritic chest pain for 3 days. Shivering and chilled.',
    vitalSigns: { temp: 39.1, hr: 102, bp: '112/70', spo2: 95, rr: 22 },
    riskFactors: ['Works around sick children in daycare'],
    signs: {
      general: 'Flushed face, shivering, coughing.',
      cardiovascular: 'Tachycardia, normal heart sounds.',
      respiratory: 'Dullness to percussion in right lower zone. Crackles heard in right lung base.',
      gastrointestinal: 'Soft, normal.',
      neurological: 'Fully alert.'
    },
    investigations: {
      cxr: {
        report: 'Chest X-Ray (PA View):\nLung Fields: Large dense area of alveolar consolidation in the right lower lobe.\nAir bronchograms are clearly visible. Left lung is clear. Costophrenic angles are clear.\nCardiac and mediastinal contours are normal.',
        abnormal: true
      },
      cbc: {
        value: 'WBC: 16.2 x10^9/L (H), Hb: 13.8 g/dL, Platelets: 310 x10^9/L. Neutrophils: 88% (H)',
        abnormal: true
      },
      sputum_studies: {
        report: 'Sputum Gram Stain:\nAbundant Gram-positive diplococci noted with numerous polymorphonuclear leukocytes.\nSuggestive of Streptococcus pneumoniae infection.\nCulture is pending incubation.',
        abnormal: true
      }
    },
    treatments: {
      oxygen: { correct: true, consequence: 'Nasal cannula oxygen stabilizes saturation to 99%.', outcomeEffect: 10 }
    },
    procedures: {
      intubation: { correct: false, outcomeEffect: -20 }
    },
    surgicalReferralNeeded: false,
    correctDiagnosisId: 'pneumonia',
    learningObjectives: ['Recognize lobar consolidation on Chest X-Ray.', 'Identify Streptococcus pneumoniae as the most common CAP pathogen.', 'Prescribe appropriate antibiotics (Ceftriaxone + Azithromycin).'],
    historyDetails: {
    "presentIllness": "I've had a bad cough for about three days now, and it's been getting progressively worse. I am coughing up this thick, sticky phlegm that looks rusty or brownish. I also developed a high fever, severe chills, and a sharp pain on the right side of my chest whenever I cough or take a deep breath.",
    "pastHistory": "I am generally very healthy. I had mild asthma as a teenager, but I haven't needed an inhaler in over fifteen years.",
    "medications": "I don't take any regular prescription medications. I've been taking Tylenol and ibuprofen for the fever. No drug allergies.",
    "familyHistory": "Nothing major. My mother has hypertension and my father has high cholesterol.",
    "socialHistory": "I work as a lead teacher at a local daycare center. I am exposed to many sick children daily. I live with my husband and our two dogs. I have never smoked and drink socially.",
    "lifestyle": "I am on my feet all day at work. I eat a balanced diet and drink plenty of water.",
    "symptomsDetail": "The pain is a sharp, stabbing sensation on the right side of my chest, about a 7 out of 10. It only hurts when I take a deep breath, cough, or sneeze. My cough is constant and productive."
},
    examination: {
    "general": {
        "appearance": {
            "finding": "Visibly flushed face, shivering, coughing repeatedly.",
            "abnormal": true,
            "duration": 2
        },
        "skin": {
            "finding": "Skin is flushed, hot, and dry to the touch.",
            "abnormal": true,
            "duration": 2
        },
        "extremities": {
            "finding": "No finger clubbing, no cyanosis, no peripheral edema. Capillary refill < 2 seconds.",
            "abnormal": false,
            "duration": 2
        },
        "hydration": {
            "finding": "Skin turgor is normal, mucous membranes are moist.",
            "abnormal": false,
            "duration": 2
        }
    },
    "cardiovascular": {
        "inspection": {
            "finding": "No visible surgical scars or abnormal chest wall pulsations.",
            "abnormal": false,
            "duration": 2
        },
        "palpation": {
            "finding": "Apex beat palpated in the 5th intercostal space, midclavicular line. No thrills or heaves.",
            "abnormal": false,
            "duration": 3
        },
        "auscultation": {
            "finding": "Tachycardia, heart sounds S1 and S2 normal. No murmurs.",
            "abnormal": true,
            "duration": 5
        },
        "perfusion": {
            "finding": "JVP is normal (< 3 cm above sternal angle). Radial and dorsalis pedis pulses are equal and synchronous.",
            "abnormal": false,
            "duration": 3
        }
    },
    "respiratory": {
        "inspection": {
            "finding": "Chest expansion symmetric, but marked tachypnea and accessory neck muscle pull.",
            "abnormal": true,
            "duration": 2
        },
        "palpation": {
            "finding": "Slightly splinting right chest wall. Chest expansion decreased on the right lower base.",
            "abnormal": true,
            "duration": 2
        },
        "percussion": {
            "finding": "Dullness to percussion in the right lower lung zone.",
            "abnormal": true,
            "duration": 3
        },
        "auscultation": {
            "finding": "Coarse crackles and bronchial breath sounds in the right lower lobe.",
            "abnormal": true,
            "duration": 5
        }
    },
    "gastrointestinal": {
        "inspection": {
            "finding": "Abdomen is flat, symmetric, no visible scars or distension.",
            "abnormal": false,
            "duration": 2
        },
        "palpation": {
            "finding": "Abdomen is soft, non-tender, no guarding, rigidity, or organomegaly.",
            "abnormal": false,
            "duration": 4
        },
        "percussion": {
            "finding": "Tympanitic note globally, no shifting dullness.",
            "abnormal": false,
            "duration": 3
        },
        "auscultation": {
            "finding": "Bowel sounds are active and normal in all four quadrants.",
            "abnormal": false,
            "duration": 3
        }
    },
    "neurological": {
        "mentalStatus": {
            "finding": "Fully oriented to time, place, and person. GCS 15.",
            "abnormal": false,
            "duration": 2
        },
        "cranialNerves": {
            "finding": "Cranial nerves II-XII are intact. Pupils are equal, round, and reactive to light (PEARL). No facial droop.",
            "abnormal": false,
            "duration": 4
        },
        "motor": {
            "finding": "Motor strength 5/5 in all extremities, normal tone, reflexes 2+ globally, Babinski negative.",
            "abnormal": false,
            "duration": 5
        },
        "sensory": {
            "finding": "Sensation to light touch and pinprick is intact and equal bilaterally.",
            "abnormal": false,
            "duration": 4
        },
        "coordination": {
            "finding": "Coordination is normal. Finger-to-nose and heel-to-shin test completed accurately bilaterally.",
            "abnormal": false,
            "duration": 4
        }
    }
},
    comorbidities: []
  },

  // CASE 10: Pulmonary Embolism - EXPERT
  {
    id: 'case-pe-01',
    diseaseId: 'pulmonary-embolism',
    title: 'Sudden Breathlessness Post-Travel',
    difficulty: 'expert',
    severity: 'critical',
    age: 45,
    sex: 'Female',
    occupation: 'Corporate Consultant',
    personality: 'Anxious',
    historianQuality: 'Excellent Historian',
    chiefComplaint: '"I got back from a 14-hour flight from Tokyo yesterday. This morning, I suddenly couldn\'t catch my breath, and my chest hurts when I inhale."',
    historySummary: '45yo female corporate consultant presents with acute onset dyspnea and right-sided pleuritic chest pain. No prior cardiorespiratory diseases. Leg inspection reveals mild swelling in the right calf.',
    vitalSigns: { temp: 37.1, hr: 122, bp: '110/68', spo2: 89, rr: 28 },
    riskFactors: ['Recent prolonged travel (14h flight)', 'Oral contraceptive pill use'],
    signs: {
      general: 'Anxious, tachypneic, diaphoretic.',
      cardiovascular: 'Tachycardia. Loud P2 heart sound on auscultation.',
      respiratory: 'Lungs clear globally. Respiration rapid and shallow.',
      gastrointestinal: 'Normal.',
      neurological: 'Fully alert.'
    },
    investigations: {
      ct_thorax: {
        report: 'CT Pulmonary Angiography (CTPA):\nPulmonary Vasculature: Contrast-enhanced images demonstrate a large, central filling defect (saddle embolus) at the main pulmonary artery bifurcation, extending into both right and left main pulmonary branches.\nThere is evidence of mild right ventricular strain (RV/LV ratio 1.1).\nNo large consolidation or effusion.',
        abnormal: true
      },
      ecg: {
        value: 'Sinus Tachycardia, S1Q3T3 Pattern',
        abnormal: true,
        ecgWaveformType: 'tachycardia',
        ecgInterpretation: 'ECG reveals sinus tachycardia (HR 118 bpm) and the classic S1Q3T3 pattern (deep S-wave in lead I, pathologic Q-wave in lead III, and inverted T-wave in lead III).'
      },
      d_dimer: {
        value: 2300,
        abnormal: true
      }
    },
    treatments: {
      oxygen: { correct: true, consequence: 'Oxygen therapy stabilizes sats to 94%.', outcomeEffect: 10 },
      heparin: { correct: true, consequence: 'Unfractionated Heparin infusion commenced immediately to prevent clot propagation.', outcomeEffect: 20 }
    },
    procedures: {
      intubation: { correct: false, outcomeEffect: -20 }
    },
    surgicalReferralNeeded: false,
    correctDiagnosisId: 'pulmonary-embolism',
    learningObjectives: ['Associate recent long-haul travel with risk for venous thromboembolism.', 'Interpret S1Q3T3 pattern on ECG.', 'Request CTPA immediately when Wells Score is high.'],
    historyDetails: {
    "presentIllness": "I just got back from a 14-hour business trip flight from Tokyo yesterday. This morning, I got out of bed and suddenly felt extremely short of breath, like I couldn't get enough air even when sitting. Shortly after, I developed this sharp, stabbing pain in my right chest when I take a deep breath. I also noticed my right calf feels a bit warm and tender.",
    "pastHistory": "I have no major medical history. I've never been hospitalized or had surgery.",
    "medications": "I take an oral contraceptive pill (Yasmin) daily. I don't take any other medications. No allergies.",
    "familyHistory": "My mother had a blood clot in her leg after a hip surgery, and my aunt died suddenly in her fifties of what they think was a lung clot.",
    "socialHistory": "I work as a senior corporate consultant, which involves frequent international travel and long flights. I live with my husband. I don't smoke and drink moderately.",
    "lifestyle": "I try to go to the gym twice a week, but my travel schedule makes it difficult. I eat well but spend many hours sitting in meetings or on planes.",
    "symptomsDetail": "The shortness of breath is severe and constant. The chest pain is on the right side, sharp and pleuritic (about a 6 out of 10), and worsens dramatically with deep inhalation. My right calf is swollen, warm, and tender to the touch."
},
    examination: {
    "general": {
        "appearance": {
            "finding": "Speaking in short sentences, tachypneic, using accessory neck muscles.",
            "abnormal": true,
            "duration": 2
        },
        "skin": {
            "finding": "Skin color is normal for ethnicity, warm and dry. No rashes.",
            "abnormal": false,
            "duration": 2
        },
        "extremities": {
            "finding": "Mild swelling, warmth, and erythema in the right calf. No clubbing or peripheral cyanosis.",
            "abnormal": true,
            "duration": 2
        },
        "hydration": {
            "finding": "Skin turgor is normal, mucous membranes are moist.",
            "abnormal": false,
            "duration": 2
        }
    },
    "cardiovascular": {
        "inspection": {
            "finding": "No visible surgical scars or abnormal chest wall pulsations.",
            "abnormal": false,
            "duration": 2
        },
        "palpation": {
            "finding": "Apex beat palpated in the 5th intercostal space, midclavicular line. No thrills or heaves.",
            "abnormal": false,
            "duration": 3
        },
        "auscultation": {
            "finding": "Tachycardia. Heart sounds S1/S2 present with a loud pulmonic component (P2). No murmurs.",
            "abnormal": true,
            "duration": 5
        },
        "perfusion": {
            "finding": "JVP is normal (< 3 cm above sternal angle). Radial and dorsalis pedis pulses are equal and synchronous.",
            "abnormal": false,
            "duration": 3
        }
    },
    "respiratory": {
        "inspection": {
            "finding": "Chest expansion symmetric, but marked tachypnea and accessory neck muscle pull.",
            "abnormal": true,
            "duration": 2
        },
        "palpation": {
            "finding": "Trachea is midline, symmetric chest expansion.",
            "abnormal": false,
            "duration": 2
        },
        "percussion": {
            "finding": "Resonant percussion note throughout all lung fields.",
            "abnormal": false,
            "duration": 3
        },
        "auscultation": {
            "finding": "Vesicular breath sounds, clear bilaterally. No crackles or wheezes.",
            "abnormal": false,
            "duration": 5
        }
    },
    "gastrointestinal": {
        "inspection": {
            "finding": "Abdomen is flat, symmetric, no visible scars or distension.",
            "abnormal": false,
            "duration": 2
        },
        "palpation": {
            "finding": "Abdomen is soft, non-tender, no guarding, rigidity, or organomegaly.",
            "abnormal": false,
            "duration": 4
        },
        "percussion": {
            "finding": "Tympanitic note globally, no shifting dullness.",
            "abnormal": false,
            "duration": 3
        },
        "auscultation": {
            "finding": "Bowel sounds are active and normal in all four quadrants.",
            "abnormal": false,
            "duration": 3
        }
    },
    "neurological": {
        "mentalStatus": {
            "finding": "Fully oriented to time, place, and person. GCS 15.",
            "abnormal": false,
            "duration": 2
        },
        "cranialNerves": {
            "finding": "Cranial nerves II-XII are intact. Pupils are equal, round, and reactive to light (PEARL). No facial droop.",
            "abnormal": false,
            "duration": 4
        },
        "motor": {
            "finding": "Motor strength 5/5 in all extremities, normal tone, reflexes 2+ globally, Babinski negative.",
            "abnormal": false,
            "duration": 5
        },
        "sensory": {
            "finding": "Sensation to light touch and pinprick is intact and equal bilaterally.",
            "abnormal": false,
            "duration": 4
        },
        "coordination": {
            "finding": "Coordination is normal. Finger-to-nose and heel-to-shin test completed accurately bilaterally.",
            "abnormal": false,
            "duration": 4
        }
    }
},
    comorbidities: []
  }
];

export const PATIENT_NAMES = {
  Male: [
    'Rajesh Sharma', 'Amit Patel', 'Vikram Singh', 'Aarav Mehta', 'Rohan Joshi',
    'Devendra Kumar', 'Sanjay Gupta', 'Arjun Verma', 'Nikhil Reddy', 'Manoj Nair',
    'Pranav Iyer', 'Aditya Rao', 'Suresh Kapoor', 'Sunil Mishra', 'Harpreet Singh',
    'Sai Karthik', 'Vijay Yadav', 'Krunal Pandya', 'Robert Miller', 'William Thompson'
  ],
  Female: [
    'Sunita Devi', 'Priya Patel', 'Ananya Sharma', 'Deepika Iyer', 'Neha Gupta',
    'Aaradhya Joshi', 'Meera Nair', 'Kavita Reddy', 'Lakshmi Rao', 'Shreya Verma',
    'Tanvi Mehta', 'Jyoti Singh', 'Kiran Kapoor', 'Ritu Mishra', 'Harpreet Kaur',
    'Divya Naidu', 'Sneha Kulkarni', 'Pooja Sawant', 'Gwendolyn Vance', 'Emily Harrison'
  ]
};
