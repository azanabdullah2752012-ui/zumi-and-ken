import type { ZoneId } from '../../game/world/ZoneRegistry';

function makeNoiseBuffer(ctx: AudioContext, seconds = 3): AudioBuffer {
  const len = ctx.sampleRate * seconds;
  const buf = ctx.createBuffer(2, len, ctx.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const out = buf.getChannelData(ch);
    let b0 = 0, b1 = 0, b2 = 0;
    for (let i = 0; i < len; i++) {
      const w = Math.random() * 2 - 1;
      b0 = 0.997 * b0 + w * 0.029;
      b1 = 0.985 * b1 + w * 0.032;
      b2 = 0.950 * b2 + w * 0.048;
      out[i] = (b0 + b1 + b2 + w * 0.018) * 0.35;
    }
  }
  return buf;
}

/**
 * Procedural Web Audio ambience engine for Milestone 2.
 * Smoothly crossfades wind, rain, pond water lap, woodland hush, and day/night chimes
 * with zero external audio files.
 */
export class WorldAmbience {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private indoorFilter: BiquadFilterNode | null = null;
  private windGain: GainNode | null = null;
  private rainGain: GainNode | null = null;
  private pondGain: GainNode | null = null;
  private woodGain: GainNode | null = null;
  private chimeTimer: number | null = null;
  private enabled = false;
  private isNight = false;

  private ensure(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      const ctx = new AudioCtx();
      this.ctx = ctx;

      const master = ctx.createGain();
      master.gain.value = 0.0001;
      const indoorFilter = ctx.createBiquadFilter();
      indoorFilter.type = 'lowpass';
      indoorFilter.frequency.value = 4800;
      indoorFilter.Q.value = 0.5;
      master.connect(indoorFilter);
      indoorFilter.connect(ctx.destination);
      this.master = master;
      this.indoorFilter = indoorFilter;

      const noise = makeNoiseBuffer(ctx, 3.2);

      // Soft Meadow / Wind bed
      const wSrc = ctx.createBufferSource();
      wSrc.buffer = noise; wSrc.loop = true;
      const wFilt = ctx.createBiquadFilter(); wFilt.type = 'lowpass'; wFilt.frequency.value = 520;
      const wGain = ctx.createGain(); wGain.gain.value = 0.14;
      wSrc.connect(wFilt); wFilt.connect(wGain); wGain.connect(master); wSrc.start();
      this.windGain = wGain;

      // Rain patter bed
      const rSrc = ctx.createBufferSource();
      rSrc.buffer = noise; rSrc.loop = true;
      const rFilt = ctx.createBiquadFilter(); rFilt.type = 'bandpass'; rFilt.frequency.value = 1850; rFilt.Q.value = 0.6;
      const rGain = ctx.createGain(); rGain.gain.value = 0.0001;
      rSrc.connect(rFilt); rFilt.connect(rGain); rGain.connect(master); rSrc.start();
      this.rainGain = rGain;

      // Pond water shimmer bed
      const pSrc = ctx.createBufferSource();
      pSrc.buffer = noise; pSrc.loop = true;
      const pFilt = ctx.createBiquadFilter(); pFilt.type = 'bandpass'; pFilt.frequency.value = 780; pFilt.Q.value = 1.4;
      const pGain = ctx.createGain(); pGain.gain.value = 0.0001;
      pSrc.connect(pFilt); pFilt.connect(pGain); pGain.connect(master); pSrc.start();
      this.pondGain = pGain;

      // Woodland low breeze bed
      const fSrc = ctx.createBufferSource();
      fSrc.buffer = noise; fSrc.loop = true;
      const fFilt = ctx.createBiquadFilter(); fFilt.type = 'lowpass'; fFilt.frequency.value = 280;
      const fGain = ctx.createGain(); fGain.gain.value = 0.0001;
      fSrc.connect(fFilt); fFilt.connect(fGain); fGain.connect(master); fSrc.start();
      this.woodGain = fGain;
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setEnabled(on: boolean): void {
    this.enabled = on;
    const ctx = on ? this.ensure() : this.ctx;
    if (!ctx || !this.master) return;
    const now = ctx.currentTime;
    this.master.gain.cancelScheduledValues(now);
    this.master.gain.setTargetAtTime(on ? 0.65 : 0.0001, now, 0.28);

    if (on && this.chimeTimer === null) {
      this.chimeTimer = window.setInterval(() => this.playAmbientNote(), 2800);
    } else if (!on && this.chimeTimer !== null) {
      window.clearInterval(this.chimeTimer);
      this.chimeTimer = null;
    }
  }

  update(zone: ZoneId, rainIntensity: number, windStrength: number, isNight: boolean, indoor = false): void {
    this.isNight = isNight;
    if (!this.enabled || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.indoorFilter?.frequency.setTargetAtTime(indoor ? 680 : 4800, now, 0.35);
    this.windGain?.gain.setTargetAtTime(0.08 + windStrength * 0.34, now, 0.4);
    this.rainGain?.gain.setTargetAtTime(0.0001 + rainIntensity * 0.42, now, 0.35);
    this.pondGain?.gain.setTargetAtTime(zone === 'pond' ? 0.32 : 0.02, now, 0.5);
    this.woodGain?.gain.setTargetAtTime(
      zone === 'woodland' || zone === 'starlight_orchard' ? 0.36 : zone === 'crystal_grotto' ? 0.22 : 0.03,
      now,
      0.5
    );
  }

  /** High-quality lush celesta / kalimba one-shot SFX for joyful interactions. */
  playSfx(kind: 'chocolate' | 'shard' | 'pet' | 'wish' | 'travel' | 'cocoa'): void {
    if (!this.enabled || !this.ctx || !this.master) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;

    const note = (freq: number, delay: number, dur: number, vol: number, type: OscillatorType = 'sine') => {
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();
      const overGain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, now + delay);
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(freq * 2, now + delay);

      gain.gain.setValueAtTime(0.0001, now + delay);
      gain.gain.linearRampToValueAtTime(vol, now + delay + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur);

      overGain.gain.setValueAtTime(0.18, now + delay);
      overGain.gain.exponentialRampToValueAtTime(0.0001, now + delay + dur * 0.6);

      osc.connect(gain);
      overtone.connect(overGain);
      overGain.connect(gain);
      gain.connect(this.master!);

      osc.start(now + delay);
      overtone.start(now + delay);
      osc.stop(now + delay + dur + 0.04);
      overtone.stop(now + delay + dur + 0.04);
    };

    if (kind === 'chocolate') {
      note(587.33, 0, 0.42, 0.085, 'triangle'); // D5
      note(783.99, 0.08, 0.52, 0.08, 'sine');   // G5
      note(1046.5, 0.16, 0.7, 0.06, 'sine');    // C6
    } else if (kind === 'shard') {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) => {
        note(f, i * 0.065, 0.85, 0.068, 'sine');
      });
    } else if (kind === 'pet') {
      note(440.0, 0, 0.24, 0.055, 'sine');
      note(554.37, 0.06, 0.34, 0.055, 'sine');
    } else if (kind === 'wish') {
      [392.0, 493.88, 587.33, 783.99, 987.77].forEach((f, i) => {
        note(f, i * 0.05, 1.35, 0.058, 'sine');
      });
    } else if (kind === 'travel') {
      note(329.63, 0, 0.45, 0.065, 'triangle');
      note(493.88, 0.07, 0.55, 0.06, 'sine');
      note(659.25, 0.14, 0.65, 0.055, 'sine');
    } else if (kind === 'cocoa') {
      note(392.0, 0, 0.38, 0.06, 'triangle');
      note(523.25, 0.09, 0.55, 0.065, 'sine');
    }
  }

  private playAmbientNote(): void {
    if (!this.enabled || !this.ctx || !this.master) return;
    if (Math.random() < 0.3) return;
    const ctx = this.ctx;
    const now = ctx.currentTime;
    const scale = this.isNight ? [261.63, 329.63, 392.0, 493.88] : [392.0, 440.0, 523.25, 659.25, 783.99];
    const freq = scale[Math.floor(Math.random() * scale.length)];
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = this.isNight ? 'sine' : 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.022, now + 0.08);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.5);
    osc.connect(gain);
    gain.connect(this.master);
    osc.start(now);
    osc.stop(now + 1.55);
  }

  dispose(): void {
    if (this.chimeTimer !== null) {
      window.clearInterval(this.chimeTimer);
      this.chimeTimer = null;
    }
    if (this.ctx) {
      this.ctx.close().catch(() => {});
      this.ctx = null;
    }
  }
}
