// Procedural Web Audio API sound engine for Ruleta Real
// Zero external files, instant low-latency playback, mobile-friendly unlock + haptics

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedCtx) {
    sharedCtx = new AudioCtx();
  }
  if (sharedCtx.state === 'suspended') {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

export function vibrate(pattern: number | number[]) {
  if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
    try {
      navigator.vibrate(pattern);
    } catch {
      // Ignore unsupported devices
    }
  }
}

export function unlockAudio() {
  getAudioContext();
}

function playTone(
  ctx: AudioContext,
  freq: number,
  startTime: number,
  duration: number,
  options: {
    type?: OscillatorType;
    peakGain?: number;
    endFreq?: number;
    attack?: number;
  } = {}
) {
  const { type = 'sine', peakGain = 0.1, endFreq, attack = 0.01 } = options;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);
  if (endFreq !== undefined) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
  }
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(peakGain, startTime + attack);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

function playFilteredNoise(
  ctx: AudioContext,
  startTime: number,
  duration: number,
  startFreq: number,
  endFreq: number,
  peakGain = 0.08
) {
  const bufferSize = Math.max(1, Math.floor(ctx.sampleRate * duration));
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = 'bandpass';
  filter.Q.setValueAtTime(2.0, startTime);
  filter.frequency.setValueAtTime(startFreq, startTime);
  filter.frequency.exponentialRampToValueAtTime(Math.max(60, endFreq), startTime + duration);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.linearRampToValueAtTime(peakGain, startTime + Math.min(0.025, duration * 0.25));
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(startTime);
  noise.stop(startTime + duration + 0.02);
}

// Crisp tactile UI tap
export function playUiTap() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  playTone(ctx, 680, now, 0.055, { type: 'triangle', peakGain: 0.065, endFreq: 340, attack: 0.004 });
}

// Soft whoosh + pop when opening a modal
export function playModalOpen() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  playFilteredNoise(ctx, now, 0.16, 450, 1900, 0.065);
  playTone(ctx, 440, now, 0.16, { type: 'sine', peakGain: 0.08, endFreq: 660, attack: 0.01 });
  playTone(ctx, 880, now + 0.07, 0.24, { type: 'triangle', peakGain: 0.075, attack: 0.01 });
  vibrate(18);
}

// Gentle downward whoosh when closing a modal
export function playModalClose() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  playFilteredNoise(ctx, now, 0.14, 1400, 380, 0.05);
  playTone(ctx, 520, now, 0.14, { type: 'sine', peakGain: 0.06, endFreq: 280, attack: 0.006 });
}

// Energetic wheel launch whoosh
export function playSpinStart() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  playFilteredNoise(ctx, now, 0.36, 300, 1900, 0.12);
  playTone(ctx, 210, now, 0.28, { type: 'triangle', peakGain: 0.085, endFreq: 580, attack: 0.015 });
  vibrate(25);
}

// Mechanical flapper click synchronized with every peg crossing
export function playPegTick(speedRatio = 0.5) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const clamped = Math.max(0.08, Math.min(1, speedRatio));
  const startFreq = 860 + clamped * 520;
  playTone(ctx, startFreq, now, 0.04, {
    type: 'triangle',
    peakGain: 0.1 + clamped * 0.08,
    endFreq: 190,
    attack: 0.003,
  });
  playFilteredNoise(ctx, now, 0.022, 2200, 900, 0.035 + clamped * 0.025);
  if (clamped < 0.35) {
    vibrate(8);
  }
}

// Warm marimba pop when adding a player
export function playAddPop() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  playTone(ctx, 440, now, 0.14, { type: 'sine', peakGain: 0.1, endFreq: 780, attack: 0.008 });
  playTone(ctx, 880, now + 0.055, 0.18, { type: 'triangle', peakGain: 0.065, attack: 0.008 });
  vibrate(14);
}

// Soft descending pluck when removing a player
export function playRemovePlayer() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  playTone(ctx, 420, now, 0.16, { type: 'sine', peakGain: 0.08, endFreq: 210, attack: 0.006 });
}

// Sparkling sweep when shuffling slice colors
export function playShuffleColors() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 987.77, 1174.66];
  notes.forEach((f, i) => {
    playTone(ctx, f, now + i * 0.042, 0.18, { type: 'sine', peakGain: 0.07, attack: 0.006 });
  });
  vibrate(15);
}

// Rich winner selection fanfare
export function playWinChime() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
  notes.forEach((freq, i) => {
    const start = now + i * 0.075;
    playTone(ctx, freq, start, 0.65, {
      type: i >= 3 ? 'triangle' : 'sine',
      peakGain: i === notes.length - 1 ? 0.11 : 0.09,
      attack: 0.012,
    });
  });
  vibrate([30, 40, 60]);
}

// Mystical shimmering emerald harp arpeggio when player chooses VERDAD
export function playChooseTruth() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  playFilteredNoise(ctx, now, 0.18, 900, 2600, 0.05);
  const notes = [587.33, 739.99, 880.0, 1174.66, 1479.98];
  notes.forEach((freq, i) => {
    playTone(ctx, freq, now + i * 0.055, 0.52, {
      type: i === notes.length - 1 ? 'triangle' : 'sine',
      peakGain: 0.09,
      attack: 0.012,
    });
  });
  vibrate(24);
}

// Dramatic bold double-hit stinger when player chooses RETO
export function playChooseDare() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  // First punchy hit
  playTone(ctx, 146.83, now, 0.18, { type: 'sawtooth', peakGain: 0.08, attack: 0.006 });
  playTone(ctx, 220.0, now, 0.18, { type: 'sawtooth', peakGain: 0.06, attack: 0.006 });
  playFilteredNoise(ctx, now, 0.12, 800, 260, 0.07);

  // Second stronger rising impact
  playTone(ctx, 174.61, now + 0.15, 0.45, { type: 'sawtooth', peakGain: 0.095, attack: 0.008 });
  playTone(ctx, 261.63, now + 0.15, 0.45, { type: 'sawtooth', peakGain: 0.07, attack: 0.008 });
  playTone(ctx, 349.23, now + 0.15, 0.5, { type: 'triangle', peakGain: 0.085, attack: 0.01 });
  playTone(ctx, 523.25, now + 0.18, 0.45, { type: 'triangle', peakGain: 0.06, attack: 0.01 });
  playFilteredNoise(ctx, now + 0.15, 0.2, 1100, 320, 0.065);
  vibrate([35, 30, 60]);
}

// Card flip sound when asking for another question
export function playNextQuestion() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  playFilteredNoise(ctx, now, 0.12, 1700, 640, 0.075);
  playTone(ctx, 500, now, 0.12, { type: 'sine', peakGain: 0.07, endFreq: 760, attack: 0.008 });
  vibrate(12);
}

// Watch tick during final countdown seconds
export function playTimerTick(urgent = false) {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  playTone(ctx, urgent ? 1220 : 880, now, 0.055, {
    type: urgent ? 'square' : 'triangle',
    peakGain: urgent ? 0.06 : 0.04,
    endFreq: urgent ? 680 : 520,
    attack: 0.003,
  });
  if (urgent) vibrate(12);
}

// Dramatic buzzer when time runs out
export function playTimeUp() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  playTone(ctx, 240, now, 0.24, { type: 'sawtooth', peakGain: 0.08, endFreq: 195, attack: 0.01 });
  playTone(ctx, 200, now + 0.22, 0.45, { type: 'sawtooth', peakGain: 0.085, endFreq: 130, attack: 0.01 });
  vibrate([80, 40, 120]);
}

// Triumphant victory fanfare + sparkle when clicking ¡CUMPLIDO!
export function playCompleted() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  playFilteredNoise(ctx, now, 0.2, 1200, 3200, 0.06);
  // Bright major fanfare: C5 - E5 - G5 -> C6 chord sparkle
  playTone(ctx, 523.25, now, 0.16, { type: 'triangle', peakGain: 0.12, attack: 0.008 });
  playTone(ctx, 659.25, now + 0.085, 0.16, { type: 'triangle', peakGain: 0.12, attack: 0.008 });
  playTone(ctx, 783.99, now + 0.17, 0.22, { type: 'triangle', peakGain: 0.125, attack: 0.008 });
  // Sustained sparkling chord
  playTone(ctx, 1046.5, now + 0.26, 0.78, { type: 'sine', peakGain: 0.13, attack: 0.012 });
  playTone(ctx, 1318.51, now + 0.29, 0.74, { type: 'triangle', peakGain: 0.085, attack: 0.016 });
  playTone(ctx, 1567.98, now + 0.33, 0.7, { type: 'sine', peakGain: 0.065, attack: 0.02 });
  playTone(ctx, 2093.0, now + 0.38, 0.55, { type: 'sine', peakGain: 0.04, attack: 0.02 });
  vibrate([25, 30, 55, 25, 80]);
}

// Playful descending muted trombone ("wah-wah-wah-waaaah") when clicking NO CUMPLIÓ
export function playFailed() {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;
  const steps = [
    { freq: 311.13, end: 293.66, start: 0, dur: 0.21 },
    { freq: 293.66, end: 277.18, start: 0.21, dur: 0.21 },
    { freq: 277.18, end: 261.63, start: 0.42, dur: 0.21 },
    { freq: 261.63, end: 205.0, start: 0.63, dur: 0.58 },
  ];

  steps.forEach((s) => {
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(s.freq, now + s.start);
    osc.frequency.linearRampToValueAtTime(s.end, now + s.start + s.dur);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(720, now + s.start);
    filter.frequency.linearRampToValueAtTime(320, now + s.start + s.dur);

    gain.gain.setValueAtTime(0.0001, now + s.start);
    gain.gain.linearRampToValueAtTime(0.1, now + s.start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + s.start + s.dur);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + s.start);
    osc.stop(now + s.start + s.dur + 0.03);
  });
  vibrate([60, 50, 95]);
}
