import { ShiftPhase } from '../core/GameTime';

export interface AudioVolumeSettings {
  readonly master: number; // 0..1
  readonly music: number; // 0..1
  readonly sfx: number; // 0..1
  readonly masterMuted: boolean;
  readonly musicMuted: boolean;
  readonly sfxMuted: boolean;
}

interface LofiBarChord {
  readonly bassRootHz: number;
  readonly bassFifthHz: number;
  readonly notesHz: readonly number[];
}

// Warm Thai midnight jazz-lofi progression: Cmaj9 -> Am9 -> Dm9 -> G13
const LOFI_PROGRESSION: readonly LofiBarChord[] = [
  {
    bassRootHz: 65.41, // C2
    bassFifthHz: 98.0, // G2
    notesHz: [130.81, 164.81, 196.0, 246.94, 293.66],
  },
  {
    bassRootHz: 55.0, // A1
    bassFifthHz: 82.41, // E2
    notesHz: [110.0, 130.81, 164.81, 196.0, 246.94],
  },
  {
    bassRootHz: 73.42, // D2
    bassFifthHz: 110.0, // A2
    notesHz: [146.83, 174.61, 220.0, 261.63, 329.63],
  },
  {
    bassRootHz: 98.0, // G2
    bassFifthHz: 73.42, // D2
    notesHz: [123.47, 164.81, 174.61, 220.0, 293.66],
  },
];

const PENTATONIC_MELODY_HZ: readonly number[] = [
  523.25, 587.33, 659.25, 783.99, 880.0, 659.25, 587.33, 523.25,
];

function jitter(base: number, pct = 0.08): number {
  return base * (1 + (Math.random() * 2 - 1) * pct);
}

/**
 * Zero-dependency Web Audio API synthesizer producing Thai midnight street
 * ambience (traffic hum, vinyl warmth, neon buzz, stereo Doppler passing vehicles),
 * shift-reactive 16-bit Lo-fi Rhodes & walking bass, and micro-varied tactile SFX.
 */
export class ProceduralAudioEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private musicGain: GainNode | null = null;
  private sfxGain: GainNode | null = null;

  private ambienceStarted = false;
  private lofiTimerId: number | null = null;
  private chordStep = 0;
  private currentPhase: ShiftPhase = 'PRE_OPENING';
  private currentMinutesSince1600 = 0;

  private volumes: AudioVolumeSettings = {
    master: 0.75,
    music: 0.65,
    sfx: 0.8,
    masterMuted: false,
    musicMuted: false,
    sfxMuted: false,
  };

  public unlock(): void {
    if (typeof window === 'undefined') {
      return;
    }

    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) {
        return;
      }
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.musicGain = this.ctx.createGain();
      this.sfxGain = this.ctx.createGain();

      this.musicGain.connect(this.masterGain);
      this.sfxGain.connect(this.masterGain);
      this.masterGain.connect(this.ctx.destination);

      this.applyVolumes(this.volumes);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }

    if (!this.ambienceStarted) {
      this.startAmbienceAndMusic();
    }
  }

  public setMusicalContext(phase: ShiftPhase, minutesSince1600: number): void {
    this.currentPhase = phase;
    this.currentMinutesSince1600 = minutesSince1600;
  }

  public applyVolumes(next: AudioVolumeSettings): void {
    this.volumes = next;
    if (!this.ctx || !this.masterGain || !this.musicGain || !this.sfxGain) {
      return;
    }
    const now = this.ctx.currentTime;
    const masterVal = next.masterMuted ? 0 : next.master;
    const musicVal = next.musicMuted ? 0 : next.music;
    const sfxVal = next.sfxMuted ? 0 : next.sfx;

    this.masterGain.gain.setTargetAtTime(masterVal, now, 0.03);
    this.musicGain.gain.setTargetAtTime(musicVal * 0.45, now, 0.04);
    this.sfxGain.gain.setTargetAtTime(sfxVal * 0.6, now, 0.02);
  }

  public playUiTick(): void {
    this.playUiWoodTap();
  }

  /**
   * Warm teakwood tap for menu buttons & primary navigation.
   */
  public playUiWoodTap(): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') {
      return;
    }
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(jitter(540, 0.07), now);
    osc.frequency.exponentialRampToValueAtTime(jitter(310, 0.07), now + 0.045);

    filter.type = 'bandpass';
    filter.frequency.value = 1150;
    filter.Q.value = 1.4;

    gain.gain.setValueAtTime(jitter(0.11, 0.08), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  /**
   * Soft order-ticket paper rustle when flipping recipe cards or taking table orders.
   */
  public playUiPaperRustle(): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') {
      return;
    }
    const now = this.ctx.currentTime;
    const duration = 0.075;
    const len = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      const env = Math.sin((i / len) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(jitter(2600, 0.08), now);
    filter.Q.value = 1.1;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(jitter(0.09, 0.08), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(now);
  }

  /**
   * Crisp brass latch click for toggles, spice switches, and settings controls.
   */
  public playUiBrassClick(): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') {
      return;
    }
    const now = this.ctx.currentTime;
    const tones = [jitter(1180, 0.06), jitter(1760, 0.06)];
    tones.forEach((freq, idx) => {
      if (!this.ctx || !this.sfxGain) {
        return;
      }
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.72, now + 0.038);

      gain.gain.setValueAtTime(idx === 0 ? 0.085 : 0.045, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.048);

      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.052);
    });
  }

  /**
   * Smooth downward wooden drawer slide-whoosh when closing modals.
   */
  public playUiModalClose(): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') {
      return;
    }
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = 'triangle';
    osc.frequency.setValueAtTime(jitter(420, 0.06), now);
    osc.frequency.exponentialRampToValueAtTime(jitter(165, 0.06), now + 0.085);

    gain.gain.setValueAtTime(0.09, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  public playFootstep(): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') {
      return;
    }
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(jitter(142, 0.08), now);
    osc.frequency.exponentialRampToValueAtTime(jitter(64, 0.08), now + 0.045);

    gain.gain.setValueAtTime(jitter(0.058, 0.08), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.055);
  }

  public playStationInspect(): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') {
      return;
    }
    const now = this.ctx.currentTime;
    const notes = [jitter(523.25, 0.04), jitter(659.25, 0.04)];
    notes.forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) {
        return;
      }
      const start = now + i * 0.055;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.1, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.16);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(start);
      osc.stop(start + 0.17);
    });
  }

  public playSignFlip(isOpen: boolean): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') {
      return;
    }
    const now = this.ctx.currentTime;
    const freqs = isOpen ? [330, 440, 659.25] : [493.88, 392, 293.66];
    freqs.forEach((freq, i) => {
      if (!this.ctx || !this.sfxGain) {
        return;
      }
      const start = now + i * 0.06;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'square';
      osc.frequency.setValueAtTime(jitter(freq, 0.03), start);
      gain.gain.setValueAtTime(0.07, start);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.14);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(start);
      osc.stop(start + 0.15);
    });
  }

  /**
   * Stereo-panned Doppler engine whoosh when Bangkok motorbikes & taxis drive past.
   */
  public playTrafficPass(direction: 1 | -1, isMotorbike: boolean): void {
    if (!this.ctx || !this.musicGain || this.ctx.state !== 'running') {
      return;
    }
    const now = this.ctx.currentTime;
    const duration = jitter(isMotorbike ? 0.85 : 1.18, 0.08);

    const osc = this.ctx.createOscillator();
    const overtone = this.ctx.createOscillator();
    const filter = this.ctx.createBiquadFilter();
    const gain = this.ctx.createGain();
    const panner =
      typeof this.ctx.createStereoPanner === 'function'
        ? this.ctx.createStereoPanner()
        : null;

    osc.type = isMotorbike ? 'sawtooth' : 'triangle';
    overtone.type = 'sine';

    const startFreq = jitter(isMotorbike ? 148 : 82, 0.08);
    const endFreq = jitter(isMotorbike ? 90 : 54, 0.08);
    osc.frequency.setValueAtTime(startFreq, now);
    osc.frequency.exponentialRampToValueAtTime(endFreq, now + duration);

    overtone.frequency.setValueAtTime(startFreq * 2, now);
    overtone.frequency.exponentialRampToValueAtTime(endFreq * 1.85, now + duration);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(isMotorbike ? 240 : 170, now);
    filter.frequency.linearRampToValueAtTime(isMotorbike ? 440 : 260, now + duration * 0.45);
    filter.frequency.linearRampToValueAtTime(160, now + duration);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(isMotorbike ? 0.032 : 0.025, now + duration * 0.45);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(filter);
    overtone.connect(filter);
    filter.connect(gain);
    if (panner) {
      panner.pan.setValueAtTime(direction === 1 ? -0.68 : 0.68, now);
      panner.pan.linearRampToValueAtTime(direction === 1 ? 0.68 : -0.68, now + duration);
      gain.connect(panner);
      panner.connect(this.musicGain);
    } else {
      gain.connect(this.musicGain);
    }

    osc.start(now);
    overtone.start(now);
    osc.stop(now + duration + 0.05);
    overtone.stop(now + duration + 0.05);
  }

  public playWokSizzle(intensity = 0.7): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') {
      return;
    }
    const now = this.ctx.currentTime;
    const duration = jitter(0.14, 0.08);
    const bufferSize = Math.max(1, Math.floor(this.ctx.sampleRate * duration));
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (Math.random() > 0.62 ? 1.0 : 0.42);
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(jitter(2800 + intensity * 1800, 0.08), now);
    filter.Q.setValueAtTime(1.25, now);

    const gain = this.ctx.createGain();
    const vol = Math.max(0.02, Math.min(0.11, 0.03 + intensity * 0.07));
    gain.gain.setValueAtTime(jitter(vol, 0.08), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(now);
    src.stop(now + duration);
  }

  /**
   * FM metallic cast-iron spatula-on-wok clank with natural ring tail.
   */
  public playWokClank(): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') {
      return;
    }
    const now = this.ctx.currentTime;
    const carrier = this.ctx.createOscillator();
    const modulator = this.ctx.createOscillator();
    const modGain = this.ctx.createGain();
    const ringOsc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    const baseFreq = jitter(920, 0.08);
    carrier.type = 'triangle';
    carrier.frequency.setValueAtTime(baseFreq, now);
    carrier.frequency.exponentialRampToValueAtTime(baseFreq * 0.56, now + 0.09);

    modulator.type = 'sine';
    modulator.frequency.setValueAtTime(jitter(1480, 0.08), now);
    modGain.gain.setValueAtTime(420, now);
    modGain.gain.exponentialRampToValueAtTime(20, now + 0.08);

    ringOsc.type = 'sine';
    ringOsc.frequency.setValueAtTime(baseFreq * 2.15, now);

    gain.gain.setValueAtTime(0.125, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    modulator.connect(modGain);
    modGain.connect(carrier.frequency);
    carrier.connect(gain);
    ringOsc.connect(gain);
    gain.connect(this.sfxGain);

    carrier.start(now);
    modulator.start(now);
    ringOsc.start(now);
    carrier.stop(now + 0.15);
    modulator.stop(now + 0.12);
    ringOsc.stop(now + 0.14);
  }

  public playFlameWhoosh(): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') {
      return;
    }
    const now = this.ctx.currentTime;
    const duration = jitter(0.42, 0.06);
    const bufferSize = Math.floor(this.ctx.sampleRate * duration);
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }

    const src = this.ctx.createBufferSource();
    src.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(jitter(220, 0.08), now);
    filter.frequency.exponentialRampToValueAtTime(jitter(1950, 0.08), now + 0.12);
    filter.frequency.exponentialRampToValueAtTime(320, now + duration);

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.02, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(this.sfxGain);
    src.start(now);
    src.stop(now + duration);
  }

  public playBurntHiss(): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') {
      return;
    }
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(jitter(190, 0.08), now);
    osc.frequency.exponentialRampToValueAtTime(95, now + 0.28);
    gain.gain.setValueAtTime(0.11, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.31);
  }

  public playBoilerBubble(): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') {
      return;
    }
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    const base = jitter(295, 0.15);
    osc.frequency.setValueAtTime(base, now);
    osc.frequency.exponentialRampToValueAtTime(base * 1.9, now + 0.075);
    gain.gain.setValueAtTime(jitter(0.058, 0.08), now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.095);
  }

  public playDrinkPour(): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') {
      return;
    }
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(jitter(325, 0.08), now);
    osc.frequency.exponentialRampToValueAtTime(jitter(645, 0.08), now + 0.14);
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.sfxGain);
    osc.start(now);
    osc.stop(now + 0.17);
  }

  public playIceClink(): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') {
      return;
    }
    const now = this.ctx.currentTime;
    [jitter(1760, 0.08), jitter(2340, 0.08)].forEach((freq, idx) => {
      if (!this.ctx || !this.sfxGain) {
        return;
      }
      const t = now + idx * 0.045;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.09, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(t);
      osc.stop(t + 0.13);
    });
  }

  public playServiceBell(): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') {
      return;
    }
    const now = this.ctx.currentTime;
    [jitter(1318.5, 0.03), jitter(1760, 0.03)].forEach((freq, idx) => {
      if (!this.ctx || !this.sfxGain) {
        return;
      }
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(idx === 0 ? 0.14 : 0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now);
      osc.stop(now + 0.46);
    });
  }

  /**
   * Nostalgic two-tone Thai shophouse door chime when a customer walks in.
   */
  public playDoorChime(): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') {
      return;
    }
    const now = this.ctx.currentTime;
    const notes: readonly [number, number, number][] = [
      [jitter(880, 0.04), 0, 0.24],
      [jitter(1174.66, 0.04), 0.11, 0.36],
    ];
    for (const [freq, delay, dur] of notes) {
      const osc = this.ctx.createOscillator();
      const harmonic = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      harmonic.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + delay);
      harmonic.frequency.setValueAtTime(freq * 2, now + delay);

      gain.gain.setValueAtTime(0.001, now + delay);
      gain.gain.linearRampToValueAtTime(0.09, now + delay + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);

      osc.connect(gain);
      harmonic.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + delay);
      harmonic.start(now + delay);
      osc.stop(now + delay + dur + 0.02);
      harmonic.stop(now + delay + dur + 0.02);
    }
  }

  /**
   * Cascading metallic coin clink into a Thai street diner cash tin upon customer payment.
   */
  public playCoinClink(): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') {
      return;
    }
    const now = this.ctx.currentTime;
    const clinks: readonly [number, number, number][] = [
      [jitter(2180, 0.07), 0, 0.085],
      [jitter(2890, 0.07), 0.052, 0.075],
      [jitter(3420, 0.07), 0.105, 0.06],
    ];
    for (const [freq, delay, vol] of clinks) {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + delay);
      osc.frequency.exponentialRampToValueAtTime(freq * 1.04, now + delay + 0.08);
      gain.gain.setValueAtTime(vol, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.2);
      osc.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + delay);
      osc.stop(now + delay + 0.21);
    }
  }

  /**
   * Crisp camera shutter double-click when a guest snaps a photo of an S-rank dish.
   */
  public playCameraShutter(): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') {
      return;
    }
    const now = this.ctx.currentTime;
    for (const delay of [0, 0.05]) {
      const len = Math.floor(this.ctx.sampleRate * 0.035);
      const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < len; i += 1) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / len);
      }
      const src = this.ctx.createBufferSource();
      src.buffer = buffer;
      const filter = this.ctx.createBiquadFilter();
      filter.type = 'bandpass';
      filter.frequency.value = jitter(delay === 0 ? 3400 : 2500, 0.06);
      filter.Q.value = 1.6;
      const gain = this.ctx.createGain();
      gain.gain.setValueAtTime(delay === 0 ? 0.14 : 0.1, now + delay);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + 0.035);
      src.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      src.start(now + delay);
    }
  }

  /**
   * Soft ambient seated diner chatter / gentle murmur when multiple tables are occupied.
   */
  public playSeatedMurmur(): void {
    if (!this.ctx || !this.sfxGain || this.ctx.state !== 'running') {
      return;
    }
    const now = this.ctx.currentTime;
    const syllables: readonly [number, number, number][] = [
      [230, 0, 0.14],
      [275, 0.16, 0.12],
      [250, 0.32, 0.18],
    ];
    for (const [freq, delay, dur] of syllables) {
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq + (Math.random() - 0.5) * 26, now + delay);
      filter.type = 'lowpass';
      filter.frequency.value = 540;
      gain.gain.setValueAtTime(0.001, now + delay);
      gain.gain.linearRampToValueAtTime(0.024, now + delay + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, now + delay + dur);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.sfxGain);
      osc.start(now + delay);
      osc.stop(now + delay + dur + 0.02);
    }
  }

  public dispose(): void {
    if (this.lofiTimerId !== null && typeof window !== 'undefined') {
      window.clearInterval(this.lofiTimerId);
      this.lofiTimerId = null;
    }
    if (this.ctx) {
      void this.ctx.close();
      this.ctx = null;
    }
    this.ambienceStarted = false;
  }

  private startAmbienceAndMusic(): void {
    if (!this.ctx || !this.musicGain) {
      return;
    }
    this.ambienceStarted = true;

    // 1. Distant midnight street breeze + subtle Lo-fi vinyl crackle bed
    const bufferSize = this.ctx.sampleRate * 2;
    const noiseBuffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    let lastOut = 0;
    for (let i = 0; i < bufferSize; i += 1) {
      const white = Math.random() * 2 - 1;
      lastOut = (lastOut + 0.03 * white) / 1.03;
      const crackle = Math.random() > 0.9985 ? (Math.random() - 0.5) * 0.42 : 0;
      data[i] = lastOut * 2.3 + crackle;
    }

    const noiseSource = this.ctx.createBufferSource();
    noiseSource.buffer = noiseBuffer;
    noiseSource.loop = true;

    const lowpass = this.ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 260;

    const trafficGain = this.ctx.createGain();
    trafficGain.gain.value = 0.16;

    noiseSource.connect(lowpass);
    lowpass.connect(trafficGain);
    trafficGain.connect(this.musicGain);
    noiseSource.start();

    // 2. Soft 120 Hz neon sign buzz
    const neonOsc = this.ctx.createOscillator();
    neonOsc.type = 'sine';
    neonOsc.frequency.value = 120;
    const neonGain = this.ctx.createGain();
    neonGain.gain.value = 0.013;
    neonOsc.connect(neonGain);
    neonGain.connect(this.musicGain);
    neonOsc.start();

    // 3. Dynamic shift-responsive Thai Midnight Lo-fi Rhodes & walking bass loop
    this.scheduleLofiBar();
    this.lofiTimerId = window.setInterval(() => {
      this.scheduleLofiBar();
    }, 2400);
  }

  private scheduleLofiBar(): void {
    if (!this.ctx || !this.musicGain || this.ctx.state !== 'running') {
      return;
    }

    const now = this.ctx.currentTime;
    const barDuration = 2.35;
    const chord =
      LOFI_PROGRESSION[this.chordStep % LOFI_PROGRESSION.length] ?? LOFI_PROGRESSION[0]!;

    const isRush =
      this.currentPhase === 'NIGHT_SHIFT' && this.currentMinutesSince1600 < 600;
    const isDawn =
      this.currentPhase === 'CLOSING_TIME' || this.currentMinutesSince1600 >= 600;

    // 1. Multi-harmonic detuned Rhodes / Electric Piano chord voicing
    chord.notesHz.forEach((freq, idx) => {
      if (!this.ctx || !this.musicGain) {
        return;
      }
      const oscA = this.ctx.createOscillator();
      const oscB = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();

      oscA.type = 'sine';
      oscB.type = 'triangle';
      oscA.frequency.setValueAtTime(freq, now);
      oscB.frequency.setValueAtTime(freq * 1.0035, now); // warm tape chorus detune

      filter.type = 'lowpass';
      filter.frequency.value = isDawn ? 680 : 940;

      const peak = (idx === 0 ? 0.065 : 0.036) * (isDawn ? 0.78 : 1.0);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(peak, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + barDuration);

      oscA.connect(filter);
      oscB.connect(filter);
      filter.connect(gain);
      gain.connect(this.musicGain);

      oscA.start(now);
      oscB.start(now);
      oscA.stop(now + barDuration + 0.05);
      oscB.stop(now + barDuration + 0.05);
    });

    // 2. Walking sub-bassline (Root on beat 1, Fifth on beat 3)
    const bassNotes: readonly [number, number][] = [
      [chord.bassRootHz, 0],
      [chord.bassFifthHz, 1.2],
    ];
    for (const [bFreq, offset] of bassNotes) {
      const bassOsc = this.ctx.createOscillator();
      const bassGain = this.ctx.createGain();
      bassOsc.type = 'triangle';
      bassOsc.frequency.setValueAtTime(bFreq, now + offset);

      bassGain.gain.setValueAtTime(0.001, now + offset);
      bassGain.gain.linearRampToValueAtTime(isDawn ? 0.05 : 0.075, now + offset + 0.035);
      bassGain.gain.exponentialRampToValueAtTime(0.001, now + offset + 1.08);

      bassOsc.connect(bassGain);
      bassGain.connect(this.musicGain);
      bassOsc.start(now + offset);
      bassOsc.stop(now + offset + 1.12);
    }

    // 3. Soft brushed Lo-fi hi-hat groove during active evening/midnight rush (18:00-02:00)
    if (isRush) {
      for (let beat = 0; beat < 4; beat += 1) {
        const tapTime = now + beat * 0.6 + 0.3;
        const len = Math.max(1, Math.floor(this.ctx.sampleRate * 0.035));
        const hatBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
        const hatData = hatBuf.getChannelData(0);
        for (let i = 0; i < len; i += 1) {
          hatData[i] = (Math.random() * 2 - 1) * (1 - i / len);
        }
        const src = this.ctx.createBufferSource();
        src.buffer = hatBuf;

        const hp = this.ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.value = 5200;

        const hatGain = this.ctx.createGain();
        hatGain.gain.setValueAtTime(beat % 2 === 0 ? 0.018 : 0.012, tapTime);
        hatGain.gain.exponentialRampToValueAtTime(0.001, tapTime + 0.035);

        src.connect(hp);
        hp.connect(hatGain);
        hatGain.connect(this.musicGain);
        src.start(tapTime);
      }
    }

    // 4. Soft pentatonic Rhodes bell accent on offbeat
    if (!isDawn || this.chordStep % 2 === 0) {
      const bellFreq =
        PENTATONIC_MELODY_HZ[this.chordStep % PENTATONIC_MELODY_HZ.length] ?? 523.25;
      const bellStart = now + 1.15;
      const bellOsc = this.ctx.createOscillator();
      const bellGain = this.ctx.createGain();
      bellOsc.type = 'sine';
      bellOsc.frequency.setValueAtTime(bellFreq, bellStart);

      bellGain.gain.setValueAtTime(0.001, bellStart);
      bellGain.gain.linearRampToValueAtTime(isRush ? 0.028 : 0.02, bellStart + 0.035);
      bellGain.gain.exponentialRampToValueAtTime(0.001, bellStart + 0.85);

      bellOsc.connect(bellGain);
      bellGain.connect(this.musicGain);
      bellOsc.start(bellStart);
      bellOsc.stop(bellStart + 0.9);
    }

    this.chordStep += 1;
  }
}
