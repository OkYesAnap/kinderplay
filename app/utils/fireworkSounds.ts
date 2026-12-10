/**
 * Web Audio API-based sound effects for fireworks.
 *
 * Uses oscillators and noise buffers to synthesize sounds
 * without requiring any external audio assets.
 *
 * Sounds provided:
 *  - Rocket launch: short rising-frequency burst (liftoff)
 *  - Rocket fly: sustained filtered-noise "whoosh" played while a rocket is airborne
 *  - Explosion: noise burst with exponential amplitude decay
 *
 * Browser autoplay policy:
 *   The AudioContext starts in the "suspended" state and is resumed
 *   on the first user interaction via `resumeAudioContext()`.
 */

// ---------------------------------------------------------------------------
// Singleton AudioContext (lazy-created so it only exists in browsers)
// ---------------------------------------------------------------------------

let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext {
  if (!audioCtx) {
    const AudioContextCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;

    if (!AudioContextCtor) {
      throw new Error('Web Audio API is not supported in this browser');
    }

    audioCtx = new AudioContextCtor();
  }
  return audioCtx;
}

/**
 * Resume the AudioContext if it is suspended (browser autoplay policy).
 * Call this on every user-initiated interaction (click, touch, keydown …).
 */
export async function resumeAudioContext(): Promise<void> {
  const ctx = getAudioContext();
  if (ctx.state === "suspended") {
    await ctx.resume();
  }
}

// ---------------------------------------------------------------------------
// Helpers — create a white-noise buffer of a given duration (in seconds)
// ---------------------------------------------------------------------------

function createNoiseBuffer(ctx: AudioContext, duration: number): AudioBuffer {
  const sampleRate = ctx.sampleRate;
  const length = sampleRate * duration;
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const data = buffer.getChannelData(0);

  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  return buffer;
}

// ---------------------------------------------------------------------------
// Sound: Rocket Launch (short, rising-frequency oscillator burst)
// ---------------------------------------------------------------------------

/**
 * Play a "rocket liftoff" sound.
 * A short burst where pitch rises quickly from ~120 Hz to ~600 Hz,
 * giving a sharp *pew* feel.
 */
export function playRocketLaunch(duration = 0.7): void {
  const ctx = getAudioContext();
  const now = ctx.currentTime;

  // 1. Глухой хлопок при выходе из пусковой трубы (thump)
  const thumpOsc = ctx.createOscillator();
  const thumpGain = ctx.createGain();
  thumpOsc.type = "triangle";
  thumpOsc.frequency.setValueAtTime(150 + Math.random() * 30, now);
  thumpOsc.frequency.exponentialRampToValueAtTime(35, now + 0.12);

  thumpGain.gain.setValueAtTime(0.35, now);
  thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

  thumpOsc.connect(thumpGain).connect(ctx.destination);
  thumpOsc.start(now);
  thumpOsc.stop(now + 0.13);

  // 2. Генерация буфера белого шума для шипения и свиста
  const bufferSize = Math.floor(ctx.sampleRate * duration);
  const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = noiseBuffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    data[i] = Math.random() * 2 - 1;
  }

  // 3. Шипение горящего пороха / реактивной струи (fizz)
  const fizzSource = ctx.createBufferSource();
  fizzSource.buffer = noiseBuffer;

  const fizzFilter = ctx.createBiquadFilter();
  fizzFilter.type = "highpass";
  fizzFilter.frequency.setValueAtTime(1800, now);

  const fizzGain = ctx.createGain();
  fizzGain.gain.setValueAtTime(0.01, now);
  fizzGain.gain.linearRampToValueAtTime(0.14, now + 0.05);
  fizzGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  fizzSource.connect(fizzFilter).connect(fizzGain).connect(ctx.destination);
  fizzSource.start(now);

  // 4. Свист рассекаемого воздуха (whistle)
  const whistleSource = ctx.createBufferSource();
  whistleSource.buffer = noiseBuffer;

  const whistleFilter = ctx.createBiquadFilter();
  whistleFilter.type = "bandpass";
  whistleFilter.Q.value = 14; // Узкий резонанс превращает шум в свист
  const startFreq = 450 + Math.random() * 150;
  whistleFilter.frequency.setValueAtTime(startFreq, now);
  whistleFilter.frequency.exponentialRampToValueAtTime(startFreq * 3.2, now + duration);

  const whistleGain = ctx.createGain();
  whistleGain.gain.setValueAtTime(0.001, now);
  whistleGain.gain.linearRampToValueAtTime(0.18, now + duration * 0.25);
  whistleGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  whistleSource.connect(whistleFilter).connect(whistleGain).connect(ctx.destination);
  whistleSource.start(now);
}


// ---------------------------------------------------------------------------
// Sound: Rocket Fly (sustained filtered-noise whoosh)
// ---------------------------------------------------------------------------

/**
 * Play a continuous "whoosh" for the rocket flying phase.
 *
 * Returns a handle with a `stop()` method so the caller can end
 * the sound when the rocket explodes.
 *
 * Usage:
 *   const fly = playRocketFly();
 *   // ... later, on explosion ...
 *   fly.stop();
 */
export function playRocketFly(): { stop: () => void } {
  const ctx = getAudioContext();
  const now = ctx.currentTime;
  const duration = 6; // seconds (longer than any realistic flight)

  const noiseBuffer = createNoiseBuffer(ctx, duration);
  const noiseSource = ctx.createBufferSource();
  noiseSource.buffer = noiseBuffer;

  // Band-pass filter to shape the noise into a "whoosh"
  const bandpass = ctx.createBiquadFilter();
  bandpass.type = "bandpass";
  bandpass.frequency.setValueAtTime(800, now);
  bandpass.Q.setValueAtTime(0.7, now);

  // Modulate the filter frequency upward for extra "rush" character
  const lfo = ctx.createOscillator();
  lfo.type = "sine";
  lfo.frequency.setValueAtTime(2, now); // 2 Hz modulation rate
  const lfoGain = ctx.createGain();
  lfoGain.gain.setValueAtTime(400, now); // ±400 Hz around center

  lfo.connect(lfoGain).connect(bandpass.frequency);

  // Envelope: quick attack, gentle decay
  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0, now);
  gain.gain.linearRampToValueAtTime(0.12, now + 0.15);
  gain.gain.setValueAtTime(0.12, now + 1);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  noiseSource
    .connect(bandpass)
    .connect(gain)
    .connect(ctx.destination);

  noiseSource.start(now);
  lfo.start(now);

  return {
    stop: () => {
      try {
        noiseSource.stop();
        lfo.stop();
      } catch {
        // Already stopped — ignore
      }
    },
  };
}

// ---------------------------------------------------------------------------
// Sound: Explosion (noise burst + low-frequency thump)
// ---------------------------------------------------------------------------

/**
 * Play an explosion sound.
 * Combines a noise burst (crackle) with a short low-frequency oscillator thump.
 */
export function playExplosion(): void {
  const ctx = getAudioContext();
  const now = ctx.currentTime;

  // --- Part 1: Noise burst (crackle) ---
  const noiseBuffer = createNoiseBuffer(ctx, 0.8);
  const noiseSource = ctx.createBufferSource();
  noiseSource.buffer = noiseBuffer;

  // High-pass to make it sound like an explosion, not static
  const highpass = ctx.createBiquadFilter();
  highpass.type = "highpass";
  highpass.frequency.setValueAtTime(300, now);

  const noiseGain = ctx.createGain();
  noiseGain.gain.setValueAtTime(0.4, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.001, now + 0.6);

  noiseSource.connect(highpass).connect(noiseGain).connect(ctx.destination);
  noiseSource.start(now);

  // --- Part 2: Low-frequency thump ---
  const thumpOsc = ctx.createOscillator();
  thumpOsc.type = "sine";
  thumpOsc.frequency.setValueAtTime(80, now);
  thumpOsc.frequency.exponentialRampToValueAtTime(30, now + 0.3);

  const thumpGain = ctx.createGain();
  thumpGain.gain.setValueAtTime(0.35, now);
  thumpGain.gain.exponentialRampToValueAtTime(0.001, now + 0.35);

  thumpOsc.connect(thumpGain).connect(ctx.destination);
  thumpOsc.start(now);
  thumpOsc.stop(now + 0.4);
}
