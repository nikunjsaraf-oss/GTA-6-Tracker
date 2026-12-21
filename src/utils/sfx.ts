/*
 * ============================================================================
 * FILE: src/utils/sfx.ts — Cyberpunk 2077 Foley & Neural-HUD Audio Engine (v2)
 * ============================================================================
 * In plain English:
 *   Instead of loading external MP3 files, this file generates crisp, tactile
 *   Cyberpunk 2077-style sound effects right inside your browser using the
 *   built-in Web Audio synthesizer.
 *
 *   Version 2 upgrades every sound with real layered foley textures:
 *     - Short filtered noise bursts for authentic mechanical clicks/shutters.
 *     - Punchy low sub-bass thumps on completions and unlocks.
 *     - Resonant harmonic sweeps inspired by Night City's neural HUD.
 *   Everything runs 100% offline with zero external downloads and respects the
 *   Mute button in the top command bar and Settings.
 * ============================================================================
 */
export type SfxName =
  | 'nav'
  | 'click'
  | 'toggleOn'
  | 'toggleOff'
  | 'increment'
  | 'complete'
  | 'platinum'
  | 'sync'
  | 'warn';

let ctx: AudioContext | null = null;
let noiseBuffer: AudioBuffer | null = null;
let sfxEnabled = true;

export function setSfxEnabled(enabled: boolean): void {
  sfxEnabled = enabled;
}

export function isSfxEnabled(): boolean {
  return sfxEnabled;
}

// Lazily create and unlock the browser's audio engine on the first user click.
function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioCtx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!AudioCtx) return null;
  if (!ctx) {
    try {
      ctx = new AudioCtx();
    } catch {
      return null;
    }
  }
  if (ctx.state === 'suspended') {
    ctx.resume().catch(() => undefined);
  }
  return ctx;
}

// Generate and reuse a tiny buffer of random static for crisp mechanical clicks.
function getNoiseBuffer(ac: AudioContext): AudioBuffer {
  if (noiseBuffer && noiseBuffer.sampleRate === ac.sampleRate) {
    return noiseBuffer;
  }
  const length = Math.floor(ac.sampleRate * 0.12);
  const buffer = ac.createBuffer(1, length, ac.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < length; i++) {
    data[i] = Math.random() * 2 - 1;
  }
  noiseBuffer = buffer;
  return buffer;
}

// Play a shaped oscillator tone with optional frequency sweep and low/band-pass filter.
function playTone(
  ac: AudioContext,
  opts: {
    type?: OscillatorType;
    freqStart: number;
    freqEnd?: number;
    delay?: number;
    duration: number;
    gain: number;
    filterType?: BiquadFilterType;
    filterStart?: number;
    filterEnd?: number;
    q?: number;
  }
) {
  const start = ac.currentTime + (opts.delay ?? 0);
  const stop = start + opts.duration;

  const osc = ac.createOscillator();
  const amp = ac.createGain();
  osc.type = opts.type ?? 'triangle';
  osc.frequency.setValueAtTime(opts.freqStart, start);
  if (opts.freqEnd && opts.freqEnd !== opts.freqStart) {
    osc.frequency.exponentialRampToValueAtTime(Math.max(20, opts.freqEnd), stop);
  }

  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.linearRampToValueAtTime(opts.gain, start + Math.min(0.008, opts.duration * 0.2));
  amp.gain.exponentialRampToValueAtTime(0.0001, stop);

  if (opts.filterStart) {
    const filter = ac.createBiquadFilter();
    filter.type = opts.filterType ?? 'lowpass';
    filter.frequency.setValueAtTime(opts.filterStart, start);
    if (opts.filterEnd && opts.filterEnd !== opts.filterStart) {
      filter.frequency.exponentialRampToValueAtTime(Math.max(40, opts.filterEnd), stop);
    }
    if (opts.q) filter.Q.setValueAtTime(opts.q, start);
    osc.connect(filter);
    filter.connect(amp);
  } else {
    osc.connect(amp);
  }

  amp.connect(ac.destination);
  osc.start(start);
  osc.stop(stop + 0.025);
}

// Play a tiny filtered noise burst for tactile mechanical relay / shutter texture.
function playNoiseTick(
  ac: AudioContext,
  opts: { delay?: number; duration: number; gain: number; freq: number; q?: number }
) {
  const start = ac.currentTime + (opts.delay ?? 0);
  const stop = start + opts.duration;

  const src = ac.createBufferSource();
  src.buffer = getNoiseBuffer(ac);

  const filter = ac.createBiquadFilter();
  filter.type = 'bandpass';
  filter.frequency.setValueAtTime(opts.freq, start);
  filter.Q.setValueAtTime(opts.q ?? 2.8, start);

  const amp = ac.createGain();
  amp.gain.setValueAtTime(0.0001, start);
  amp.gain.linearRampToValueAtTime(opts.gain, start + 0.003);
  amp.gain.exponentialRampToValueAtTime(0.0001, stop);

  src.connect(filter);
  filter.connect(amp);
  amp.connect(ac.destination);
  src.start(start);
  src.stop(stop + 0.015);
}

export function playSfx(name: SfxName, force = false): void {
  if (!force && !sfxEnabled) return;
  const ac = getContext();
  if (!ac) return;

  try {
    switch (name) {
      case 'nav':
        // Crisp optical shutter tick + neural-link slide tone
        playNoiseTick(ac, { duration: 0.022, gain: 0.04, freq: 3400, q: 3.2 });
        playTone(ac, {
          type: 'triangle',
          freqStart: 1320,
          freqEnd: 520,
          delay: 0.004,
          duration: 0.068,
          gain: 0.038,
          filterStart: 4200,
          filterEnd: 1100,
        });
        playTone(ac, { type: 'sine', freqStart: 2480, freqEnd: 1860, delay: 0.018, duration: 0.03, gain: 0.014 });
        break;

      case 'click':
        // Tight tactile micro-relay click
        playNoiseTick(ac, { duration: 0.014, gain: 0.042, freq: 4200, q: 4 });
        playTone(ac, { type: 'sine', freqStart: 620, freqEnd: 190, duration: 0.026, gain: 0.03 });
        break;

      case 'toggleOn':
        // Punchy two-stage uplink lock-in
        playNoiseTick(ac, { duration: 0.016, gain: 0.03, freq: 2800 });
        playTone(ac, { type: 'sawtooth', freqStart: 415, freqEnd: 622, duration: 0.055, gain: 0.028, filterStart: 1400, filterEnd: 3200 });
        playTone(ac, { type: 'triangle', freqStart: 830, freqEnd: 1244, delay: 0.042, duration: 0.095, gain: 0.042, filterStart: 4500 });
        break;

      case 'toggleOff':
        // Smooth power-down chirp
        playNoiseTick(ac, { duration: 0.016, gain: 0.022, freq: 1600 });
        playTone(ac, { type: 'triangle', freqStart: 540, freqEnd: 210, duration: 0.085, gain: 0.036, filterStart: 2200, filterEnd: 500 });
        break;

      case 'increment':
        // Snappy ascending mechanical detent tick for +/- counters
        playNoiseTick(ac, { duration: 0.012, gain: 0.028, freq: 5200, q: 4.5 });
        playTone(ac, { type: 'sawtooth', freqStart: 680, freqEnd: 1080, duration: 0.036, gain: 0.02, filterStart: 1800, filterEnd: 3800 });
        break;

      case 'complete':
        // Bold Cyberpunk 2077 "Contract Closed" hybrid sting
        playNoiseTick(ac, { duration: 0.032, gain: 0.048, freq: 2600, q: 2.0 });
        // Sub-bass impact drop
        playTone(ac, { type: 'sine', freqStart: 128, freqEnd: 46, duration: 0.28, gain: 0.12 });
        // Metallic filter-swept power fifth + high neural resolve
        playTone(ac, {
          type: 'sawtooth',
          freqStart: 293.66,
          delay: 0.01,
          duration: 0.34,
          gain: 0.04,
          filterStart: 650,
          filterEnd: 3200,
          q: 3.0,
        });
        playTone(ac, {
          type: 'sawtooth',
          freqStart: 440,
          delay: 0.055,
          duration: 0.32,
          gain: 0.036,
          filterStart: 900,
          filterEnd: 3600,
          q: 2.4,
        });
        playTone(ac, {
          type: 'triangle',
          freqStart: 587.33,
          delay: 0.11,
          duration: 0.42,
          gain: 0.046,
          filterStart: 4200,
        });
        playTone(ac, {
          type: 'sine',
          freqStart: 1174.66,
          delay: 0.145,
          duration: 0.48,
          gain: 0.038,
        });
        break;

      case 'platinum':
        // Dramatic Night City Legend arpeggio + sub drop
        playNoiseTick(ac, { duration: 0.05, gain: 0.05, freq: 3000, q: 1.6 });
        playTone(ac, { type: 'sine', freqStart: 110, freqEnd: 38, duration: 0.55, gain: 0.14 });
        [293.66, 369.99, 440, 587.33, 739.99, 880, 1174.66].forEach((freq, i) => {
          playTone(ac, {
            type: i < 3 ? 'sawtooth' : 'triangle',
            freqStart: freq,
            delay: i * 0.06,
            duration: 0.5,
            gain: 0.042,
            filterStart: 1000,
            filterEnd: 4600,
          });
        });
        break;

      case 'sync':
        // Clean dual radar telemetry pulse
        playTone(ac, { type: 'sine', freqStart: 1480, freqEnd: 1520, duration: 0.045, gain: 0.022 });
        playTone(ac, { type: 'sine', freqStart: 1975, delay: 0.065, duration: 0.085, gain: 0.022 });
        break;

      case 'warn':
        // Authentic cyberdeck glitch stutter
        playNoiseTick(ac, { duration: 0.035, gain: 0.055, freq: 1100, q: 1.4 });
        playTone(ac, { type: 'sawtooth', freqStart: 190, freqEnd: 120, duration: 0.075, gain: 0.048, filterStart: 1200, filterEnd: 520 });
        playNoiseTick(ac, { delay: 0.095, duration: 0.03, gain: 0.045, freq: 950, q: 1.4 });
        playTone(ac, { type: 'sawtooth', freqStart: 162, freqEnd: 96, delay: 0.095, duration: 0.1, gain: 0.045, filterStart: 1100, filterEnd: 420 });
        break;
    }
  } catch {
    // Gracefully ignore audio errors on restricted devices
  }
}
