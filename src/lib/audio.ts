"use client";

import type { SoundscapeId } from "./themes";

let sharedCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  const Ctx =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext: typeof AudioContext })
      .webkitAudioContext;
  if (!Ctx) return null;
  if (!sharedCtx) {
    sharedCtx = new Ctx();
  }
  if (sharedCtx.state === "suspended") {
    sharedCtx.resume().catch(() => {});
  }
  return sharedCtx;
}

/** Tactile wax seal snap + soft warm bloom */
export function playWaxCrack(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  // Short crisp snap via filtered noise burst
  const bufferSize = Math.floor(ctx.sampleRate * 0.085);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < bufferSize; i++) {
    const env = Math.pow(1 - i / bufferSize, 2.8);
    data[i] = (Math.random() * 2 - 1) * env * 0.65;
  }

  const noise = ctx.createBufferSource();
  noise.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(1450, now);
  filter.Q.setValueAtTime(1.8, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.45, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

  noise.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  noise.start(now);

  // Low subtle thump
  const osc = ctx.createOscillator();
  const oscGain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(170, now);
  osc.frequency.exponentialRampToValueAtTime(55, now + 0.11);
  oscGain.gain.setValueAtTime(0.22, now);
  oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

  osc.connect(oscGain);
  oscGain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.13);
}

/** Heavy cotton stationery gliding out of an envelope */
export function playPaperSlide(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const duration = 0.42;
  const bufferSize = Math.floor(ctx.sampleRate * duration);
  const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  let last = 0;
  for (let i = 0; i < bufferSize; i++) {
    const white = Math.random() * 2 - 1;
    last = (last + 0.08 * white) / 1.08;
    const progress = i / bufferSize;
    const env = Math.sin(progress * Math.PI);
    data[i] = last * env * 2.2;
  }

  const src = ctx.createBufferSource();
  src.buffer = buffer;

  const filter = ctx.createBiquadFilter();
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(750, now);
  filter.frequency.linearRampToValueAtTime(1500, now + duration);
  filter.Q.setValueAtTime(0.9, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.18, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

  src.connect(filter);
  filter.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
}

let lastScratchTick = 0;
/** Subtle metallic foil shimmer tick while scratching */
export function playScratchTick(): void {
  const nowMs = performance.now();
  if (nowMs - lastScratchTick < 55) return;
  lastScratchTick = nowMs;

  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const len = Math.floor(ctx.sampleRate * 0.028);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const data = buf.getChannelData(0);
  for (let i = 0; i < len; i++) {
    data[i] = (Math.random() * 2 - 1) * (1 - i / len);
  }

  const src = ctx.createBufferSource();
  src.buffer = buf;

  const hp = ctx.createBiquadFilter();
  hp.type = "highpass";
  hp.frequency.setValueAtTime(2800 + Math.random() * 900, now);

  const gain = ctx.createGain();
  gain.gain.setValueAtTime(0.045, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.028);

  src.connect(hp);
  hp.connect(gain);
  gain.connect(ctx.destination);
  src.start(now);
}

/** Lush golden chord bloom when the scratch-off surprise is unveiled */
export function playRevealChime(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const notes = [523.25, 659.25, 783.99, 987.77, 1174.66]; // Cmaj9
  notes.forEach((freq, idx) => {
    const start = now + idx * 0.075;
    const osc = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, start);
    osc2.type = "triangle";
    osc2.frequency.setValueAtTime(freq * 2, start);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.15, start);

    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.linearRampToValueAtTime(0.08, start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0008, start + 1.6);

    osc.connect(gain);
    osc2.connect(subGain);
    subGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(start);
    osc2.start(start);
    osc.stop(start + 1.7);
    osc2.stop(start + 1.7);
  });
}

/** Gentle bell pop for reactions / copies */
export function playSoftPop(): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const now = ctx.currentTime;

  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = "sine";
  osc.frequency.setValueAtTime(587.33, now);
  osc.frequency.exponentialRampToValueAtTime(880, now + 0.09);

  gain.gain.setValueAtTime(0.08, now);
  gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);

  osc.connect(gain);
  gain.connect(ctx.destination);
  osc.start(now);
  osc.stop(now + 0.26);
}

/** Procedural ambient soundscape player */
export class AmbientPlayer {
  private timer: number | null = null;
  private masterGain: GainNode | null = null;
  private isPlaying = false;
  private step = 0;

  start(mode: SoundscapeId): void {
    this.stop();
    if (mode === "silent") return;

    const ctx = getAudioContext();
    if (!ctx) return;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, ctx.currentTime);
    master.gain.linearRampToValueAtTime(0.16, ctx.currentTime + 1.4);
    master.connect(ctx.destination);
    this.masterGain = master;
    this.isPlaying = true;
    this.step = 0;

    if (mode === "warm-piano") {
      const chords = [
        [261.63, 329.63, 392.0, 493.88], // Cmaj7
        [220.0, 261.63, 329.63, 392.0], // Am7
        [174.61, 220.0, 261.63, 329.63], // Fmaj7
        [196.0, 246.94, 293.66, 392.0], // G6
      ];
      const triggerChord = () => {
        if (!this.isPlaying || !this.masterGain) return;
        const c = chords[this.step % chords.length];
        this.step++;
        const now = ctx.currentTime;
        c.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const lp = ctx.createBiquadFilter();
          const env = ctx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, now + i * 0.09);
          lp.type = "lowpass";
          lp.frequency.setValueAtTime(950, now);

          env.gain.setValueAtTime(0.0001, now + i * 0.09);
          env.gain.linearRampToValueAtTime(0.16, now + i * 0.09 + 0.25);
          env.gain.exponentialRampToValueAtTime(0.001, now + 4.4);

          osc.connect(lp);
          lp.connect(env);
          env.connect(this.masterGain!);
          osc.start(now + i * 0.09);
          osc.stop(now + 4.5);
        });
      };
      triggerChord();
      this.timer = window.setInterval(triggerChord, 4200);
    } else if (mode === "velvet-pad") {
      const roots = [220, 174.61, 196, 164.81];
      const triggerPad = () => {
        if (!this.isPlaying || !this.masterGain) return;
        const root = roots[this.step % roots.length];
        this.step++;
        const now = ctx.currentTime;
        [root, root * 1.5, root * 2.005].forEach((freq) => {
          const osc = ctx.createOscillator();
          const env = ctx.createGain();
          osc.type = "sine";
          osc.frequency.setValueAtTime(freq, now);
          env.gain.setValueAtTime(0.0001, now);
          env.gain.linearRampToValueAtTime(0.13, now + 2.0);
          env.gain.exponentialRampToValueAtTime(0.001, now + 5.6);
          osc.connect(env);
          env.connect(this.masterGain!);
          osc.start(now);
          osc.stop(now + 5.8);
        });
      };
      triggerPad();
      this.timer = window.setInterval(triggerPad, 5000);
    } else if (mode === "music-box") {
      const melody = [
        523.25, 659.25, 783.99, 1046.5, 987.77, 783.99, 659.25, 587.33,
      ];
      const triggerNote = () => {
        if (!this.isPlaying || !this.masterGain) return;
        const freq = melody[this.step % melody.length];
        this.step++;
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.18, now + 0.02);
        env.gain.exponentialRampToValueAtTime(0.0008, now + 1.8);
        osc.connect(env);
        env.connect(this.masterGain!);
        osc.start(now);
        osc.stop(now + 1.9);
      };
      triggerNote();
      this.timer = window.setInterval(triggerNote, 720);
    } else {
      // starry-chimes
      const pentatonic = [587.33, 659.25, 783.99, 987.77, 1174.66, 1318.51];
      const triggerChime = () => {
        if (!this.isPlaying || !this.masterGain) return;
        const freq =
          pentatonic[Math.floor(Math.random() * pentatonic.length)];
        const now = ctx.currentTime;
        const osc = ctx.createOscillator();
        const env = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, now);
        env.gain.setValueAtTime(0.0001, now);
        env.gain.linearRampToValueAtTime(0.14, now + 0.04);
        env.gain.exponentialRampToValueAtTime(0.0008, now + 2.8);
        osc.connect(env);
        env.connect(this.masterGain!);
        osc.start(now);
        osc.stop(now + 2.9);
      };
      triggerChime();
      this.timer = window.setInterval(triggerChime, 1350);
    }
  }

  stop(): void {
    this.isPlaying = false;
    if (this.timer !== null) {
      window.clearInterval(this.timer);
      this.timer = null;
    }
    if (this.masterGain && sharedCtx) {
      try {
        const now = sharedCtx.currentTime;
        this.masterGain.gain.cancelScheduledValues(now);
        this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 0.35);
      } catch {
        // Ignore teardown errors
      }
      this.masterGain = null;
    }
  }
}
