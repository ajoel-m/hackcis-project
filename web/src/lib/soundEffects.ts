"use client";

// Synthesized tactile UI & minigame sound effects using the native Web Audio API.
// No external audio assets required; initializes lazily on the first user gesture.

let audioCtx: AudioContext | null = null;
let soundEnabled = true;
let lastSlideAt = 0;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined" || !soundEnabled) return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctx) return null;

  if (!audioCtx) {
    audioCtx = new Ctx();
  }
  if (audioCtx.state === "suspended") {
    void audioCtx.resume();
  }
  return audioCtx;
}

export function isSoundEnabled(): boolean {
  return soundEnabled;
}

export function setSoundEnabled(enabled: boolean): void {
  soundEnabled = enabled;
  if (!enabled) {
    stopAmbientSoundscape();
  }
}

export type AmbientStage =
  | "step-0-dusk"
  | "step-0-lit"
  | "step-1"
  | "step-2"
  | "step-3"
  | "loading"
  | "results-student"
  | "results-family";

const STAGE_MOTIFS: Record<
  AmbientStage,
  { notes: number[]; intervalMs: number; decaySec: number; cutoff: number; gain: number; wave: OscillatorType }
> = {
  // Uncertain / slightly tense dusk ("a ciegas"): sparse, low, darker notes
  "step-0-dusk": {
    notes: [146.83, 155.56, 207.65, 146.83],
    intervalMs: 2100,
    decaySec: 1.4,
    cutoff: 360,
    gain: 0.032,
    wave: "triangle",
  },
  // Warm relief once 3 fireflies light up: gentle Cmaj7 plucked notes
  "step-0-lit": {
    notes: [261.63, 329.63, 392.0, 493.88],
    intervalMs: 1400,
    decaySec: 1.2,
    cutoff: 900,
    gain: 0.03,
    wave: "sine",
  },
  // Friendly curiosity (Dilemmas)
  "step-1": {
    notes: [293.66, 369.99, 440.0, 587.33],
    intervalMs: 1250,
    decaySec: 1.1,
    cutoff: 1100,
    gain: 0.03,
    wave: "sine",
  },
  // Growing confidence (Subjects)
  "step-2": {
    notes: [349.23, 440.0, 523.25, 659.25],
    intervalMs: 1100,
    decaySec: 1.05,
    cutoff: 1250,
    gain: 0.032,
    wave: "sine",
  },
  // Hopeful anticipation (City & Budget)
  "step-3": {
    notes: [392.0, 493.88, 587.33, 783.99],
    intervalMs: 980,
    decaySec: 1.0,
    cutoff: 1400,
    gain: 0.032,
    wave: "sine",
  },
  // Rocket takeoff shimmer
  loading: {
    notes: [523.25, 587.33, 783.99, 1046.5],
    intervalMs: 420,
    decaySec: 0.6,
    cutoff: 1800,
    gain: 0.035,
    wave: "sine",
  },
  // Joy & achievement (Student results): bright, happy major-pentatonic melody
  "results-student": {
    notes: [523.25, 659.25, 783.99, 987.77, 1046.5, 783.99],
    intervalMs: 780,
    decaySec: 1.15,
    cutoff: 2000,
    gain: 0.034,
    wave: "sine",
  },
  // Warm proud achievement (Family results): serene uplifting melody
  "results-family": {
    notes: [392.0, 523.25, 659.25, 783.99, 659.25, 523.25],
    intervalMs: 880,
    decaySec: 1.2,
    cutoff: 1700,
    gain: 0.032,
    wave: "sine",
  },
};

let ambientTimer: number | null = null;
let currentAmbientStage: AmbientStage = "step-0-dusk";
let motifStep = 0;

function playAmbientPluck(): void {
  const ctx = getAudioContext();
  if (!ctx || !soundEnabled) return;

  const cfg = STAGE_MOTIFS[currentAmbientStage];
  const freq = cfg.notes[motifStep % cfg.notes.length];
  motifStep += 1;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const filter = ctx.createBiquadFilter();
  const gain = ctx.createGain();

  osc.type = cfg.wave;
  osc.frequency.setValueAtTime(freq, now);

  filter.type = "lowpass";
  filter.frequency.setValueAtTime(cfg.cutoff, now);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(cfg.gain, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + cfg.decaySec);

  osc.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + cfg.decaySec + 0.05);
}

export function stopAmbientSoundscape(): void {
  if (ambientTimer !== null && typeof window !== "undefined") {
    window.clearInterval(ambientTimer);
    ambientTimer = null;
  }
}

/** Syncs the gentle melodic background motif to the current app stage (no continuous drone). */
export function syncAmbientStage(stage: AmbientStage, enabled: boolean): void {
  const stageChanged = currentAmbientStage !== stage;
  currentAmbientStage = stage;

  if (!enabled || typeof window === "undefined") {
    stopAmbientSoundscape();
    return;
  }

  if (stageChanged || ambientTimer === null) {
    stopAmbientSoundscape();
    motifStep = 0;
    const cfg = STAGE_MOTIFS[stage];
    // Play first note if AudioContext is already unlocked by user gesture
    if (audioCtx && audioCtx.state === "running") {
      playAmbientPluck();
    }
    ambientTimer = window.setInterval(() => {
      if (audioCtx && audioCtx.state === "running" && soundEnabled) {
        playAmbientPluck();
      }
    }, cfg.intervalMs);
  }
}

function playTone(
  freqStart: number,
  freqEnd: number,
  durationSec: number,
  type: OscillatorType = "sine",
  gainPeak = 0.09,
  delaySec = 0
): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime + delaySec;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freqStart, now);
  if (freqEnd !== freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + durationSec);
  }

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(gainPeak, now + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSec);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + durationSec + 0.02);
}

/** Soft tactile tap for placing blocks, selecting clues, or clicking buttons. */
export function playClick(): void {
  playTone(540, 320, 0.055, "triangle", 0.08);
}

/** Mechanical ratchet tick for rotating circuit pipes. */
export function playRotate(): void {
  playTone(680, 440, 0.045, "square", 0.045);
}

/** Rising or falling two-note chime for switches (firewall, budget, ledger). */
export function playToggle(active: boolean): void {
  if (active) {
    playTone(440, 587.33, 0.09, "sine", 0.075);
  } else {
    playTone(392, 293.66, 0.09, "triangle", 0.07);
  }
}

/** Subtle pitch-mapped feedback for mixer sliders (throttled). */
export function playSlide(ratio: number): void {
  const now = typeof performance !== "undefined" ? performance.now() : Date.now();
  if (now - lastSlideAt < 55) return;
  lastSlideAt = now;
  const clamped = Math.max(0, Math.min(1, ratio));
  const freq = 260 + clamped * 340;
  playTone(freq, freq * 1.03, 0.04, "sine", 0.035);
}

/** Bright discovery sparkle when finding a clue or completing an intermediate step. */
export function playDiscover(): void {
  playTone(523.25, 523.25, 0.08, "sine", 0.07, 0);
  playTone(659.25, 659.25, 0.1, "sine", 0.07, 0.06);
  playTone(783.99, 783.99, 0.14, "sine", 0.075, 0.12);
}

/** Celebratory major arpeggio when completing a minigame challenge. */
export function playSuccess(): void {
  playTone(523.25, 523.25, 0.11, "triangle", 0.085, 0);
  playTone(659.25, 659.25, 0.11, "triangle", 0.085, 0.08);
  playTone(783.99, 783.99, 0.12, "triangle", 0.09, 0.16);
  playTone(1046.5, 1046.5, 0.24, "sine", 0.1, 0.24);
}

/** Gentle low double-tone for logical errors or budget overflow. */
export function playError(): void {
  playTone(220, 175, 0.11, "triangle", 0.08, 0);
  playTone(175, 146.8, 0.15, "triangle", 0.075, 0.1);
}

/** Friendly two-note robot chirp for Rumbo mascot interactions. */
export function playMascotChirp(): void {
  playTone(587.33, 698.46, 0.07, "sine", 0.06, 0);
  playTone(783.99, 987.77, 0.09, "sine", 0.06, 0.075);
}

/** Magical rising chime when lighting fireflies in Step 0; blooms into a warm chord on the 3rd. */
export function playFireflySpark(litCount: number): void {
  const notes = [523.25, 659.25, 783.99, 1046.5];
  const base = notes[Math.min(Math.max(0, litCount - 1), notes.length - 1)];
  playTone(base, base * 1.12, 0.14, "sine", 0.065, 0);
  if (litCount === 3) {
    // Spotlight illumination bloom
    playTone(523.25, 523.25, 0.25, "sine", 0.055, 0.06);
    playTone(659.25, 659.25, 0.28, "sine", 0.055, 0.12);
    playTone(783.99, 1046.5, 0.34, "sine", 0.065, 0.18);
  }
}

/** Clean progression chime when moving forward through questionnaire steps. */
export function playStepAdvance(nextStep: number): void {
  const pairs: [number, number][] = [
    [392.0, 493.88],
    [440.0, 587.33],
    [523.25, 659.25],
    [587.33, 783.99],
  ];
  const [f1, f2] = pairs[Math.min(Math.max(0, nextStep), pairs.length - 1)];
  playTone(f1, f1, 0.08, "sine", 0.065, 0);
  playTone(f2, f2, 0.14, "sine", 0.07, 0.07);
}

/** Gentle downward interval when stepping back in the questionnaire. */
export function playStepBack(): void {
  playTone(440, 349.23, 0.1, "sine", 0.055);
}

/** Smooth rising rocket takeoff sweep matching RocketTransition. */
export function playRocketLaunch(): void {
  const ctx = getAudioContext();
  if (!ctx) return;

  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = "triangle";
  osc.frequency.setValueAtTime(110, now);
  osc.frequency.exponentialRampToValueAtTime(520, now + 0.85);

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.linearRampToValueAtTime(0.065, now + 0.18);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.92);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.95);

  playTone(587.33, 880, 0.22, "sine", 0.05, 0.25);
}

/** Warm fanfare when the personalized career results appear. */
export function playResultsReveal(): void {
  playTone(523.25, 523.25, 0.14, "sine", 0.065, 0);
  playTone(659.25, 659.25, 0.14, "sine", 0.065, 0.08);
  playTone(783.99, 783.99, 0.16, "sine", 0.07, 0.16);
  playTone(987.77, 1046.5, 0.3, "sine", 0.08, 0.24);
}
