/**
 * Phase 8 — Clinical Time Engine
 * Pure utility functions for time display and action duration lookup.
 * Stateless and reusable across multi-patient / Night-Shift / Endless-Shift modes.
 */

// ─── Time Formatting ─────────────────────────────────────────────────────────

/**
 * Format simulation seconds as a hospital wall-clock string.
 * @param simSeconds - total simulation seconds elapsed
 * @param startHour - the ward round start hour (default: 8 AM)
 */
export function formatClinicalTime(simSeconds: number, startHour = 8): string {
  const totalMinutes = Math.floor(simSeconds / 60);
  const totalHours = Math.floor(totalMinutes / 60);
  const hr = (startHour + totalHours) % 24;
  const min = totalMinutes % 60;
  const ampm = hr >= 12 ? 'PM' : 'AM';
  const displayHr = hr % 12 === 0 ? 12 : hr % 12;
  const displayMin = min < 10 ? `0${min}` : `${min}`;
  return `${displayHr}:${displayMin} ${ampm}`;
}

/**
 * Format simulation seconds as a relative elapsed string.
 * e.g. 90 → "1m 30s", 3660 → "1h 1m"
 */
export function formatElapsedTime(simSeconds: number): string {
  const h = Math.floor(simSeconds / 3600);
  const m = Math.floor((simSeconds % 3600) / 60);
  const s = simSeconds % 60;
  if (h > 0) return `${h}h ${m}m`;
  if (m > 0) return `${m}m ${s}s`;
  return `${s}s`;
}

/**
 * Format seconds as a short "mm:ss" style string for countdowns.
 */
export function formatCountdown(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

// ─── Action Duration Registry ─────────────────────────────────────────────────

/**
 * Canonical simulation time costs for every action type.
 * Values are in SECONDS. Matches the Phase 8 spec exactly.
 * Use ACTION_DURATION_REGISTRY for new lookups; investigation durations
 * are pulled from InvestigationDefinition.turnaroundTime.
 */
export const ACTION_DURATION_SECONDS: Record<string, number> = {
  // History
  'history-question':            30,
  'category-explore':            30,

  // Examinations (mapped from ExamSubSection.duration minutes)
  'general-appearance':         120,
  'general-skin':               120,
  'general-extremities':        120,
  'general-hydration':          120,
  'cardiovascular-inspection':  180,
  'cardiovascular-palpation':   180,
  'cardiovascular-auscultation':300,
  'cardiovascular-perfusion':   300,
  'respiratory-inspection':     180,
  'respiratory-palpation':      300,
  'respiratory-percussion':     300,
  'respiratory-auscultation':   300,
  'gastrointestinal-inspection':180,
  'gastrointestinal-palpation': 300,
  'gastrointestinal-percussion':300,
  'gastrointestinal-auscultation':300,
  'neurological-mentalStatus':  360,
  'neurological-cranialNerves': 600,
  'neurological-motor':         600,
  'neurological-sensory':       600,
  'neurological-coordination':  600,

  // Management
  'medication-prescribe':       120,
  'procedure-perform':          120,
  'referral-submit':            600,
  'monitoring-toggle':           60,
};

/**
 * Lookup the simulated time cost (seconds) for an examination section.
 * Falls back to the ExamSubSection.duration field if available,
 * otherwise 300s (5 minutes).
 */
export function getExamDurationSeconds(
  category: string,
  section: string,
  sectionDurationMinutes?: number
): number {
  const key = `${category}-${section}`;
  if (ACTION_DURATION_SECONDS[key]) return ACTION_DURATION_SECONDS[key];
  if (sectionDurationMinutes) return sectionDurationMinutes * 60;
  return 300;
}
