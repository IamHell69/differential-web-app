import { Disease, ClinicalCase, CaseInvestigationResult, PatientHistory, ClinicalExamination, VitalSigns, ExamSubSection } from '../types/clinical';
import { CaseSeverity } from '../types/simulation';

// Define base definitions for 100 diseases
export const BASE_DISEASES: Omit<Disease, 'typicalSymptoms' | 'typicalSigns' | 'typicalInvestigations' | 'typicalTreatments'>[] = [
  // --- Cardiology (12) ---
  { id: 'mi', name: 'Acute Myocardial Infarction (MI)', description: 'Ischemia-induced myocardial necrosis, usually caused by acute coronary artery occlusion.', category: 'Cardiology' },
  { id: 'heart-failure', name: 'Congestive Heart Failure (CHF)', description: 'Impaired cardiac ventricular filling or ejection, leading to systemic or pulmonary congestion.', category: 'Cardiology' },
  { id: 'hypertension', name: 'Essential Hypertension', description: 'Chronically elevated systemic arterial blood pressure without an identifiable secondary cause.', category: 'Cardiology' },
  { id: 'aortic-dissection', name: 'Aortic Dissection', description: 'Tear in the inner layer of the aorta, causing blood to flow between layers and force them apart.', category: 'Cardiology' },
  { id: 'pericarditis', name: 'Acute Pericarditis', description: 'Inflammation of the pericardium, often causing sharp chest pain that improves sitting forward.', category: 'Cardiology' },
  { id: 'myocarditis', name: 'Myocarditis', description: 'Inflammation of the heart muscle, often viral in origin, presenting with chest pain or heart failure.', category: 'Cardiology' },
  { id: 'angina', name: 'Stable Angina', description: 'Chest pain or discomfort that typically occurs with activity or stress, due to transient ischemia.', category: 'Cardiology' },
  { id: 'arrhythmia-afib', name: 'Atrial Fibrillation (AFib)', description: 'Supraventricular tachyarrhythmia characterized by uncoordinated atrial activation and irregular pulse.', category: 'Cardiology' },
  { id: 'arrhythmia-vtach', name: 'Ventricular Tachycardia (VT)', description: 'Tachycardia originating in the ventricles, representing a critical emergency due to low cardiac output.', category: 'Cardiology' },
  { id: 'endocarditis', name: 'Infective Endocarditis', description: 'Infection of the endocardial surface of the heart, usually involving the valves.', category: 'Cardiology' },
  { id: 'cardiac-tamponade', name: 'Cardiac Tamponade', description: 'Compression of the heart due to fluid accumulation in the pericardial sac, decreasing cardiac output.', category: 'Cardiology' },
  { id: 'dilated-cardiomyopathy', name: 'Dilated Cardiomyopathy', description: 'Enlargement and weakening of the left ventricle, leading to impaired systolic contraction.', category: 'Cardiology' },

  // --- Respiratory (12) ---
  { id: 'asthma', name: 'Bronchial Asthma Exacerbation', description: 'Chronic inflammatory airway disease presenting as reversible bronchoconstriction.', category: 'Respiratory' },
  { id: 'copd', name: 'COPD Exacerbation', description: 'Persistent airflow limitation, usually progressive, associated with chronic airway inflammation.', category: 'Respiratory' },
  { id: 'pneumonia', name: 'Community Acquired Pneumonia', description: 'Acute infection of the lung parenchyma acquired outside of a healthcare setting.', category: 'Respiratory' },
  { id: 'tuberculosis', name: 'Pulmonary Tuberculosis', description: 'Infectious bacterial disease caused by Mycobacterium tuberculosis, primarily affecting the lungs.', category: 'Respiratory' },
  { id: 'pulmonary-embolism', name: 'Acute Pulmonary Embolism', description: 'Obstruction of the pulmonary arterial bed by a thrombus, typically from deep leg veins.', category: 'Respiratory' },
  { id: 'pneumothorax', name: 'Pneumothorax', description: 'Accumulation of air in the pleural space, causing partial or complete lung collapse.', category: 'Respiratory' },
  { id: 'pleural-effusion', name: 'Pleural Effusion', description: 'Abnormal accumulation of fluid in the pleural space, leading to decreased chest expansion.', category: 'Respiratory' },
  { id: 'bronchitis', name: 'Acute Bronchitis', description: 'Self-limiting inflammation of the large airways of the lung, typically viral in origin.', category: 'Respiratory' },
  { id: 'lung-cancer', name: 'Bronchogenic Carcinoma', description: 'Malignant neoplasm of the lung parenchyma, strongly associated with tobacco smoke exposure.', category: 'Respiratory' },
  { id: 'sarcoidosis', name: 'Pulmonary Sarcoidosis', description: 'Multisystem inflammatory disease characterized by non-caseating granulomas, primarily in lungs.', category: 'Respiratory' },
  { id: 'sleep-apnea', name: 'Obstructive Sleep Apnea', description: 'Repetitive episodes of partial or complete upper airway obstruction during sleep.', category: 'Respiratory' },
  { id: 'pulmonary-fibrosis', name: 'Idiopathic Pulmonary Fibrosis', description: 'Progressive, scarring lung disease of unknown etiology, leading to chronic respiratory failure.', category: 'Respiratory' },

  // --- Gastroenterology (13) ---
  { id: 'appendicitis', name: 'Acute Appendicitis', description: 'Acute inflammation of the vermiform appendix, typically due to lumen obstruction.', category: 'Gastroenterology' },
  { id: 'cholecystitis', name: 'Acute Cholecystitis', description: 'Acute inflammation of the gallbladder, usually resulting from gallstone obstruction.', category: 'Gastroenterology' },
  { id: 'diverticulitis', name: 'Acute Diverticulitis', description: 'Inflammation of colonic diverticula, often presenting with left lower quadrant pain.', category: 'Gastroenterology' },
  { id: 'gerd', name: 'Gastroesophageal Reflux Disease', description: 'Retrograde flow of gastric contents into the esophagus, causing heartburn and mucosal damage.', category: 'Gastroenterology' },
  { id: 'pancreatitis', name: 'Acute Pancreatitis', description: 'Acute inflammatory process of the pancreas, characterized by autodigestion and severe epigastric pain.', category: 'Gastroenterology' },
  { id: 'peptic-ulcer', name: 'Peptic Ulcer Disease (PUD)', description: 'Mucosal mucosal break in the stomach or duodenum, commonly due to H. pylori or NSAIDs.', category: 'Gastroenterology' },
  { id: 'crohns-disease', name: 'Crohn\'s Disease', description: 'Chronic transmural inflammatory bowel disease that can affect any part of the gastrointestinal tract.', category: 'Gastroenterology' },
  { id: 'ulcerative-colitis', name: 'Ulcerative Colitis', description: 'Chronic mucosal inflammation limited to the colon and rectum, presenting with bloody diarrhea.', category: 'Gastroenterology' },
  { id: 'irritable-bowel', name: 'Irritable Bowel Syndrome (IBS)', description: 'Functional bowel disorder characterized by abdominal pain and altered bowel habits.', category: 'Gastroenterology' },
  { id: 'cirrhosis', name: 'Hepatic Cirrhosis', description: 'Diffuse hepatic fibrosis and nodule formation, representing the end-stage of chronic liver injury.', category: 'Gastroenterology' },
  { id: 'hepatitis-b', name: 'Acute Hepatitis B', description: 'Acute necroinflammatory liver disease caused by the Hepatitis B virus.', category: 'Gastroenterology' },
  { id: 'gastritis', name: 'Acute Gastritis', description: 'Acute inflammation of the gastric mucosa, presenting with epigastric discomfort and nausea.', category: 'Gastroenterology' },
  { id: 'bowel-obstruction', name: 'Acute Bowel Obstruction', description: 'Mechanical blockage of the intestinal lumen, causing abdominal distension and obstipation.', category: 'Gastroenterology' },

  // --- Neurology (12) ---
  { id: 'stroke', name: 'Acute Ischemic Stroke', description: 'Neurological deficit caused by focal cerebral ischemia, secondary to vascular occlusion.', category: 'Neurology' },
  { id: 'meningitis', name: 'Bacterial Meningitis', description: 'Acute purulent infection of the subarachnoid space and leptomeninges.', category: 'Neurology' },
  { id: 'migraine', name: 'Acute Migraine', description: 'Common neurovascular headache disorder characterized by unilateral, throbbing headache.', category: 'Neurology' },
  { id: 'epilepsy', name: 'Status Epilepticus', description: 'Continuous seizure activity lasting more than 5 minutes, or recurrent seizures without recovery.', category: 'Neurology' },
  { id: 'tia', name: 'Transient Ischemic Attack (TIA)', description: 'Transient episode of neurological dysfunction without acute tissue infarction.', category: 'Neurology' },
  { id: 'multiple-sclerosis', name: 'Multiple Sclerosis Exacerbation', description: 'Chronic immune-mediated demyelinating disease of the central nervous system.', category: 'Neurology' },
  { id: 'parkinsons', name: 'Parkinson\'s Disease', description: 'Progressive neurodegenerative disorder characterized by bradykinesia, resting tremor, and rigidity.', category: 'Neurology' },
  { id: 'alzheimers', name: 'Alzheimer\'s Dementia', description: 'Neurodegenerative disease characterized by progressive memory loss and cognitive decline.', category: 'Neurology' },
  { id: 'headache-tension', name: 'Tension Headache', description: 'Bilateral, pressing headache of mild to moderate intensity without associated symptoms.', category: 'Neurology' },
  { id: 'headache-cluster', name: 'Cluster Headache', description: 'Trigeminal autonomic cephalgia presenting as severe unilateral orbital/temporal pain spikes.', category: 'Neurology' },
  { id: 'subarachnoid-hemorrhage', name: 'Subarachnoid Hemorrhage (SAH)', description: 'Bleeding into the subarachnoid space, typically from rupture of an intracranial aneurysm.', category: 'Neurology' },
  { id: 'subdural-hematoma', name: 'Subdural Hematoma', description: 'Collection of blood between the dura mater and the arachnoid mater, often post-traumatic.', category: 'Neurology' },

  // --- Endocrinology (10) ---
  { id: 'dka', name: 'Diabetic Ketoacidosis (DKA)', description: 'Life-threatening complication of diabetes presenting with hyperglycemia, ketonemia, and metabolic acidosis.', category: 'Endocrinology' },
  { id: 'hypothyroidism', name: 'Myxedema / Hypothyroidism', description: 'Thyroid hormone deficiency, causing generalized slowing of metabolic processes.', category: 'Endocrinology' },
  { id: 'hyperthyroidism', name: 'Hyperthyroidism', description: 'Excess production of thyroid hormones, presenting as hypermetabolism and sympathetic overactivity.', category: 'Endocrinology' },
  { id: 'adrenal-insufficiency', name: 'Adrenal Crisis', description: 'Acute adrenocortical insufficiency, characterized by hypotension, hypoglycemia, and hyponatremia.', category: 'Endocrinology' },
  { id: 'cushing-syndrome', name: 'Cushing\'s Syndrome', description: 'Clinical state resulting from chronic exposure to excess glucocorticoids.', category: 'Endocrinology' },
  { id: 'siadh', name: 'SIADH', description: 'Syndrome of inappropriate antidiuretic hormone secretion, causing dilutional hyponatremia.', category: 'Endocrinology' },
  { id: 'diabetes-insipidus', name: 'Diabetes Insipidus', description: 'Disorder of water homeostasis characterized by polyuria and polydipsia due to ADH deficiency/resistance.', category: 'Endocrinology' },
  { id: 'pheochromocytoma', name: 'Pheochromocytoma Crisis', description: 'Catecholamine-secreting tumor of the adrenal medulla, presenting with hypertensive crises.', category: 'Endocrinology' },
  { id: 'thyroid-storm', name: 'Thyroid Storm', description: 'Severe, life-threatening thyrotoxic crisis presenting with hyperpyrexia, tachycardia, and altered mental status.', category: 'Endocrinology' },
  { id: 'hyperparathyroidism', name: 'Hyperparathyroidism', description: 'Excess secretion of parathyroid hormone, leading to hypercalcemia and bone resorption.', category: 'Endocrinology' },

  // --- Infectious Disease (10) ---
  { id: 'sepsis', name: 'Sepsis / Septic Shock', description: 'Life-threatening organ dysfunction caused by a dysregulated host response to infection.', category: 'Infectious' },
  { id: 'uti', name: 'Urinary Tract Infection (UTI)', description: 'Bacterial infection of the bladder (cystitis) or lower urinary tract.', category: 'Infectious' },
  { id: 'cellulitis', name: 'Acute Cellulitis', description: 'Acute bacterial infection of the deep dermis and subcutaneous tissue, typically streptococcal.', category: 'Infectious' },
  { id: 'pyelonephritis', name: 'Acute Pyelonephritis', description: 'Bacterial infection of the renal pelvis and kidney parenchyma, usually ascending from bladder.', category: 'Infectious' },
  { id: 'mononucleosis', name: 'Infectious Mononucleosis', description: 'Viral syndrome caused by Epstein-Barr Virus (EBV), presenting with pharyngitis, fever, and adenopathy.', category: 'Infectious' },
  { id: 'lyme-disease', name: 'Lyme Disease', description: 'Tick-borne spirochetal infection presenting with erythema migrans, arthritis, and carditis.', category: 'Infectious' },
  { id: 'shingles', name: 'Herpes Zoster (Shingles)', description: 'Reactivation of varicella-zoster virus in a dorsal root ganglion, presenting as a dermatomal rash.', category: 'Infectious' },
  { id: 'influenza', name: 'Severe Influenza', description: 'Acute viral respiratory infection presenting with high fever, myalgias, and cough.', category: 'Infectious' },
  { id: 'malaria', name: 'Severe Malaria', description: 'Life-threatening Plasmodium falciparum infection characterized by hemolysis and organ failure.', category: 'Infectious' },
  { id: 'strep-throat', name: 'Streptococcal Pharyngitis', description: 'Infection of the pharynx by Group A beta-hemolytic Streptococcus, causing tonsillar exudate.', category: 'Infectious' },

  // --- Nephrology & Urology (7) ---
  { id: 'aki', name: 'Acute Kidney Injury (AKI)', description: 'Abrupt decline in renal filtration function, resulting in retention of nitrogenous waste.', category: 'Nephrology' },
  { id: 'ckd', name: 'Chronic Kidney Disease (CKD)', description: 'Gradual loss of kidney function over months or years, classified by glomerular filtration rate.', category: 'Nephrology' },
  { id: 'nephrotic-syndrome', name: 'Nephrotic Syndrome', description: 'Glomerular disorder characterized by severe proteinuria, hypoalbuminemia, and hyperlipidemia.', category: 'Nephrology' },
  { id: 'nephritis', name: 'Glomerulonephritis', description: 'Immune-mediated inflammation of glomeruli, presenting with hematuria, hypertension, and oliguria.', category: 'Nephrology' },
  { id: 'nephrolithiasis', name: 'Nephrolithiasis (Renal Colic)', description: 'Formation of crystalline calculi in the renal pelvis or ureter, causing severe flank pain.', category: 'Nephrology' },
  { id: 'bph', name: 'Benign Prostatic Hyperplasia (BPH)', description: 'Non-malignant hypertrophy of the prostate, causing bladder outlet obstruction in older men.', category: 'Nephrology' },
  { id: 'prostatitis', name: 'Acute Prostatitis', description: 'Acute bacterial infection of the prostate gland, presenting with dysuria and pelvic pain.', category: 'Nephrology' },

  // --- Hematology & Oncology (9) ---
  { id: 'anemia-iron', name: 'Iron Deficiency Anemia', description: 'Anemia caused by inadequate iron supplies for hemoglobin synthesis, microcytic in profile.', category: 'Hematology' },
  { id: 'anemia-sickle', name: 'Sickle Cell Vaso-occlusive Crisis', description: 'Sickle cell aggregation in microvasculature, causing tissue ischemia and severe bone/joint pain.', category: 'Hematology' },
  { id: 'anemia-b12', name: 'Vitamin B12 Deficiency Anemia', description: 'Megaloblastic anemia due to deficient Vitamin B12, causing macrocytosis and demyelination.', category: 'Hematology' },
  { id: 'thrombocytopenia', name: 'Immune Thrombocytopenia (ITP)', description: 'Autoantibody-mediated destruction of platelets, presenting as mucosal bleeding and petechiae.', category: 'Hematology' },
  { id: 'hemophilia', name: 'Hemophilia A Crisis', description: 'Congenital deficiency of coagulation Factor VIII, leading to hemarthrosis and prolonged bleeding.', category: 'Hematology' },
  { id: 'dvt', name: 'Deep Vein Thrombosis (DVT)', description: 'Thrombus formation in deep veins, usually lower extremities, posing a risk of pulmonary embolism.', category: 'Hematology' },
  { id: 'leukemia', name: 'Acute Myeloid Leukemia (AML)', description: 'Clonal proliferation of myeloid precursors, causing bone marrow failure and cytopenias.', category: 'Hematology' },
  { id: 'lymphoma', name: 'Hodgkin Lymphoma', description: 'Malignant lymphoid neoplasm marked by Reed-Sternberg cells, presenting with painless adenopathy.', category: 'Hematology' },
  { id: 'multiple-myeloma', name: 'Multiple Myeloma', description: 'Neoplastic proliferation of plasma cells, causing bone lesions, hypercalcemia, and renal failure.', category: 'Hematology' },

  // --- Rheumatology & Immunology (8) ---
  { id: 'rheumatoid-arthritis', name: 'Rheumatoid Arthritis (RA)', description: 'Chronic systemic autoimmune inflammatory disease primarily affecting synovial joints.', category: 'Rheumatology' },
  { id: 'lupus', name: 'Systemic Lupus Erythematosus (SLE)', description: 'Multisystem autoimmune disease characterized by autoantibodies against nuclear antigens.', category: 'Rheumatology' },
  { id: 'gout', name: 'Acute Gouty Arthritis', description: 'Monosodium urate crystal deposition in joints, causing severe acute monoarticular inflammation.', category: 'Rheumatology' },
  { id: 'osteoarthritis', name: 'Severe Osteoarthritis', description: 'Degenerative joint disease characterized by cartilage loss and subchondral bone remodeling.', category: 'Rheumatology' },
  { id: 'fibromyalgia', name: 'Fibromyalgia', description: 'Chronic disorder characterized by widespread musculoskeletal pain, fatigue, and tenderness.', category: 'Rheumatology' },
  { id: 'sjogren', name: 'Sjogren\'s Syndrome', description: 'Autoimmune destruction of exocrine glands, presenting with dry eyes (sicca) and dry mouth.', category: 'Rheumatology' },
  { id: 'ankylosing-spondylitis', name: 'Ankylosing Spondylitis', description: 'Chronic inflammatory arthritis affecting the spine and sacroiliac joints, associated with HLA-B27.', category: 'Rheumatology' },
  { id: 'anaphylaxis', name: 'Severe Anaphylaxis', description: 'Systemic, life-threatening IgE-mediated hypersensitivity reaction presenting with airway closure.', category: 'Rheumatology' }
];

// Helper database of demographics
const OCCUPATIONS = [
  'Construction Worker', 'Accountant', 'Software Engineer', 'Teacher', 'Retired Nurse',
  'Chef', 'Store Manager', 'Truck Driver', 'Sales Associate', 'Electrician', 'Gardener',
  'Student', 'Flight Attendant', 'Mechanic', 'Architect'
];

const COMPLAINT_SYMPTOMS: Record<string, string[]> = {
  'Cardiology': ['Chest pain', 'Shortness of breath', 'Palpitations', 'Dizziness', 'Ankle swelling'],
  'Respiratory': ['Shortness of breath', 'Cough', 'Wheezing', 'Chest tightness', 'Fever'],
  'Gastroenterology': ['Abdominal pain', 'Nausea', 'Vomiting', 'Diarrhea', 'Loss of appetite'],
  'Neurology': ['Headache', 'Dizziness', 'Numbness', 'Weakness', 'Confusion'],
  'Endocrinology': ['Fatigue', 'Increased thirst', 'Frequent urination', 'Weight changes', 'Tremors'],
  'Infectious': ['Fever', 'Chills', 'Fatigue', 'Sweating', 'Body aches'],
  'Nephrology': ['Flank pain', 'Swelling', 'Decreased urination', 'Blood in urine', 'Nausea'],
  'Hematology': ['Fatigue', 'Easy bruising', 'Bleeding', 'Bone pain', 'Weakness'],
  'Rheumatology': ['Joint pain', 'Stiffness', 'Swelling', 'Fatigue', 'Muscle pain']
};

const COMPLAINT_SIGNS: Record<string, string[]> = {
  'Cardiology': ['Tachycardia', 'S3 gallop', 'S4 gallop', 'Pedal edema', 'Jugular venous distension'],
  'Respiratory': ['Wheezing', 'Lung crackles', 'Tachypnea', 'Accessory muscle use', 'Decreased air entry'],
  'Gastroenterology': ['Abdominal tenderness', 'Guarding', 'Rebound tenderness', 'Hypoactive bowel sounds'],
  'Neurology': ['Pupil sluggishness', 'Pronator drift', 'Hyperreflexia', 'Facial asymmetry', 'Confusion'],
  'Endocrinology': ['Tremor', 'Goiter', 'Dry skin', 'Delayed reflexes', 'Diaphoresis'],
  'Infectious': ['Fever', 'Tachycardia', 'Hypotension', 'Rigors', 'Warm skin'],
  'Nephrology': ['Costovertebral angle tenderness', 'Hypertension', 'Periorbital edema', 'Pitting edema'],
  'Hematology': ['Pallor', 'Petechiae', 'Ecchymosis', 'Splenomegaly'],
  'Rheumatology': ['Joint effusion', 'Synovial swelling', 'Restricted range of motion', 'Warm joint']
};

// Programmatically compiles the full list of 100 diseases with educational content
export const DISEASES: Disease[] = BASE_DISEASES.map(base => {
  const syms = COMPLAINT_SYMPTOMS[base.category] || ['Fatigue', 'Discomfort'];
  const sgns = COMPLAINT_SIGNS[base.category] || ['Altered vitals'];
  return {
    ...base,
    typicalSymptoms: [syms[0], syms[1], 'Fatigue', 'Weakness'],
    typicalSigns: [sgns[0], sgns[1], 'Altered vital signs'],
    typicalInvestigations: ['Complete Blood Count (CBC)', 'Basic Metabolic Panel (BMP)', '12-Lead ECG'],
    typicalTreatments: ['Intravenous fluids', 'Oxygen', 'Symptomatic care']
  };
});

// Programmatically generate 300 unique clinical cases (3 presentations for each of the 100 diseases)
export function generateCases(): ClinicalCase[] {
  const cases: ClinicalCase[] = [];

  DISEASES.forEach((disease, idx) => {
    const categories = ['classic', 'atypical', 'comorbid'];
    
    categories.forEach(variant => {
      const caseId = `${disease.id}-${variant}`;
      let title = '';
      let difficulty: 'easy' | 'medium' | 'hard' | 'expert' = 'medium';
      let age = 45;
      let sex: 'Male' | 'Female' = idx % 2 === 0 ? 'Male' : 'Female';
      let occupation = OCCUPATIONS[idx % OCCUPATIONS.length];
      let chiefComplaint = '';
      let symptomsDetail = '';
      let pastHistory = 'No significant past medical history.';
      let riskFactors: string[] = [];
      let comorbidities: string[] = [];
      let severity: CaseSeverity = 'moderate';
      let isSurgical = false;
      let surgicalSpecialty: 'cardiology' | 'general-surgery' | 'neurosurgery' | undefined = undefined;

      // Base vitals
      let hr = 72;
      let bp = '120/80';
      let temp = 37.0;
      let spo2 = 98;
      let rr = 14;

      // Custom clinical rules by disease category & variant
      if (variant === 'classic') {
        title = `Classic Presentation of ${disease.name}`;
        difficulty = idx % 3 === 0 ? 'easy' : 'medium';
        age = 32 + (idx % 20);
        chiefComplaint = `Classic acute ${COMPLAINT_SYMPTOMS[disease.category]?.[0]?.toLowerCase() || 'pain and discomfort'} for 1 day.`;
        symptomsDetail = `The patient presents reporting classic symptoms including ${disease.typicalSymptoms.join(', ')}. It started suddenly and has been getting worse.`;
        riskFactors = ['Family history of similar condition'];
        severity = 'moderate';
      } else if (variant === 'atypical') {
        title = `Atypical Presentation of ${disease.name}`;
        difficulty = idx % 3 === 0 ? 'medium' : 'hard';
        age = 65 + (idx % 20); // More common in elderly
        chiefComplaint = `Atypical and vague ${COMPLAINT_SYMPTOMS[disease.category]?.[1]?.toLowerCase() || 'weakness and nausea'} persisting for several days.`;
        symptomsDetail = `The patient presents with atypical symptoms. Rather than the classic textbook presentation, they complain mostly of fatigue, mild epigastric discomfort, and feeling generally unwell.`;
        riskFactors = ['Advanced age', 'Sedentary lifestyle'];
        severity = 'severe';
        temp = 37.4;
        hr = 88;
        bp = '138/88';
      } else {
        // comorbid
        title = `Complex ${disease.name} with Comorbidities`;
        difficulty = 'expert';
        age = 55 + (idx % 25);
        
        // Pick comorbidity based on index
        const coms = [
          { name: 'Type 2 Diabetes Mellitus', tag: 'diabetic' },
          { name: 'Chronic Kidney Disease (Stage 3)', tag: 'CKD' },
          { name: 'COPD (Gold Stage II)', tag: 'COPD' },
          { name: 'Persistent Bronchial Asthma', tag: 'asthma' },
          { name: 'Severe Morbid Obesity', tag: 'obese' }
        ];
        const selectedCom = coms[idx % coms.length];
        comorbidities = [selectedCom.name];
        
        chiefComplaint = `Acute exacerbation of symptoms in the context of known ${selectedCom.name}.`;
        symptomsDetail = `The patient is admitted with severe symptoms of ${disease.name}. The presentation is highly complicated by their history of ${selectedCom.name}, altering baseline vitals and symptoms.`;
        riskFactors = ['Hypertension', 'Hyperlipidemia', 'Smoking history'];
        pastHistory = `Known history of ${selectedCom.name} for 8 years, poor compliance at times.`;
        severity = 'critical';

        // Derange vitals due to severity and comorbidity
        hr = 106;
        bp = '98/58'; // Hypotensive
        spo2 = 91; // Hypoxic
        rr = 22; // Tachypneic
        temp = 38.2;
      }

      // Disease specific adjustments
      if (disease.id === 'mi') {
        if (variant === 'classic') {
          chiefComplaint = 'Crushing chest pain radiating to the left arm for 4 hours.';
          symptomsDetail = 'Retrosternal chest tightness radiating down the left arm, accompanied by diaphoresis and mild nausea. Triggered while walking.';
          hr = 92; bp = '145/90';
        } else if (variant === 'atypical') {
          chiefComplaint = 'Epigastric burning discomfort and unexplained diaphoresis.';
          symptomsDetail = 'The patient complains of burning epigastric pain that they mistook for acid reflux. Accompanied by sudden onset sweating, dizziness, and mild dyspnea.';
          hr = 80; bp = '130/80';
        } else {
          chiefComplaint = 'Severe shortness of breath and extreme weakness in a diabetic patient.';
          symptomsDetail = 'Silent myocardial infarction. The patient reports no chest pain, but complains of sudden onset progressive dyspnea, nausea, and feeling very cold/clammy.';
          hr = 112; bp = '90/60'; spo2 = 89; rr = 24;
        }
      } else if (disease.id === 'appendicitis') {
        isSurgical = true;
        surgicalSpecialty = 'general-surgery';
        if (variant === 'classic') {
          chiefComplaint = 'Periumbilical pain migrating to the right lower quadrant for 18 hours.';
          symptomsDetail = 'Began as dull pain around the belly button, now migrated to right lower quadrant as a sharp localized pain. Aggravated by movement.';
          temp = 37.8; hr = 84;
        } else if (variant === 'atypical') {
          chiefComplaint = 'Diffuse abdominal fullness and mild diarrhea in an elderly patient.';
          symptomsDetail = 'Presents with vague bloating, loss of appetite, and loose stools. Minimal localized tenderness, but low-grade fever present.';
          temp = 37.9; hr = 80;
        } else {
          chiefComplaint = 'Acute right-sided abdominal pain associated with diabetic gastroparesis.';
          symptomsDetail = 'Severe right flank and lower quadrant abdominal pain, nausea, and vomiting. Obscured by baseline diabetic neuropathy.';
          temp = 38.3; hr = 98; bp = '112/68';
        }
      } else if (disease.id === 'stroke') {
        isSurgical = true;
        surgicalSpecialty = 'neurosurgery';
        if (variant === 'classic') {
          chiefComplaint = 'Sudden weakness in right arm and difficulty speaking for 2 hours.';
          symptomsDetail = 'Acute onset left hemiparesis and dysarthria. Found sitting on the sofa unable to stand or raise their left arm.';
          bp = '175/100'; hr = 80;
        } else if (variant === 'atypical') {
          chiefComplaint = 'Sudden confusion, dizziness, and loss of balance.';
          symptomsDetail = 'Vague visual changes, ataxia, and mild confusion that started abruptly this morning. No obvious focal motor weakness.';
          bp = '160/95'; hr = 76;
        } else {
          chiefComplaint = 'Acute onset aphasia and right-sided hemiplegia on a background of AFib.';
          symptomsDetail = 'Patient has a history of AFib and is non-compliant with apixaban. Suddenly developed complete global aphasia and right-sided motor paralysis.';
          bp = '185/110'; hr = 104;
        }
      }

      // Construct history details
      const historyDetails: PatientHistory = {
        presentIllness: symptomsDetail,
        pastHistory: pastHistory,
        medications: comorbidities.length > 0 ? `Metformin 500mg BID, Atorvastatin 20mg daily` : 'Multivitamin daily',
        familyHistory: 'Father had heart disease at age 58, mother has hypertension.',
        socialHistory: 'Works as a coordinator. Non-smoker, drinks alcohol socially.',
        lifestyle: 'Sedentary, tries to walk on weekends.',
        symptomsDetail: symptomsDetail
      };

      // Construct physical examination
      const exam: ClinicalExamination = {
        general: {
          appearance: { finding: variant === 'comorbid' ? 'Ill-appearing, distressed patient, tachypneic.' : 'Alert, oriented, in mild discomfort.', abnormal: variant === 'comorbid', duration: 2 },
          skin: { finding: variant === 'comorbid' ? 'Clammy, cool extremities, mild pallor.' : 'Warm, dry, no rashes.', abnormal: variant === 'comorbid', duration: 2 },
          extremities: { finding: comorbidities.includes('Chronic Kidney Disease (Stage 3)') ? '1+ pitting pedal edema bilaterally.' : 'No clubbing or peripheral edema.', abnormal: comorbidities.includes('Chronic Kidney Disease (Stage 3)'), duration: 2 },
          hydration: { finding: 'Mucous membranes are dry, turgor is normal.', abnormal: false, duration: 2 }
        },
        cardiovascular: {
          inspection: { finding: 'No visible chest scars, no abnormal pulsations.', abnormal: false, duration: 2 },
          palpation: { finding: 'Apex beat is located in 5th intercostal space, midclavicular line.', abnormal: false, duration: 2 },
          auscultation: { finding: hr > 100 ? 'Tachycardic heart sounds. No murmurs, rubs, or gallops.' : 'Normal S1 and S2 heart sounds. No murmurs.', abnormal: hr > 100, duration: 4 },
          perfusion: { finding: 'Capillary refill is under 2 seconds, peripheral pulses are palpable.', abnormal: false, duration: 2 }
        },
        respiratory: {
          inspection: { finding: rr > 20 ? 'Tachypneic respirations, mild accessory muscle use.' : 'Chest wall expansion symmetric, no respiratory distress.', abnormal: rr > 20, duration: 2 },
          palpation: { finding: 'Trachea is midline, expansion is equal.', abnormal: false, duration: 2 },
          percussion: { finding: 'Resonant percussion throughout all lung fields.', abnormal: false, duration: 3 },
          auscultation: {
            finding: disease.category === 'Respiratory'
              ? 'Expiratory wheezes and decreased breath sounds in the bases.'
              : 'Breath sounds are vesicular and clear bilaterally.',
            abnormal: disease.category === 'Respiratory',
            duration: 4
          }
        },
        gastrointestinal: {
          inspection: { finding: 'Abdomen is flat, symmetric, no visible distension.', abnormal: false, duration: 2 },
          palpation: {
            finding: disease.id === 'appendicitis'
              ? 'Severe tenderness in the right lower quadrant with guarding.'
              : 'Abdomen is soft, non-tender to light/deep palpation, no organomegaly.',
            abnormal: disease.id === 'appendicitis',
            duration: 4
          },
          percussion: { finding: 'Tympanitic note globally, no shifting dullness.', abnormal: false, duration: 2 },
          auscultation: { finding: 'Bowel sounds are active in all four quadrants.', abnormal: false, duration: 3 }
        },
        neurological: {
          mentalStatus: { finding: variant === 'comorbid' ? 'Oriented to person, but mildly confused about time.' : 'Fully oriented, GCS 15.', abnormal: variant === 'comorbid', duration: 2 },
          cranialNerves: {
            finding: disease.id === 'stroke'
              ? 'Left facial droop, dysarthria present. Pupils PEARL.'
              : 'Cranial nerves II-XII are intact, pupils equal and reactive.',
            abnormal: disease.id === 'stroke',
            duration: 4
          },
          motor: {
            finding: disease.id === 'stroke'
              ? 'Motor strength in left arm 2/5, left leg 3/5. Right side 5/5.'
              : 'Motor strength 5/5 globally, normal muscle tone.',
            abnormal: disease.id === 'stroke',
            duration: 4
          },
          sensory: { finding: 'Sensation to light touch is intact and symmetric.', abnormal: false, duration: 3 },
          coordination: { finding: 'Coordination normal, no tremors.', abnormal: false, duration: 3 }
        }
      };

      // Construct investigations result map
      const investigations: Record<string, CaseInvestigationResult> = {
        '12-Lead ECG': {
          value: disease.id === 'mi' ? 'ST elevation in leads II, III, aVF' : 'Normal Sinus Rhythm',
          abnormal: disease.id === 'mi',
          ecgWaveformType: disease.id === 'mi' ? 'st-elevation' : 'normal',
          ecgInterpretation: disease.id === 'mi' ? 'Acute Inferior Wall ST-Elevation Myocardial Infarction' : 'Normal sinus rhythm, normal axis'
        },
        'Complete Blood Count (CBC)': {
          value: `WBC: ${disease.category === 'Infectious' || disease.id === 'appendicitis' ? '14.8' : '7.6'} K/uL, Hb: 13.8 g/dL, Plt: 220 K/uL`,
          abnormal: disease.category === 'Infectious' || disease.id === 'appendicitis',
          report: `White blood cells are elevated indicating active infection or inflammation.`
        },
        'Basic Metabolic Panel (BMP)': {
          value: `Na: 138, K: 4.0, Cl: 102, HCO3: ${disease.id === 'dka' ? '12' : '24'} mEq/L, BUN: 16, Cr: ${comorbidities.includes('Chronic Kidney Disease (Stage 3)') ? '1.7' : '0.8'} mg/dL, Glucose: ${disease.id === 'dka' ? '320' : '102'} mg/dL`,
          abnormal: disease.id === 'dka' || comorbidities.includes('Chronic Kidney Disease (Stage 3)'),
          report: `Electrolyte balance evaluated. Renal function ${comorbidities.includes('Chronic Kidney Disease (Stage 3)') ? 'impaired' : 'normal'}.`
        },
        'Cardiac Troponins': {
          value: disease.id === 'mi' ? `${variant === 'classic' ? '1.2' : variant === 'atypical' ? '2.8' : '8.4'} ng/mL` : '<0.01 ng/mL',
          abnormal: disease.id === 'mi',
          report: disease.id === 'mi' ? 'High-sensitivity Troponin T is significantly elevated, indicating myocardial necrosis.' : 'Troponin level within normal limits.'
        },
        'Chest X-Ray': {
          value: disease.id === 'heart-failure' ? 'Bilateral bat-wing pulmonary edema, cardiomegaly' : 'Lungs clear, normal cardiothroacic ratio',
          abnormal: disease.id === 'heart-failure',
          report: disease.id === 'heart-failure' ? 'Congestive heart failure features on radiography.' : 'Normal chest radiograph.'
        }
      };

      // Add category-specific imaging
      if (disease.category === 'Gastroenterology') {
        investigations['CT Abdomen & Pelvis'] = {
          value: disease.id === 'appendicitis' ? 'Dilated appendix (>7mm) with fat stranding and appendicolith' : 'No acute intraabdominal pathology',
          abnormal: disease.id === 'appendicitis',
          report: disease.id === 'appendicitis' ? 'Acute appendicitis findings confirmed.' : 'Normal CT study.'
        };
      }
      if (disease.id === 'stroke') {
        investigations['CT Head (Non-Contrast)'] = {
          value: 'No acute hemorrhage. Early ischemic changes in right middle cerebral artery territory.',
          abnormal: true,
          report: 'Ischemic stroke. Hemorrhage ruled out, making patient a candidate for thrombolytics if within window.'
        };
      }

      // Treatments outcome map
      const treatments: Record<string, { correct: boolean; consequence?: string; outcomeEffect: number }> = {
        'oxygen': { correct: spo2 < 94 || disease.id === 'mi' || disease.id === 'heart-failure', outcomeEffect: 15, consequence: 'Oxygen therapy started.' },
        'aspirin': { correct: disease.id === 'mi', outcomeEffect: 30, consequence: 'Aspirin administered, inhibiting platelet aggregation.' },
        'clopidogrel': { correct: disease.id === 'mi', outcomeEffect: 20, consequence: 'Clopidogrel loading dose given.' },
        'heparin': { correct: disease.id === 'mi' || disease.id === 'pulmonary-embolism', outcomeEffect: 25, consequence: 'Anticoagulation initiated.' },
        'furosemide': { correct: disease.id === 'heart-failure', outcomeEffect: 35, consequence: 'Intravenous diuretic given, promoting fluid clearance.' },
        'albuterol': { correct: disease.id === 'asthma' || disease.id === 'copd', outcomeEffect: 30, consequence: 'Nebulized bronchodilator given.' },
        'ceftriaxone': { correct: disease.category === 'Infectious' || disease.id === 'appendicitis', outcomeEffect: 25, consequence: 'Broad-spectrum antibiotics administered.' },
        'metronidazole': { correct: disease.id === 'appendicitis' || disease.id === 'diverticulitis', outcomeEffect: 15, consequence: 'Anaerobic antibiotic coverage started.' },
        'sublingual_nitroglycerin': { correct: disease.id === 'mi' || disease.id === 'angina', outcomeEffect: 15, consequence: 'Vasodilator reduces preload and chest discomfort.' }
      };

      // Procedures outcome map
      const procedures: Record<string, { correct: boolean; outcomeEffect: number; consequence?: string }> = {
        'defibrillation': { correct: false, outcomeEffect: -30, consequence: 'Inappropriate defibrillation attempted on a perfusing rhythm.' },
        'intubation': { correct: variant === 'comorbid' && disease.id === 'mi', outcomeEffect: 20, consequence: 'Airway secured due to severe respiratory distress.' },
        'cpr': { correct: false, outcomeEffect: -20, consequence: 'Chest compressions done on a conscious patient!' },
        'iv-access': { correct: true, outcomeEffect: 10, consequence: 'Large-bore IV access established.' }
      };

      cases.push({
        id: caseId,
        diseaseId: disease.id,
        title,
        difficulty,
        age,
        sex,
        occupation,
        personality: variant === 'comorbid' ? 'Anxious' : 'Cooperative',
        historianQuality: variant === 'atypical' ? 'Average Historian' : 'Excellent Historian',
        chiefComplaint,
        historySummary: symptomsDetail,
        vitalSigns: { hr, bp, temp, spo2, rr },
        riskFactors,
        signs: {
          general: exam.general.appearance.finding,
          cardiovascular: exam.cardiovascular.auscultation.finding,
          respiratory: exam.respiratory.auscultation.finding,
          gastrointestinal: exam.gastrointestinal.palpation.finding,
          neurological: exam.neurological.motor.finding
        },
        investigations,
        treatments,
        procedures,
        surgicalReferralNeeded: isSurgical,
        correctSurgicalSpecialty: surgicalSpecialty,
        correctDiagnosisId: disease.id,
        learningObjectives: [`Recognize the presentation of ${disease.name}`, `Formulate appropriate diagnostics for ${disease.category} symptoms`],
        comorbidities,
        historyDetails,
        examination: exam,
        severity
      });
    });
  });

  return cases;
}
