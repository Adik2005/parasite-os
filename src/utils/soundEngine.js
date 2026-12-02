class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) this.ctx = new AudioCtx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  playTone(freq, type = 'sine', duration = 0.12, volume = 0.12, delay = 0) {
    if (this.muted) return;
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime + delay);

    gain.gain.setValueAtTime(volume, this.ctx.currentTime + delay);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + delay + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(this.ctx.currentTime + delay);
    osc.stop(this.ctx.currentTime + delay + duration);
  }

  playClick() {
    this.playTone(900, 'triangle', 0.04, 0.08);
  }

  playError() {
    this.playTone(190, 'sawtooth', 0.18, 0.16, 0);
    this.playTone(145, 'sawtooth', 0.25, 0.16, 0.14);
  }

  playKeyFound() {
    this.playTone(523.25, 'sine', 0.12, 0.14, 0);
    this.playTone(659.25, 'sine', 0.12, 0.14, 0.1);
    this.playTone(783.99, 'sine', 0.22, 0.16, 0.2);
  }

  playVirusLaugh() {
    [420, 360, 400, 310, 260].forEach((f, idx) => {
      this.playTone(f, 'square', 0.09, 0.1, idx * 0.08);
    });
  }

  playPurgeWin() {
    [440, 554.37, 659.25, 880].forEach((f, idx) => {
      this.playTone(f, 'triangle', 0.25, 0.15, idx * 0.12);
    });
  }
}

export const soundEngine = new SoundEngine();