'use client';

import { useGlobalState } from '@/context/GlobalStateContext';

// Play a synthetic tone using browser's AudioContext (avoids loading external mp3 assets)
const playTone = (frequency: number, type: OscillatorType, duration: number, volume = 0.1) => {
  if (typeof window === 'undefined') return;

  try {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (!AudioContextClass) return;

    const ctx = new AudioContextClass();
    
    // Check volume settings stored in localStorage
    const savedSound = localStorage.getItem('differential_sound_effects');
    if (savedSound === 'false') return;

    const osc = ctx.createOscillator();
    const gainNode = ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(frequency, ctx.currentTime);

    // Fade out to prevent popping sounds
    gainNode.gain.setValueAtTime(volume, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + duration);

    osc.connect(gainNode);
    gainNode.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + duration);
  } catch (e) {
    // Fail silently if AudioContext is blocked by browser autoplay policies
    console.warn('[SOUND] Audio playback context blocked:', e);
  }
};

export const useSound = () => {
  const { muted, toggleMute } = useGlobalState();

  const playBeep = () => {
    console.log('[SOUND] Play monitor beep');
    playTone(1000, 'sine', 0.12, 0.08); // Standard high pitch monitor beep
  };

  const playAlert = () => {
    console.log('[SOUND] Play alert warning buzzer');
    // Dual frequency warning tone
    playTone(550, 'triangle', 0.2, 0.15);
    setTimeout(() => playTone(440, 'triangle', 0.2, 0.15), 150);
  };

  const playCodeBlue = () => {
    console.log('[SOUND] Play emergency Code Blue warning alarm');
    // Alarm siren swing
    playTone(880, 'sine', 0.4, 0.15);
    setTimeout(() => playTone(660, 'sine', 0.4, 0.15), 250);
  };

  const playAchievement = () => {
    console.log('[SOUND] Play clinical achievement chime');
    // Arpeggio chime
    playTone(523.25, 'sine', 0.15, 0.1); // C5
    setTimeout(() => playTone(659.25, 'sine', 0.15, 0.1), 100); // E5
    setTimeout(() => playTone(783.99, 'sine', 0.15, 0.1), 200); // G5
    setTimeout(() => playTone(1046.50, 'sine', 0.3, 0.1), 300); // C6
  };

  const playLabNotification = () => {
    console.log('[SOUND] Play lab results complete chime');
    playTone(880, 'sine', 0.15, 0.08);
    setTimeout(() => playTone(1200, 'sine', 0.2, 0.08), 100);
  };

  return {
    muted,
    toggleMute,
    playBeep,
    playAlert,
    playCodeBlue,
    playAchievement,
    playLabNotification,
  };
};
