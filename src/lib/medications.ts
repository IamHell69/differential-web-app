import { Medication } from '../types/clinical';

export const MEDICATIONS: Medication[] = [
  // Cardiology
  {
    id: 'aspirin',
    name: 'Aspirin',
    category: 'Cardiology',
    description: 'Antiplatelet agent that inhibits COX-1 to block thromboxane A2 synthesis, preventing platelet aggregation.',
    contraindications: ['Active bleeding (GI ulcer)', 'Severe bleeding disorders', 'Aspirin-induced asthma'],
    sideEffects: ['Dyspepsia', 'GI bleeding', 'Tinnitus (overdose)', 'Bruising']
  },
  {
    id: 'clopidogrel',
    name: 'Clopidogrel',
    category: 'Cardiology',
    description: 'ADP receptor antagonist (P2Y12 inhibitor) that prevents platelet activation and aggregation.',
    contraindications: ['Active pathological bleeding', 'Severe liver impairment'],
    sideEffects: ['Bleeding', 'Diarrhea', 'Rash', 'Thrombocytopenia (rare)']
  },
  {
    id: 'heparin',
    name: 'Unfractionated Heparin',
    category: 'Cardiology',
    description: 'Anticoagulant that binds to antithrombin III, accelerating its inhibition of thrombin and factor Xa.',
    contraindications: ['Active severe bleeding', 'Heparin-Induced Thrombocytopenia (HIT)', 'Severe thrombocytopenia'],
    sideEffects: ['Bleeding', 'Thrombocytopenia', 'Osteoporosis (long term)', 'Injection site reactions']
  },
  {
    id: 'nitroglycerin',
    name: 'Nitroglycerin',
    category: 'Cardiology',
    description: 'Organic nitrate vasodilator that relaxes vascular smooth muscle, reducing preload and myocardial oxygen demand.',
    contraindications: ['Hypotension (SBP < 90 mmHg)', 'Concurrent use of PDE-5 inhibitors (e.g. sildenafil)', 'Right ventricular infarction'],
    sideEffects: ['Headache', 'Hypotension', 'Reflex tachycardia', 'Flushing']
  },
  {
    id: 'atorvastatin',
    name: 'Atorvastatin',
    category: 'Cardiology',
    description: 'HMG-CoA reductase inhibitor that lowers LDL cholesterol and stabilizes atherosclerotic plaques.',
    contraindications: ['Active liver disease', 'Pregnancy'],
    sideEffects: ['Myalgia', 'Increased liver transaminases', 'Headache', 'Dyspepsia']
  },
  {
    id: 'amlodipine',
    name: 'Amlodipine',
    category: 'Cardiology',
    description: 'Dihydropyridine calcium channel blocker that dilates peripheral arteries, reducing systemic vascular resistance.',
    contraindications: ['Severe aortic stenosis', 'Hypotension'],
    sideEffects: ['Peripheral edema', 'Headache', 'Flushing', 'Palpitations']
  },
  {
    id: 'lisinopril',
    name: 'Lisinopril',
    category: 'Cardiology',
    description: 'ACE inhibitor that decreases angiotensin II synthesis, reducing vasoconstriction and aldosterone release.',
    contraindications: ['History of angioedema', 'Bilateral renal artery stenosis', 'Pregnancy'],
    sideEffects: ['Dry cough', 'Hyperkalemia', 'Hypotension', 'Acute kidney injury']
  },
  {
    id: 'carvedilol',
    name: 'Carvedilol',
    category: 'Cardiology',
    description: 'Non-selective beta-blocker and alpha-1 blocker that decreases heart rate, contractility, and SVR.',
    contraindications: ['Decompensated heart failure', 'Severe bradycardia (HR < 50)', 'Asthma or bronchospasm'],
    sideEffects: ['Bradycardia', 'Hypotension', 'Fatigue', 'Dizziness']
  },
  {
    id: 'furosemide',
    name: 'Furosemide',
    category: 'Cardiology',
    description: 'Loop diuretic that inhibits Na-K-2Cl cotransporter in the thick ascending limb of Henle, promoting diuresis.',
    contraindications: ['Anuria', 'Severe hypokalemia', 'Hepatic coma'],
    sideEffects: ['Hypokalemia', 'Dehydration / Hypotension', 'Ototoxicity', 'Hyponatremia']
  },

  // Respiratory
  {
    id: 'albuterol',
    name: 'Albuterol (Salbutamol)',
    category: 'Respiratory',
    description: 'Short-acting beta-2 agonist (SABA) bronchodilator that relaxes bronchial smooth muscle.',
    contraindications: ['Severe hypersensitivity'],
    sideEffects: ['Tachycardia', 'Tremor', 'Hypokalemia', 'Anxiety']
  },
  {
    id: 'ipratropium',
    name: 'Ipratropium Bromide',
    category: 'Respiratory',
    description: 'Short-acting anticholinergic (SAMA) that blocks muscarinic receptors to cause bronchodilation.',
    contraindications: ['Hypersensitivity to atropine or ipratropium'],
    sideEffects: ['Dry mouth', 'Urinary retention', 'Cough', 'Throat irritation']
  },
  {
    id: 'prednisolone',
    name: 'Prednisolone / Prednisone',
    category: 'Respiratory',
    description: 'Systemic corticosteroid with potent anti-inflammatory properties that suppresses airway inflammation.',
    contraindications: ['Systemic fungal infections'],
    sideEffects: ['Hyperglycemia', 'Fluid retention', 'Insomnia', 'Increased appetite']
  },

  // Neurology
  {
    id: 'lorazepam',
    name: 'Lorazepam',
    category: 'Neurology',
    description: 'Benzodiazepine that enhances GABA-A receptor inhibitory action, aborting active status epilepticus.',
    contraindications: ['Acute narrow-angle glaucoma', 'Severe respiratory depression'],
    sideEffects: ['Somnolence', 'Respiratory depression', 'Hypotension', 'Ataxia']
  },
  {
    id: 'levetiracetam',
    name: 'Levetiracetam (Keppra)',
    category: 'Neurology',
    description: 'Broad-spectrum anticonvulsant that binds to synaptic vesicle protein SV2A, inhibiting neurotransmission.',
    contraindications: ['Severe renal impairment (requires dose adjustment)'],
    sideEffects: ['Irritability', 'Fatigue', 'Dizziness', 'Headache']
  },
  {
    id: 'phenytoin',
    name: 'Phenytoin',
    category: 'Neurology',
    description: 'Anticonvulsant that stabilizes neuronal membranes by promoting sodium efflux, blocking voltage-gated Na channels.',
    contraindications: ['Bradycardia', 'Second/third-degree AV block'],
    sideEffects: ['Gingival hyperplasia', 'Nystagmus', 'Ataxia', 'Hypotension (infusion rate dependent)']
  },

  // Endocrinology
  {
    id: 'metformin',
    name: 'Metformin',
    category: 'Endocrinology',
    description: 'Biguanide that decreases hepatic glucose production and improves peripheral insulin sensitivity.',
    contraindications: ['eGFR < 30 mL/min', 'Acute metabolic acidosis / DKA', 'Radiographic contrast dye within 48h'],
    sideEffects: ['Diarrhea', 'Nausea / abdominal discomfort', 'Lactic acidosis (rare)', 'Vitamin B12 deficiency']
  },
  {
    id: 'insulin',
    name: 'Regular Insulin (IV/SC)',
    category: 'Endocrinology',
    description: 'Recombinant human insulin that promotes glucose disposal and inhibits lipolysis, correcting hyperglycemia and ketosis.',
    contraindications: ['Hypoglycemia'],
    sideEffects: ['Hypoglycemia', 'Hypokalemia', 'Lipodystrophy']
  },
  {
    id: 'dextrose',
    name: 'Dextrose 50% IV (D50W)',
    category: 'Endocrinology',
    description: 'Hypertonic sugar infusion that rapidly corrects symptomatic acute hypoglycemia.',
    contraindications: ['Hyperglycemia', 'Intracranial hemorrhage (relative)'],
    sideEffects: ['Hyperglycemia', 'Thrombophlebitis', 'Tissue necrosis if extravasated']
  },

  // Infectious Disease
  {
    id: 'ceftriaxone',
    name: 'Ceftriaxone',
    category: 'Infectious Disease',
    description: 'Third-generation cephalosporin antibiotic that inhibits bacterial cell wall synthesis.',
    contraindications: ['Hypersensitivity to cephalosporins', 'Neonates with hyperbilirubinemia'],
    sideEffects: ['Diarrhea', 'Biliary sludge', 'Eosinophilia', 'Rash']
  },
  {
    id: 'azithromycin',
    name: 'Azithromycin',
    category: 'Infectious Disease',
    description: 'Macrolide antibiotic that binds to 50S ribosomal subunit, inhibiting bacterial protein synthesis.',
    contraindications: ['History of cholestatic jaundice with macrolides', 'QT prolongation'],
    sideEffects: ['Nausea', 'QT interval prolongation', 'Diarrhea', 'Hearing loss (high dose)']
  },
  {
    id: 'vancomycin',
    name: 'Vancomycin',
    category: 'Infectious Disease',
    description: 'Glycopeptide antibiotic that inhibits cell wall synthesis in Gram-positive bacteria.',
    contraindications: ['Severe renal impairment (requires strict trough monitoring)'],
    sideEffects: ['Nephrotoxicity', 'Ototoxicity', 'Red Man Syndrome (infusion reaction)']
  },
  {
    id: 'metronidazole',
    name: 'Metronidazole',
    category: 'Infectious Disease',
    description: 'Nitroimidazole antiprotozoal/antibacterial that disrupts DNA helical structure, preventing protein synthesis.',
    contraindications: ['First trimester pregnancy', 'Concurrent alcohol use (disulfiram-like reaction)'],
    sideEffects: ['Metallic taste', 'Nausea', 'Disulfiram reaction with alcohol', 'Peripheral neuropathy']
  },

  // Emergency & Poisoning
  {
    id: 'epinephrine',
    name: 'Epinephrine (IM/IV)',
    category: 'Emergency Medicine',
    description: 'Alpha/beta adrenergic agonist that reverses anaphylaxis by vasoconstriction, bronchodilation, and reducing mucosal edema.',
    contraindications: ['No absolute contraindications in life-threatening emergency'],
    sideEffects: ['Palpitations', 'Hypertension', 'Tachycardia', 'Anxiety / Tremor']
  },
  {
    id: 'atropine',
    name: 'Atropine',
    category: 'Emergency Medicine',
    description: 'Competitive antagonist of muscarinic acetylcholine receptors, reversing vagally-mediated bradycardia or cholinergic crisis.',
    contraindications: ['Glaucoma (narrow-angle)', 'Prostatic hypertrophy'],
    sideEffects: ['Tachycardia', 'Dry mouth / blurred vision', 'Constipation', 'Urinary retention']
  },
  {
    id: 'pralidoxime',
    name: 'Pralidoxime (2-PAM)',
    category: 'Emergency Medicine',
    description: 'Cholinesterase reactivator that reverses organophosphate pesticide poisoning by restoring active acetylcholinesterase.',
    contraindications: ['Hypersensitivity'],
    sideEffects: ['Hypertension', 'Tachycardia', 'Dizziness', 'Muscle weakness']
  },

  // Supportive Care & IV Fluids
  {
    id: 'saline',
    name: 'Normal Saline (0.9% NaCl)',
    category: 'General Medicine',
    description: 'Isotonic crystalloid fluid resuscitation fluid to expand intravascular volume.',
    contraindications: ['Severe volume overload / pulmonary edema', 'Hypernatremia'],
    sideEffects: ['Fluid overload', 'Hyperchloremic metabolic acidosis', 'Edema']
  },
  {
    id: 'd5w',
    name: 'D5W (5% Dextrose in Water)',
    category: 'General Medicine',
    description: 'Isotonic crystalloid maintenance fluid providing free water and calories.',
    contraindications: ['Hyperglycemia', 'Hypovolemia (acute resuscitation)'],
    sideEffects: ['Hyperglycemia', 'Hyponatremia (free water excess)']
  },
  {
    id: 'potassium',
    name: 'Potassium Chloride (KCl IV)',
    category: 'General Medicine',
    description: 'Electrolyte replacement solution to correct moderate to severe hypokalemia.',
    contraindications: ['Hyperkalemia', 'Anuria / severe renal failure'],
    sideEffects: ['Hyperkalemia (arrhythmias if infused too rapidly)', 'Pain/burning at infusion site']
  }
];
