const MUTE_STORAGE_KEY = 'cimiw_meow_muted_v1';

export function isMeowMuted(): boolean {
  try {
    return localStorage.getItem(MUTE_STORAGE_KEY) === 'true';
  } catch {
    return false;
  }
}

export function setMeowMuted(muted: boolean): void {
  try {
    localStorage.setItem(MUTE_STORAGE_KEY, String(muted));
  } catch {
    // ignore
  }
}

let audioCtx: AudioContext | null = null;

/**
 * Synthesizes a soft, gentle kitten meow using Web Audio API.
 * No external MP3 assets needed; respects mute toggle gracefully.
 */
export function playSoftMeow(): void {
  if (isMeowMuted()) return;
  if (typeof window === 'undefined') return;
  const AudioContextClass =
    window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioContextClass) return;

  try {
    if (!audioCtx) {
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      void audioCtx.resume();
    }

    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const osc2 = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    const filter = audioCtx.createBiquadFilter();

    osc.type = 'triangle';
    osc2.type = 'sine';

    // Gentle upward-then-downward cat meow pitch contour
    const base = 620 + Math.random() * 80;
    osc.frequency.setValueAtTime(base * 0.85, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.32, now + 0.11);
    osc.frequency.exponentialRampToValueAtTime(base * 0.92, now + 0.34);

    osc2.frequency.setValueAtTime(base * 1.7, now);
    osc2.frequency.exponentialRampToValueAtTime(base * 2.55, now + 0.11);
    osc2.frequency.exponentialRampToValueAtTime(base * 1.85, now + 0.34);

    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1150, now);
    filter.frequency.linearRampToValueAtTime(1750, now + 0.12);
    filter.frequency.linearRampToValueAtTime(980, now + 0.34);
    filter.Q.setValueAtTime(2.6, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.075, now + 0.045);
    gain.gain.exponentialRampToValueAtTime(0.045, now + 0.18);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

    osc.connect(filter);
    osc2.connect(filter);
    filter.connect(gain);
    gain.connect(audioCtx.destination);

    osc.start(now);
    osc2.start(now);
    osc.stop(now + 0.4);
    osc2.stop(now + 0.4);
  } catch {
    // Audio playback blocked or unsupported — fail silently
  }
}
