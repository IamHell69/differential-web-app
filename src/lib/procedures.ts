import { ClinicalProcedure } from '../types/clinical';

export const PROCEDURES: ClinicalProcedure[] = [
  {
    id: 'iv-access',
    name: 'IV Cannulation',
    category: 'emergency',
    description: 'Establish peripheral intravenous access to administer medications, blood products, or fluid resuscitation.'
  },
  {
    id: 'fluid-resuscitation',
    name: 'Fluid Resuscitation (Bolus)',
    category: 'emergency',
    description: 'Administer an intravenous fluid bolus of crystalloids to correct systemic hypoperfusion or hypotension.'
  },
  {
    id: 'defibrillation',
    name: 'Defibrillation (Shock)',
    category: 'cardiac',
    description: 'Deliver an unsynchronized electrical shock to terminate pulseless ventricular tachycardia or ventricular fibrillation.'
  },
  {
    id: 'ecg-monitoring',
    name: 'Continuous ECG Monitoring',
    category: 'cardiac',
    description: 'Apply constant multi-lead telemetry to monitor cardiac electrical rhythm for ischemia or arrhythmias.'
  },
  {
    id: 'oxygen-therapy',
    name: 'Oxygen Therapy (Nasal/Mask)',
    category: 'respiratory',
    description: 'Administer supplemental oxygen to maintain target oxygen saturations (usually >94%, or 88-92% in COPD).'
  },
  {
    id: 'intubation',
    name: 'Endotracheal Intubation',
    category: 'respiratory',
    description: 'Insert an endotracheal tube to secure the airway, protect against aspiration, and provide mechanical ventilation.'
  },
  {
    id: 'nebulization',
    name: 'Bronchodilator Nebulization',
    category: 'respiratory',
    description: 'Deliver aerosolized bronchodilators (e.g. albuterol/ipratropium) directly to lung airways to resolve bronchospasm.'
  },
  {
    id: 'chest-tube',
    name: 'Chest Tube Insertion',
    category: 'respiratory',
    description: 'Place a large-bore tube in the pleural space to evacuate air, blood, or fluid (e.g. resolving a pneumothorax).'
  },
  {
    id: 'gcs-monitoring',
    name: 'Frequent Neurological GCS Monitoring',
    category: 'neurological',
    description: 'Conduct serial Glasgow Coma Scale evaluations to monitor for intracranial pressure increases or mental deterioration.'
  }
];
