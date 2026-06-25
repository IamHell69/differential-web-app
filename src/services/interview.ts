import { ClinicalCase, Patient, PatientHistory, PatientPersonality, HistorianQuality } from '../types/clinical';

export const INTENTS = {
  CHIEF_COMPLAINT: 'chief_complaint',
  TIMELINE: 'timeline',
  SYMPTOMS: 'symptoms',
  PAST_HISTORY: 'past_history',
  MEDICATIONS: 'medications',
  FAMILY_HISTORY: 'family_history',
  SOCIAL_HISTORY: 'social_history',
  LIFESTYLE: 'lifestyle',
  MEDICAL_CHECK: 'medical_check',
  UNKNOWN: 'unknown'
};

// Local Rule-Based Intent Classifier
export function classifyIntent(question: string): string {
  const q = question.toLowerCase().trim();

  // Guard for medical tests/diagnoses
  if (
    q.includes('diagnos') || 
    q.includes('what do i have') || 
    q.includes('what is wrong') || 
    q.includes('sick with') ||
    q.includes('test') || 
    q.includes('scan') || 
    q.includes('lab') || 
    q.includes('blood') || 
    q.includes('ecg') || 
    q.includes('ekg') || 
    q.includes('xray') || 
    q.includes('ct ') || 
    q.includes('ultrasound') ||
    q.includes('treatment') || 
    q.includes('medicine') || 
    q.includes('cure') || 
    q.includes('pill to fix') || 
    q.includes('surgery') || 
    q.includes('operation')
  ) {
    return INTENTS.MEDICAL_CHECK;
  }

  // Chief complaint
  if (
    q.includes('complaint') || 
    q.includes('brings you') || 
    q.includes('bring you') || 
    q.includes('wrong with you') || 
    q.includes('feel today') || 
    q.includes('problem') || 
    q.includes('what happened') ||
    (q.includes('why') && q.includes('hospital')) ||
    (q.includes('why') && q.includes('clinic')) ||
    q === 'hello' || q === 'hi'
  ) {
    return INTENTS.CHIEF_COMPLAINT;
  }

  // Timeline
  if (
    q.includes('when') || 
    q.includes('start') || 
    q.includes('long') || 
    q.includes('duration') || 
    q.includes('hours') || 
    q.includes('days') || 
    q.includes('onset') || 
    q.includes('since') || 
    q.includes('began') || 
    q.includes('begun') ||
    q.includes('timeline')
  ) {
    return INTENTS.TIMELINE;
  }

  // Medications & Allergies
  if (
    q.includes('meds') || 
    q.includes('medication') || 
    q.includes('drug') || 
    q.includes('pill') || 
    q.includes('prescri') || 
    q.includes('taking') || 
    q.includes('allergy') || 
    q.includes('allergies') || 
    q.includes('insulin') || 
    q.includes('aspirin')
  ) {
    return INTENTS.MEDICATIONS;
  }

  // Family History
  if (
    q.includes('family') || 
    q.includes('parent') || 
    q.includes('mother') || 
    q.includes('father') || 
    q.includes('brother') || 
    q.includes('sister') || 
    q.includes('mom') || 
    q.includes('dad') || 
    q.includes('genetics') || 
    q.includes('history in') || 
    q.includes('run in')
  ) {
    return INTENTS.FAMILY_HISTORY;
  }

  // Social History (Job, smoking, drinking)
  if (
    q.includes('job') || 
    q.includes('work') || 
    q.includes('occupation') || 
    q.includes('live') || 
    q.includes('house') || 
    q.includes('smoke') || 
    q.includes('drink') || 
    q.includes('alcohol') || 
    q.includes('beer') || 
    q.includes('wine') || 
    q.includes('marijuana') ||
    q.includes('stress')
  ) {
    return INTENTS.SOCIAL_HISTORY;
  }

  // Lifestyle (diet, exercise)
  if (
    q.includes('diet') || 
    q.includes('eat') || 
    q.includes('exercise') || 
    q.includes('sport') || 
    q.includes('gym') || 
    q.includes('lifestyle') || 
    q.includes('active') || 
    q.includes('habits')
  ) {
    return INTENTS.LIFESTYLE;
  }

  // Past Medical History
  if (
    q.includes('past') || 
    q.includes('history') || 
    q.includes('before') || 
    q.includes('previously') || 
    q.includes('diagnosed') || 
    q.includes('illness') || 
    q.includes('condition') || 
    q.includes('hospitalised') || 
    q.includes('hospitalized') ||
    q.includes('had this')
  ) {
    return INTENTS.PAST_HISTORY;
  }

  // Symptoms specifics (location, radiation, description of pain)
  if (
    q.includes('symptom') || 
    q.includes('pain') || 
    q.includes('hurt') || 
    q.includes('ache') || 
    q.includes('feel like') || 
    q.includes('radiat') || 
    q.includes('spread') || 
    q.includes('go anywhere') || 
    q.includes('cough') || 
    q.includes('breath') || 
    q.includes('wheez') || 
    q.includes('fever') || 
    q.includes('vomit') || 
    q.includes('nausea') || 
    q.includes('sweat') ||
    q.includes('weak') ||
    q.includes('numb')
  ) {
    return INTENTS.SYMPTOMS;
  }

  return INTENTS.UNKNOWN;
}

// Convert clinical facts based on Poor Historian status
function applyHistorianFilter(fact: string, quality: HistorianQuality): string {
  if (quality === 'Excellent Historian') return fact;
  if (quality === 'Average Historian') return fact; // Keep standard details

  // Poor Historian: replace specific details with vague expressions
  let vague = fact;
  vague = vague.replace(/Type [12] Diabetes Mellitus/gi, 'some sugar issues');
  vague = vague.replace(/Type [12] Diabetes/gi, 'some sugar issues');
  vague = vague.replace(/diabetes/gi, 'sugar issues');
  vague = vague.replace(/Essential Hypertension|Hypertension/gi, 'blood pressure troubles');
  vague = vague.replace(/Atrial Fibrillation/gi, 'my heart beating a bit weirdly');
  vague = vague.replace(/Apixaban/gi, 'some blood thinner medicine, I forget the name');
  vague = vague.replace(/Lisinopril/gi, 'some blood pressure pill');
  vague = vague.replace(/Metformin/gi, 'some pills for my sugar');
  vague = vague.replace(/Humalog|Lantus|insulin/gi, 'my injections');
  vague = vague.replace(/crushing pressure/gi, 'a tight feeling in my chest');
  vague = vague.replace(/retrosternal pressure/gi, 'chest pain');
  vague = vague.replace(/12-lead ECG/gi, 'an ECG');
  vague = vague.replace(/Cardiac Troponin I/gi, 'heart blood work');
  vague = vague.replace(/14-hour flight|14h flight/gi, 'a long plane ride');
  vague = vague.replace(/Tokyo/gi, 'far away');
  vague = vague.replace(/Yasmin/gi, 'my daily contraceptive pills');
  vague = vague.replace(/Streptococcus pneumoniae/gi, 'some lung germ');
  vague = vague.replace(/(\d+)\s*units|(\d+)\s*mg|(\d+)\s*mcg/gi, 'some amount');

  // If vague is unchanged and too long, make it shorter
  if (vague === fact && fact.length > 100) {
    return "I don't remember all the specifics, but I've had some general issues with that lately. It's just hard to keep track of it all.";
  }

  return vague;
}

// Apply phrasing corresponding to the patient's personality
function applyPersonalityModifier(fact: string, personality: PatientPersonality): string {
  const trimmed = fact.trim();
  
  switch (personality) {
    case 'Cooperative':
      return trimmed;

    case 'Anxious':
      const anxiousPrefixes = [
        "Oh Doctor, I am just so scared... ",
        "I'm really worried this is something terrible. ",
        "I don't know what's happening to me, but... "
      ];
      const anxiousSuffixes = [
        " Do you think it's my heart?",
        " Is this dangerous?",
        " I hope it's nothing too serious..."
      ];
      const pIdx = Math.floor(Math.random() * anxiousPrefixes.length);
      const sIdx = Math.floor(Math.random() * anxiousSuffixes.length);
      return `${anxiousPrefixes[pIdx]}${trimmed}${anxiousSuffixes[sIdx]}`;

    case 'Angry':
      const angryPrefixes = [
        "Look, I've got a lot of things to deal with. ",
        "Why do you keep asking me so many questions? ",
        "Fine, if you really must know... "
      ];
      const angrySuffixes = [
        " Can we speed this up?",
        " Now please do something about it.",
        " I don't see why this matters."
      ];
      const apIdx = Math.floor(Math.random() * angryPrefixes.length);
      const asIdx = Math.floor(Math.random() * angrySuffixes.length);
      return `${angryPrefixes[apIdx]}${trimmed}${angrySuffixes[asIdx]}`;

    case 'Reserved':
      // Make it shorter, remove friendly fillers
      return trimmed
        .replace(/to be honest/gi, '')
        .replace(/I guess/gi, '')
        .replace(/actually/gi, '')
        .replace(/well,/gi, '')
        .trim();

    case 'Confused':
      return `Um, let's see... my head feels a bit cloudy today. I think... ${trimmed} Wait, did I say that right? Yes, I believe that's what happened.`;

    default:
      return trimmed;
  }
}

// Handle repeated questions to show memory capability
function applyMemoryRepetition(response: string, count: number): string {
  if (count === 1) {
    return `As I mentioned before, ${response.charAt(0).toLowerCase()}${response.slice(1)}`;
  }
  if (count >= 2) {
    return `Doctor, I already told you: ${response}`;
  }
  return response;
}

// The core local query matcher
export function getLocalResponse(
  intent: string,
  clinicalCase: ClinicalCase,
  personality: PatientPersonality,
  historianQuality: HistorianQuality,
  repeatCount: number
): string {
  if (intent === INTENTS.MEDICAL_CHECK) {
    return "I don't know the medical details, Doctor. You're the expert here! I just know what symptoms I have. Have you checked my vitals or runs any tests?";
  }

  let rawFact = '';
  const history = clinicalCase.historyDetails;

  switch (intent) {
    case INTENTS.CHIEF_COMPLAINT:
      rawFact = clinicalCase.chiefComplaint;
      break;
    case INTENTS.TIMELINE:
      rawFact = history.presentIllness; // Timelines are inside HPI
      break;
    case INTENTS.SYMPTOMS:
      rawFact = history.symptomsDetail;
      break;
    case INTENTS.PAST_HISTORY:
      rawFact = history.pastHistory;
      break;
    case INTENTS.MEDICATIONS:
      rawFact = history.medications;
      break;
    case INTENTS.FAMILY_HISTORY:
      rawFact = history.familyHistory;
      break;
    case INTENTS.SOCIAL_HISTORY:
      rawFact = history.socialHistory;
      break;
    case INTENTS.LIFESTYLE:
      rawFact = history.lifestyle;
      break;
    case INTENTS.UNKNOWN:
    default:
      const unknownResponses = [
        "I'm not sure how to answer that, Doctor.",
        "I don't think that's related to how I'm feeling right now.",
        "I don't know anything about that.",
        "Could you ask that another way? I'm not following."
      ];
      return unknownResponses[Math.floor(Math.random() * unknownResponses.length)];
  }

  // Filter fact through historian quality
  let processedResponse = applyHistorianFilter(rawFact, historianQuality);
  
  // Wrap response in personality modifiers
  processedResponse = applyPersonalityModifier(processedResponse, personality);
  
  // Wrap response in repetition memory modifier
  processedResponse = applyMemoryRepetition(processedResponse, repeatCount);

  return processedResponse;
}

// Gemini API Integration with Offline Fallback
export async function getClinicalResponse(
  question: string,
  clinicalCase: ClinicalCase,
  patientName: string,
  repeatCount: number
): Promise<{ text: string; intent: string }> {
  const intent = classifyIntent(question);
  
  // Check if Gemini API key exists
  const geminiKey = typeof window !== 'undefined' ? localStorage.getItem('differential_gemini_api_key') : null;
  
  if (!geminiKey) {
    // Fallback to local rule-based response
    const localText = getLocalResponse(intent, clinicalCase, clinicalCase.personality, clinicalCase.historianQuality, repeatCount);
    return { text: localText, intent };
  }

  try {
    const history = clinicalCase.historyDetails;
    const prompt = `You are roleplaying as the patient ${patientName}, who is a ${clinicalCase.age}-year-old ${clinicalCase.sex} working as a ${clinicalCase.occupation}.
Your personality is "${clinicalCase.personality}" and your reliability as a historian is "${clinicalCase.historianQuality}".

You ONLY know the following clinical facts about yourself. Do NOT make up any other medical diagnoses, investigations, lab results, or exam findings:
- Chief Complaint: "${clinicalCase.chiefComplaint}"
- Present Illness: "${history.presentIllness}"
- Past Medical History: "${history.pastHistory}"
- Medications & Allergies: "${history.medications}"
- Family History: "${history.familyHistory}"
- Social History: "${history.socialHistory}"
- Lifestyle: "${history.lifestyle}"
- Specific Symptoms: "${history.symptomsDetail}"

The doctor asks you: "${question}"

Rules for response:
1. Answer strictly in character. Do not reveal that you are an AI.
2. Adopt your personality traits (${clinicalCase.personality}) and historian quality (${clinicalCase.historianQuality}).
3. Never reveal your diagnosis (${clinicalCase.correctDiagnosisId}), exam findings, or lab results. If asked about these, state that you don't know and that the doctor should run a test.
4. Keep the response natural, human, conversational, and limited to 2-3 sentences.
5. If the doctor has asked this question before (repetition count = ${repeatCount}), sound slightly repetitive or point out that you mentioned this already.

Respond now:`;

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiKey}`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        contents: [{
          parts: [{
            text: prompt
          }]
        }],
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 150
        }
      })
    });

    if (!response.ok) {
      throw new Error(`Gemini API returned status ${response.status}`);
    }

    const data = await response.json();
    const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!generatedText) {
      throw new Error("Empty response from Gemini model");
    }

    return { text: generatedText.trim(), intent };
  } catch (err) {
    console.warn("[GEMINI] Call failed, falling back to local intent parser:", err);
    const localText = getLocalResponse(intent, clinicalCase, clinicalCase.personality, clinicalCase.historianQuality, repeatCount);
    return { text: localText, intent };
  }
}

// Generate smart suggested questions based on case profile
export function getSuggestedQuestions(clinicalCase: ClinicalCase, exploredIntents: string[]): string[] {
  const suggestions: string[] = [];
  
  if (!exploredIntents.includes(INTENTS.CHIEF_COMPLAINT)) {
    suggestions.push("What brings you to the hospital today?");
  }
  
  if (!exploredIntents.includes(INTENTS.TIMELINE)) {
    suggestions.push("When did this start?");
  }
  
  if (!exploredIntents.includes(INTENTS.SYMPTOMS)) {
    if (clinicalCase.diseaseId === 'mi' || clinicalCase.diseaseId === 'pulmonary-embolism') {
      suggestions.push("Does the chest pain spread anywhere?");
    } else if (clinicalCase.diseaseId === 'appendicitis') {
      suggestions.push("Where is the pain located now?");
    } else {
      suggestions.push("Can you describe the pain/discomfort?");
    }
  }

  if (!exploredIntents.includes(INTENTS.MEDICATIONS)) {
    suggestions.push("Are you taking any daily medications?");
  }

  if (!exploredIntents.includes(INTENTS.PAST_HISTORY)) {
    suggestions.push("Have you ever had anything like this before?");
  }

  if (suggestions.length < 3 && !exploredIntents.includes(INTENTS.SOCIAL_HISTORY)) {
    suggestions.push("What do you do for work?");
  }

  if (suggestions.length < 3 && !exploredIntents.includes(INTENTS.FAMILY_HISTORY)) {
    suggestions.push("Does any heart or medical issue run in your family?");
  }

  return suggestions.slice(0, 3);
}
