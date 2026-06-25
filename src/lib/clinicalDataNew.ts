import { Disease, ClinicalCase, ClinicalExamination, DiseaseProgressionRule, ProgressionStage } from '../types/clinical';
import { CaseSeverity } from '../types/simulation';

export const NEW_BASE_DISEASES: Omit<Disease, 'typicalSymptoms' | 'typicalSigns' | 'typicalInvestigations' | 'typicalTreatments'>[] = [
  // --- Cardiology ---
  { id: 'rheumatic-heart', name: 'Rheumatic Heart Disease', description: 'Chronic valvular deformity caused by primary rheumatic fever, highly prevalent in developing countries.', category: 'Cardiology' },
  { id: 'chagas', name: 'Chagas Cardiomyopathy', description: 'Parasitic chronic myocarditis caused by Trypanosoma cruzi, leading to conduction blocks and dilatation.', category: 'Cardiology' },
  { id: 'takayasu', name: 'Takayasu Arteritis', description: 'Granulomatous large-vessel vasculitis primarily affecting the aorta and its major branches.', category: 'Cardiology' },
  { id: 'brugada', name: 'Brugada Syndrome', description: 'Genetic sodium channelopathy associated with high risk of ventricular arrhythmias and sudden death.', category: 'Cardiology', isEmergency: true },
  { id: 'sarcoidosis-cardiac', name: 'Cardiac Sarcoidosis', description: 'Non-caseating granulomatous infiltration of myocardium, causing heart blocks, arrhythmias, and failure.', category: 'Cardiology' },

  // --- Respiratory ---
  { id: 'allergic-bronchopulmonary', name: 'Allergic Bronchopulmonary Aspergillosis', description: 'Hypersensitivity reaction to Aspergillus colonization, complicating chronic asthma or cystic fibrosis.', category: 'Respiratory' },
  { id: 'histoplasmosis', name: 'Pulmonary Histoplasmosis', description: 'Fungal infection of the lung caused by inhaling Histoplasma spores from bird/bat droppings.', category: 'Respiratory' },
  { id: 'bronchiectasis', name: 'Cylindrical Bronchiectasis', description: 'Permanent dilation of bronchi from chronic infection, presenting with copious purulent sputum.', category: 'Respiratory' },
  { id: 'silicosis', name: 'Chronic Silicosis', description: 'Occupational pneumoconiosis caused by inhalation of crystalline silica dust, leading to nodular fibrosis.', category: 'Respiratory' },
  { id: 'asbestosis', name: 'Pulmonary Asbestosis', description: 'Diffuse interstitial fibrosis of the lung caused by inhalation of asbestos fibers.', category: 'Respiratory' },

  // --- Gastroenterology ---
  { id: 'wilson-disease', name: 'Wilson\'s Disease (Hepatolenticular)', description: 'Autosomal recessive copper metabolism disorder causing copper accumulation in liver, brain, and cornea.', category: 'Gastroenterology' },
  { id: 'jaundice-obstructive', name: 'Obstructive Jaundice', description: 'Hyperbilirubinemia due to biliary tract obstruction by stones or stricture, causing pruritus.', category: 'Gastroenterology' },
  { id: 'celiac', name: 'Celiac Disease', description: 'Immune-mediated enteropathy triggered by gluten ingestion, presenting with malabsorption.', category: 'Gastroenterology' },
  { id: 'amebiasis', name: 'Amebic Liver Abscess', description: 'Hepatic abscess caused by Entamoeba histolytica invasion from the colon via portal circulation.', category: 'Gastroenterology' },
  { id: 'primary-biliary-cholangitis', name: 'Primary Biliary Cholangitis', description: 'Autoimmune destruction of intrahepatic bile ducts, leading to cholestasis and cirrhosis.', category: 'Gastroenterology' },

  // --- Neurology ---
  { id: 'myasthenia-gravis', name: 'Myasthenia Gravis', description: 'Autoimmune neuromuscular junction disorder characterized by fatiguable muscle weakness due to AChR antibodies.', category: 'Neurology' },
  { id: 'guillain-barre', name: 'Guillain-Barré Syndrome', description: 'Acute demyelinating polyneuropathy presenting as ascending flaccid paralysis with areflexia.', category: 'Neurology', isEmergency: true },
  { id: 'huntingtons', name: 'Huntington\'s Disease', description: 'Autosomal dominant neurodegenerative disorder marked by chorea, psychiatric symptoms, and dementia.', category: 'Neurology' },
  { id: 'amyotrophic-lateral', name: 'Amyotrophic Lateral Sclerosis', description: 'Progressive neurodegenerative disease affecting upper and lower motor neurons, causing weakness.', category: 'Neurology' },
  { id: 'creutzfeldt-jakob', name: 'Creutzfeldt-Jakob Disease', description: 'Rapidly progressive, fatal neurodegenerative disease caused by prion protein accumulation.', category: 'Neurology' },

  // --- Endocrinology ---
  { id: 'lesch-nyhan', name: 'Lesch-Nyhan Syndrome', description: 'X-linked recessive HGPRT deficiency, causing hyperuricemia, choreoathetosis, and self-mutilation.', category: 'Endocrinology' },
  { id: 'turner-syndrome', name: 'Turner Syndrome (45,X)', description: 'Chromosomal condition in females characterized by partial/complete absence of an X chromosome.', category: 'Endocrinology' },
  { id: 'acromegaly', name: 'Acromegaly', description: 'Growth hormone excess, usually from a pituitary adenoma, presenting with skeletal changes.', category: 'Endocrinology' },
  { id: 'sheehans', name: 'Sheehan\'s Syndrome', description: 'Postpartum pituitary necrosis secondary to severe obstetric hemorrhage, causing hypopituitarism.', category: 'Endocrinology' },
  { id: 'klinefelters', name: 'Klinefelter Syndrome (47,XXY)', description: 'Chromosomal condition in males characterized by an extra X chromosome, leading to hypogonadism.', category: 'Endocrinology' },
  { id: 'hashimotos', name: 'Hashimoto\'s Thyroiditis', description: 'Autoimmune destruction of the thyroid gland, the most common cause of hypothyroidism.', category: 'Endocrinology' },
  { id: 'graves-disease', name: 'Graves\' Disease', description: 'Autoimmune hyperthyroidism caused by thyroid-stimulating immunoglobulin (TSI) antibodies.', category: 'Endocrinology' },
  { id: 'addisons-disease', name: 'Addison\'s Disease', description: 'Primary adrenal insufficiency caused by autoimmune destruction of the adrenal cortex.', category: 'Endocrinology' },

  // --- Infectious Disease ---
  { id: 'dengue-dhf', name: 'Dengue Hemorrhagic Fever', description: 'Arboviral infection presenting with high fever, thrombocytopenia, and plasma leakage.', category: 'Infectious', isEmergency: true },
  { id: 'typhoid', name: 'Enteric (Typhoid) Fever', description: 'Systemic infection caused by Salmonella enterica serovar Typhi, presenting with step-ladder fever.', category: 'Infectious' },
  { id: 'cholera', name: 'Severe Cholera', description: 'Acute diarrheal disease caused by Vibrio cholerae, presenting with massive secretory diarrhea.', category: 'Infectious', isEmergency: true },
  { id: 'scrub-typhus', name: 'Scrub Typhus', description: 'Mite-borne systemic vasculitis caused by Orientia tsutsugamushi, marked by a black eschar.', category: 'Infectious' },
  { id: 'leptospirosis', name: 'Severe Leptospirosis (Weil\'s)', description: 'Zoonotic spirochetal infection causing jaundice, renal failure, and hemorrhagic tendencies.', category: 'Infectious' },
  { id: 'kala-azar', name: 'Visceral Leishmaniasis (Kala-azar)', description: 'Protozoan systemic infection presenting with chronic irregular fever, splenomegaly, and pancytopenia.', category: 'Infectious' },
  { id: 'chikungunya', name: 'Chikungunya Fever', description: 'Mosquito-borne viral infection presenting with acute high fever and severe, debilitating polyarthralgia.', category: 'Infectious' },
  { id: 'rabies', name: 'Rabies Encephalitis', description: 'Fatal viral zoonotic neurotropic infection presenting with hydrophobia and aerophobia.', category: 'Infectious', isEmergency: true },
  { id: 'tetanus', name: 'Generalized Tetanus', description: 'Neuromuscular toxin-mediated spasm caused by Clostridium tetani, presenting with trismus.', category: 'Infectious', isEmergency: true },

  // --- Nephrology ---
  { id: 'alport-syndrome', name: 'Alport Syndrome', description: 'Genetic type IV collagen disorder characterized by progressive nephritis, sensorineural deafness, and cataracts.', category: 'Nephrology' },
  { id: 'goodpastures', name: 'Goodpasture\'s Syndrome', description: 'Anti-glomerular basement membrane (GBM) disease causing rapidly progressive glomerulonephritis and pulmonary hemorrhage.', category: 'Nephrology', isEmergency: true },
  { id: 'polycystic-kidney', name: 'Polycystic Kidney Disease (ADPKD)', description: 'Genetic disorder characterized by progressive fluid-filled cysts in bilateral kidneys.', category: 'Nephrology' },
  { id: 'renal-artery-stenosis', name: 'Renal Artery Stenosis', description: 'Narrowing of the renal artery, causing renovascular hypertension and ischemic nephropathy.', category: 'Nephrology' },
  { id: 'minimal-change', name: 'Minimal Change Disease', description: 'Glomerular disease characterized by podocyte foot process effacement, the leading cause of nephrotic syndrome in children.', category: 'Nephrology' },
  { id: 'iga-nephropathy', name: 'IgA Nephropathy (Berger\'s)', description: 'Immune complex deposition in glomerular mesangium, presenting with hematuria post upper respiratory infection.', category: 'Nephrology' },
  { id: 'liddle-syndrome', name: 'Liddle Syndrome', description: 'Rare autosomal dominant sodium channelopathy causing severe early-onset hypertension and hypokalemia.', category: 'Nephrology' },

  // --- Hematology ---
  { id: 'thalassemia', name: 'Thalassemia Major', description: 'Congenital hemoglobin disorder causing severe microcytic anemia and requiring lifelong transfusions.', category: 'Hematology' },
  { id: 'sickle-cell-trait', name: 'Sickle Cell Trait (HbAS)', description: 'Heterozygous carrier state for HbS, usually asymptomatic but susceptible to splenic infarction in hypoxia.', category: 'Hematology' },
  { id: 'aplastic-anemia', name: 'Severe Aplastic Anemia', description: 'Bone marrow failure disorder causing profound pancytopenia and hypocellular marrow.', category: 'Hematology' },
  { id: 'polycythemia-vera', name: 'Polycythemia Vera', description: 'Myeloproliferative neoplasm characterized by uncontrolled erythrocyte production and hyperviscosity.', category: 'Hematology' },
  { id: 'multiple-myeloma-crisis', name: 'Myeloma Hypercalcemic Crisis', description: 'Severe complications of myeloma bone resorption, causing extreme confusion and dehydration.', category: 'Hematology', isEmergency: true },
  { id: 'g6pd-deficiency', name: 'G6PD Hemolytic Crisis', description: 'Acute intravascular hemolysis triggered by oxidative stress (infections/drugs) in G6PD deficient patients.', category: 'Hematology', isEmergency: true },

  // --- Rheumatology ---
  { id: 'rheumatoid-flare', name: 'Rheumatoid Arthritis Flare', description: 'Acute worsening of joint inflammation and pain in a patient with diagnosed RA.', category: 'Rheumatology' }
];

export const NEW_DISEASES: Disease[] = NEW_BASE_DISEASES.map(base => {
  return {
    ...base,
    typicalSymptoms: ['Fatigue', 'Weakness', 'Aches', 'Unwell sensation'],
    typicalSigns: ['Altered vitals', 'Local tenderness'],
    typicalInvestigations: ['Complete Blood Count (CBC)', 'Serum Electrolytes (Na/K/Cl)', '12-Lead Electrocardiogram (ECG)'],
    typicalTreatments: ['Intravenous fluids', 'Symptomatic supportive therapy', 'Oxygenation support'],
    isEmergency: base.isEmergency || false
  };
});

const buildDefaultExamination = (diseaseName: string, category: string, isAtypical: boolean, isComorbid: boolean, hr: number, rr: number): ClinicalExamination => {
  const isAbnormalGI = category === 'Gastroenterology';
  const isAbnormalCardio = category === 'Cardiology';
  const isAbnormalResp = category === 'Respiratory';
  const isAbnormalNeuro = category === 'Neurology';

  return {
    general: {
      appearance: { finding: isComorbid ? 'Ill-appearing, distressed patient, tachypneic.' : 'Alert, oriented, in mild discomfort.', abnormal: isComorbid, duration: 2 },
      skin: { finding: isComorbid ? 'Clammy, cool extremities, mild pallor.' : 'Warm, dry, no rashes.', abnormal: isComorbid, duration: 2 },
      extremities: { finding: 'No clubbing or peripheral edema.', abnormal: false, duration: 2 },
      hydration: { finding: 'Mucous membranes moist, skin turgor normal.', abnormal: false, duration: 2 }
    },
    cardiovascular: {
      inspection: { finding: 'No visible scars or pulsations.', abnormal: false, duration: 2 },
      palpation: { finding: 'Apex beat located normally.', abnormal: false, duration: 2 },
      auscultation: { finding: isAbnormalCardio || hr > 100 ? 'Tachycardic, soft systolic murmur.' : 'S1, S2 audible, no murmurs.', abnormal: isAbnormalCardio || hr > 100, duration: 4 },
      perfusion: { finding: 'Capillary refill under 2 seconds, pulses equal.', abnormal: false, duration: 2 }
    },
    respiratory: {
      inspection: { finding: isAbnormalResp || rr > 20 ? 'Accessory muscle use, tachypnea.' : 'Normal expansion, no distress.', abnormal: isAbnormalResp || rr > 20, duration: 2 },
      palpation: { finding: 'Trachea midline, equal expansion.', abnormal: false, duration: 2 },
      percussion: { finding: 'Resonant percussion notes throughout.', abnormal: false, duration: 2 },
      auscultation: { finding: isAbnormalResp ? 'Decreased air entry with crackles/wheezes.' : 'Vesicular breath sounds, clear bilaterally.', abnormal: isAbnormalResp, duration: 4 }
    },
    gastrointestinal: {
      inspection: { finding: 'Abdomen flat, no distension or scars.', abnormal: false, duration: 2 },
      palpation: { finding: isAbnormalGI ? 'Tenderness on palpation with localized guarding.' : 'Soft, non-tender to deep palpation.', abnormal: isAbnormalGI, duration: 4 },
      percussion: { finding: 'Tympanitic note globally.', abnormal: false, duration: 2 },
      auscultation: { finding: 'Bowel sounds present and active.', abnormal: false, duration: 2 }
    },
    neurological: {
      mentalStatus: { finding: isAbnormalNeuro || isComorbid ? 'Confused, oriented only to self.' : 'Alert, oriented to time, place, and person.', abnormal: isAbnormalNeuro || isComorbid, duration: 2 },
      cranialNerves: { finding: 'Cranial nerves II-XII intact.', abnormal: false, duration: 4 },
      motor: { finding: 'Motor strength 5/5 globally.', abnormal: false, duration: 4 },
      sensory: { finding: 'Sensation intact to light touch.', abnormal: false, duration: 3 },
      coordination: { finding: 'Coordination normal.', abnormal: false, duration: 3 }
    }
  };
};

const buildDefaultTreatments = (category: string, diseaseId: string) => {
  const treatments: Record<string, { correct: boolean; consequence?: string; outcomeEffect: number }> = {};
  
  treatments['saline'] = { correct: true, consequence: 'Provides volume expansion and supportive hydration.', outcomeEffect: 10 };
  
  if (category === 'Cardiology') {
    treatments['aspirin'] = { correct: true, consequence: 'Antiplatelet therapy prevents thrombotic progression.', outcomeEffect: 15 };
    treatments['heparin'] = { correct: true, consequence: 'Anticoagulation prevents clot extension.', outcomeEffect: 15 };
    treatments['nitroglycerin'] = { correct: true, consequence: 'Vasodilator reduces cardiac workload and pain.', outcomeEffect: 10 };
    treatments['atorvastatin'] = { correct: true, consequence: 'Stabilizes endothelial plaques.', outcomeEffect: 5 };
    treatments['furosemide'] = { correct: false, consequence: 'May cause cardiovascular collapse if hypovolemic.', outcomeEffect: -10 };
  } else if (category === 'Respiratory') {
    treatments['albuterol'] = { correct: true, consequence: 'Beta-2 agonist bronchodilator relieves bronchospasm.', outcomeEffect: 15 };
    treatments['ipratropium'] = { correct: true, consequence: 'Anticholinergic bronchodilator reduces secretions.', outcomeEffect: 10 };
    treatments['prednisolone'] = { correct: true, consequence: 'Systemic steroid suppresses airway inflammation.', outcomeEffect: 15 };
  } else if (category === 'Infectious' || category === 'Infectious Disease') {
    treatments['ceftriaxone'] = { correct: true, consequence: 'Broad-spectrum antibiotic targets bacterial pathogen.', outcomeEffect: 20 };
    treatments['azithromycin'] = { correct: true, consequence: 'Atypical coverage completes antimicrobial regimen.', outcomeEffect: 10 };
    if (diseaseId === 'amebiasis' || diseaseId === 'amebic-liver') {
      treatments['metronidazole'] = { correct: true, consequence: 'Metronidazole targets anaerobic/protozoal infection.', outcomeEffect: 20 };
    }
  } else if (category === 'Neurology') {
    treatments['lorazepam'] = { correct: true, consequence: 'Benzodiazepine terminates active seizure activity.', outcomeEffect: 20 };
    treatments['levetiracetam'] = { correct: true, consequence: 'Anticonvulsant prevents recurrent seizures.', outcomeEffect: 15 };
    if (diseaseId === 'myasthenia-gravis') {
      treatments['prednisolone'] = { correct: true, consequence: 'Immunosuppression reduces acetylcholine receptor antibodies.', outcomeEffect: 15 };
    }
  } else if (category === 'Endocrinology') {
    if (diseaseId === 'addisons-disease') {
      treatments['prednisolone'] = { correct: true, consequence: 'Glucocorticoid replacement therapy.', outcomeEffect: 20 };
      treatments['saline'] = { correct: true, consequence: 'Aggressive fluid resuscitation corrects hyponatremia and dehydration.', outcomeEffect: 20 };
    } else if (diseaseId === 'graves-disease') {
      treatments['carvedilol'] = { correct: true, consequence: 'Beta-blocker controls hyperthyroid tachycardia.', outcomeEffect: 15 };
    } else if (diseaseId === 'diabetic-coma' || diseaseId === 'dka') {
      treatments['insulin'] = { correct: true, consequence: 'Insulin infusion corrects hyperglycemia.', outcomeEffect: 20 };
      treatments['saline'] = { correct: true, consequence: 'Corrects profound volume depletion.', outcomeEffect: 20 };
    }
  } else if (category === 'Gastroenterology') {
    if (diseaseId === 'amebic-abscess' || diseaseId === 'amebiasis') {
      treatments['metronidazole'] = { correct: true, consequence: 'Eliminates amebic trophozoites in liver.', outcomeEffect: 20 };
    } else {
      treatments['ceftriaxone'] = { correct: true, consequence: 'Covers secondary bacterial infections.', outcomeEffect: 15 };
    }
    treatments['saline'] = { correct: true, consequence: 'Maintains hydration in acute gastrointestinal stress.', outcomeEffect: 10 };
  } else if (category === 'Toxicology') {
    if (diseaseId === 'organophosphate') {
      treatments['atropine'] = { correct: true, consequence: 'Competitive muscarinic block reverses cholinergic crisis.', outcomeEffect: 25 };
      treatments['pralidoxime'] = { correct: true, consequence: 'Reactivates cholinesterase enzyme.', outcomeEffect: 20 };
    }
  }

  return treatments;
};

const buildDefaultProcedures = (category: string, diseaseId: string, isEmergency: boolean) => {
  const procedures: Record<string, { correct: boolean; consequence?: string; outcomeEffect: number }> = {};

  procedures['iv-access'] = { correct: true, consequence: 'Secures peripheral access for therapies.', outcomeEffect: 10 };

  if (isEmergency) {
    procedures['fluid-resuscitation'] = { correct: true, consequence: 'Resuscitates systemic pressure in crisis.', outcomeEffect: 15 };
  }

  if (category === 'Cardiology') {
    procedures['ecg-monitoring'] = { correct: true, consequence: 'Monitors for life-threatening arrhythmias.', outcomeEffect: 10 };
    if (diseaseId === 'brugada') {
      procedures['defibrillation'] = { correct: true, consequence: 'Aborts sudden ventricular fibrillation.', outcomeEffect: 20 };
    } else {
      procedures['defibrillation'] = { correct: false, consequence: 'Unsynchronized shock is dangerous without VT/VF.', outcomeEffect: -20 };
    }
  } else if (category === 'Respiratory') {
    procedures['oxygen-therapy'] = { correct: true, consequence: 'Corrects respiratory hypoxemia.', outcomeEffect: 15 };
    if (isEmergency) {
      procedures['intubation'] = { correct: true, consequence: 'Secures respiratory drive and airway protection.', outcomeEffect: 15 };
    }
  } else if (category === 'Neurology') {
    procedures['gcs-monitoring'] = { correct: true, consequence: 'Serial tracking detects signs of herniation.', outcomeEffect: 10 };
  }

  return procedures;
};

export function generateNewCases(): ClinicalCase[] {
  const cases: ClinicalCase[] = [];

  NEW_DISEASES.forEach((disease, idx) => {
    const variants = ['classic', 'atypical', 'comorbid'];
    
    variants.forEach(variant => {
      const caseId = `new-${disease.id}-${variant}`;
      let title = '';
      let difficulty: 'easy' | 'medium' | 'hard' | 'expert' = 'medium';
      let age = 22 + (idx % 25);
      let sex: 'Male' | 'Female' = idx % 2 === 0 ? 'Male' : 'Female';
      let occupation = idx % 2 === 0 ? 'Medical Student' : 'Bank Manager';
      let chiefComplaint = '';
      let symptomsDetail = '';
      let pastHistory = 'No significant past medical history.';
      let severity: CaseSeverity = 'moderate';

      let hr = 78;
      let bp = '120/80';
      let temp = 37.0;
      let spo2 = 98;
      let rr = 14;

      if (variant === 'classic') {
        title = `Classic Presentation of ${disease.name}`;
        difficulty = idx % 3 === 0 ? 'easy' : 'medium';
        chiefComplaint = `Classic signs of ${disease.name.toLowerCase()} presenting over the past 24-48 hours.`;
        symptomsDetail = `The patient presents complaining of classic symptoms matching ${disease.name}. The onset was acute and progressed steadily.`;
        severity = 'moderate';
      } else if (variant === 'atypical') {
        title = `Atypical Presentation of ${disease.name}`;
        difficulty = idx % 3 === 0 ? 'medium' : 'hard';
        age = 55 + (idx % 20);
        chiefComplaint = `Vague systemic discomfort, fatigue, and low-grade signs for one week.`;
        symptomsDetail = `Patient presents with atypical features of ${disease.name}. There are minimal primary textbook symptoms, mostly generalized weakness, malaise, and mild sub-febrile temperature.`;
        severity = 'severe';
        hr = 90;
        bp = '135/85';
        temp = 37.5;
      } else {
        title = `Complex ${disease.name} with Clinical Complications`;
        difficulty = 'expert';
        age = 65 + (idx % 15);
        chiefComplaint = `Severe acute worsening of systemic vitals complicating baseline clinical state.`;
        symptomsDetail = `A complex and high-risk presentation of ${disease.name}. Demonstrates severe disease progression and organ strain. Critical monitoring is indicated.`;
        pastHistory = 'Diagnosed type 2 diabetes mellitus and chronic mild hypertension.';
        severity = 'critical';
        hr = 106;
        bp = '98/58';
        temp = 38.3;
        spo2 = 91;
        rr = 22;
      }

      cases.push({
        id: caseId,
        diseaseId: disease.id,
        title,
        difficulty,
        age,
        sex,
        occupation,
        personality: 'Anxious',
        historianQuality: 'Excellent Historian',
        chiefComplaint,
        historySummary: chiefComplaint,
        vitalSigns: { temp, hr, bp, spo2, rr },
        riskFactors: [],
        signs: {},
        investigations: {},
        treatments: buildDefaultTreatments(disease.category || '', disease.id),
        procedures: buildDefaultProcedures(disease.category || '', disease.id, disease.isEmergency || false),
        surgicalReferralNeeded: false,
        correctDiagnosisId: disease.id,
        learningObjectives: [`Diagnose and appropriately stabilize ${disease.name}.`],
        comorbidities: [],
        historyDetails: {
          presentIllness: symptomsDetail,
          pastHistory,
          medications: 'None regular.',
          familyHistory: 'No similar conditions in family.',
          socialHistory: 'Non-smoker, drinks socially.',
          lifestyle: 'Mainly sedentary.',
          symptomsDetail: symptomsDetail
        },
        examination: buildDefaultExamination(
          disease.name,
          disease.category || '',
          variant === 'atypical',
          variant === 'comorbid',
          hr,
          rr
        ),
        severity: severity,
        // Custom keys supported in client runtime
        symptoms: [],
        recommendedManagement: {
          medications: [],
          procedures: [],
          monitoringIntervalMinutes: 15
        },
        isEmergency: disease.isEmergency || false
      } as any);
    });
  });

  return cases;
}

export function generateNewProgressionRules(): DiseaseProgressionRule[] {
  return NEW_BASE_DISEASES.map(disease => {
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
    } else {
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

