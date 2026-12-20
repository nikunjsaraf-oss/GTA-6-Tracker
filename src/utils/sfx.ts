/*
 * ============================================================================
 * FILE: src/utils/sfx.ts — Synthesized Cyberpunk 2077 HUD Sound Effects
 * ============================================================================
 * In plain English:
 *   Instead of downloading heavy MP3 audio files from the internet, this file
 *   uses your browser's built-in sound synthesizer (Web Audio API) to create
 *   crisp, futuristic Cyberpunk-style beeps, chimes, and completion chords on
 *   the fly. That means instant sound, tiny app size, and 100% offline support.
 *   It also respects the Mute button in the top bar and Settings.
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
let sfxEnabled = true;

export function setSfxEnabled(enabled: boolean): void {
  sfxEnabled = enabled;
}

export function isSfxEnabled(): boolean {
  return sfxEnabled;
}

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

function playTone(
  ac: AudioContext,
  opts: {
    type?: OscillatorType;
    freqStart: number;
    freqEnd?: number;
    delay?: number;
    duration: number;
    gain: number;
    filterFreq?: number;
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
  amp.gain.linearRampToValueAtTime(opts.gain, start + Math.min(0.012, opts.duration * 0.25));
  amp.gain.exponentialRampToValueAtTime(0.0001, stop);

  if (opts.filterFreq) {
    const filter = ac.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(opts.filterFreq, start);
    osc.connect(filter);
    filter.connect(amp);
  } else {
    osc.connect(amp);
  }

  amp.connect(ac.destination);
  osc.start(start);
  osc.stop(stop + 0.02);
}

/**
 * Play a synthesized Cyberpunk 2077-inspired HUD sound effect.
 * Uses pure Web Audio API (zero external audio assets, 100% offline-ready).
 */
export function playSfx(name: SfxName, force = false): void {
  if (!force && !sfxEnabled) return;
  const ac = getContext();
  if (!ac) return;

  try {
    switch (name) {
      case 'nav':
        // Crisp neural-link tab switch blip
        playTone(ac, { type: 'triangle', freqStart: 1080, freqEnd: 660, duration: 0.065, gain: 0.045, filterFreq: 3200 });
        playTone(ac, { type: 'sine', freqStart: 1960, freqEnd: 1420, delay: 0.015, duration: 0.035, gain: 0.02 });
        break;

      case 'click':
        // Tight cybernetic micro-snap
        playTone(ac, { type: 'square', freqStart: 880, freqEnd: 320, duration: 0.032, gain: 0.022, filterFreq: 2400 });
        break;

      case 'toggleOn':
        // Upward cyan confirmation chime
        playTone(ac, { type: 'triangle', freqStart: 540, freqEnd: 780, duration: 0.06, gain: 0.045 });
        playTone(ac, { type: 'sine', freqStart: 1040, freqEnd: 1240, delay: 0.045, duration: 0.08, gain: 0.04 });
        break;

      case 'toggleOff':
        // Downward damped deactivation
        playTone(ac, { type: 'triangle', freqStart: 460, freqEnd: 230, duration: 0.075, gain: 0.04, filterFreq: 1600 });
        break;

      case 'increment':
        // Crisp ascending counter pulse
        playTone(ac, { type: 'sawtooth', freqStart: 620, freqEnd: 940, duration: 0.042, gain: 0.025, filterFreq: 2600 });
        break;

      case 'complete':
        // Iconic Cyberpunk-inspired contract/trophy completion sting
        playTone(ac, { type: 'sine', freqStart: 110, freqEnd: 58, duration: 0.22, gain: 0.09 });
        playTone(ac, { type: 'sawtooth', freqStart: 440, delay: 0.0, duration: 0.16, gain: 0.035, filterFreq: 1800 });
        playTone(ac, { type: 'triangle', freqStart: 554.37, delay: 0.055, duration: 0.18, gain: 0.045, filterFreq: 2800 });
        playTone(ac, { type: 'triangle', freqStart: 659.25, delay: 0.11, duration: 0.24, gain: 0.05, filterFreq: 3400 });
        playTone(ac, { type: 'sine', freqStart: 880, delay: 0.16, duration: 0.36, gain: 0.055 });
        break;

      case 'platinum':
        // Full Night City Legend arpeggio
        playTone(ac, { type: 'sine', freqStart: 82.4, freqEnd: 55, duration: 0.45, gain: 0.1 });
        [440, 554.37, 659.25, 880, 1108.73].forEach((freq, i) => {
          playTone(ac, {
            type: i < 2 ? 'sawtooth' : 'triangle',
            freqStart: freq,
            delay: i * 0.065,
            duration: 0.42,
            gain: 0.048,
            filterFreq: 3600,
          });
        });
        break;

      case 'sync':
        // Subtle dual telemetry ping
        playTone(ac, { type: 'sine', freqStart: 1320, delay: 0, duration: 0.055, gain: 0.025 });
        playTone(ac, { type: 'sine', freqStart: 1760, delay: 0.06, duration: 0.08, gain: 0.022 });
        break;

      case 'warn':
        // Short low glitch double-buzz
        playTone(ac, { type: 'sawtooth', freqStart: 175, freqEnd: 130, delay: 0, duration: 0.085, gain: 0.045, filterFreq: 900 });
        playTone(ac, { type: 'sawtooth', freqStart: 150, freqEnd: 105, delay: 0.1, duration: 0.11, gain: 0.04, filterFreq: 850 });
        break;
    }
  } catch {
    // Ignore audio errors on restricted devices
  }
}
