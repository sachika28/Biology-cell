export class AudioSystem {
  constructor(initialMuted = false) {
    this.muted = initialMuted;
    this.ctx = null;
  }

  unlock() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
  }

  setMuted(muted) {
    this.muted = Boolean(muted);
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  playTone(freq, duration = 0.12, type = "sine", volume = 0.08, slideTo = null) {
    if (this.muted) return;
    this.unlock();
    if (!this.ctx) return;

    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo !== null) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, slideTo), now + duration);
    }

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(volume, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);

    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playCollect() {
    this.playTone(540, 0.11, "triangle", 0.08, 760);
  }

  playDiscover() {
    this.playTone(440, 0.12, "sine", 0.07, 660);
    setTimeout(() => this.playTone(660, 0.18, "sine", 0.07, 880), 90);
  }

  playHit() {
    this.playTone(190, 0.18, "sawtooth", 0.08, 95);
  }

  playPickup() {
    this.playTone(460, 0.09, "triangle", 0.08, 620);
  }

  playRepair() {
    this.playTone(523.25, 0.12, "triangle", 0.08, 659.25);
    setTimeout(() => this.playTone(783.99, 0.18, "sine", 0.08), 85);
  }

  playWrong() {
    this.playTone(230, 0.14, "sawtooth", 0.06, 170);
  }

  playHazardWarning() {
    this.playTone(180, 0.12, "square", 0.06, 120);
    setTimeout(() => this.playTone(150, 0.12, "square", 0.05, 100), 110);
  }

  playLevelClear() {
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, i) => {
      setTimeout(() => this.playTone(n, 0.22, "triangle", 0.08), i * 95);
    });
  }

  playClick() {
    this.playTone(420, 0.06, "sine", 0.05);
  }
}
