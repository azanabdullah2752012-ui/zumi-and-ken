// Cozy Web Audio synthesizer for tactile virtual pet feedback — zero external audio files required!

class SoundEngine {
  private ctx: AudioContext | null = null;
  public enabled = true;

  private ensureContext(): AudioContext | null {
    if (!this.enabled) return null;
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  private tone(
    freq: number,
    endFreq: number,
    duration: number,
    type: OscillatorType = 'sine',
    volume = 0.08,
    delay = 0
  ) {
    const ctx = this.ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (endFreq !== freq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), now + duration);
    }
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(volume, now + Math.min(0.025, duration * 0.25));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playPet(isZumi: boolean) {
    if (isZumi) {
      this.tone(540, 740, 0.14, 'sine', 0.07, 0);
      this.tone(760, 960, 0.16, 'triangle', 0.06, 0.09);
    } else {
      this.tone(360, 510, 0.15, 'triangle', 0.07, 0);
      this.tone(540, 680, 0.18, 'sine', 0.06, 0.09);
    }
  }

  public playEat() {
    this.tone(420, 320, 0.09, 'triangle', 0.07, 0);
    this.tone(480, 350, 0.09, 'triangle', 0.07, 0.11);
    this.tone(620, 880, 0.18, 'sine', 0.06, 0.24);
  }

  public playPlay() {
    this.tone(520, 680, 0.11, 'sine', 0.07, 0);
    this.tone(660, 880, 0.12, 'sine', 0.07, 0.09);
    this.tone(880, 1040, 0.18, 'triangle', 0.06, 0.18);
  }

  public playMagic() {
    [523, 659, 784, 1046, 1318].forEach((f, idx) => {
      this.tone(f, f * 1.03, 0.28, 'sine', 0.055, idx * 0.065);
    });
  }

  public playSleep() {
    this.tone(440, 392, 0.35, 'sine', 0.05, 0);
    this.tone(349, 294, 0.45, 'sine', 0.045, 0.24);
  }

  public playWake() {
    this.tone(392, 523, 0.16, 'sine', 0.06, 0);
    this.tone(523, 659, 0.22, 'sine', 0.06, 0.12);
  }

  public playClick() {
    this.tone(580, 660, 0.06, 'sine', 0.045, 0);
  }

  public playSplash() {
    this.tone(720, 340, 0.14, 'sine', 0.055, 0);
    this.tone(920, 480, 0.12, 'sine', 0.045, 0.08);
  }

  public playChime() {
    [659, 784, 987, 1318].forEach((f, i) => {
      this.tone(f, f, 0.32, 'sine', 0.05, i * 0.09);
    });
  }
}

export const sound = new SoundEngine();
