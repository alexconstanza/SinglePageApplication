/**
 * Lightweight Web Audio API ambient synth preview so play/pause and volume
 * work with real audio feedback without relying on external MP3 URLs.
 */
class AudioPreviewEngine {
  constructor() {
    this.ctx = null;
    this.masterGain = null;
    this.oscillators = [];
    this.stepTimer = null;
    this.currentFreqs = [220, 261.63, 329.63, 392];
    this.stepIndex = 0;
  }

  ensureContext() {
    if (typeof window === 'undefined') return false;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return false;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.value = 0;
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return true;
  }

  start(freqs, volume = 0.5, muted = false) {
    if (!this.ensureContext()) return;
    this.stopOscillators();
    this.currentFreqs = Array.isArray(freqs) && freqs.length ? freqs : [220, 261.63, 329.63, 392];
    this.stepIndex = 0;

    const targetGain = muted ? 0 : Math.max(0, Math.min(1, volume)) * 0.08;
    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(targetGain, now, 0.08);

    // Warm root pad
    const padOsc = this.ctx.createOscillator();
    const padFilter = this.ctx.createBiquadFilter();
    padOsc.type = 'triangle';
    padOsc.frequency.value = this.currentFreqs[0] / 2;
    padFilter.type = 'lowpass';
    padFilter.frequency.value = 650;
    padOsc.connect(padFilter);
    padFilter.connect(this.masterGain);
    padOsc.start();
    this.oscillators.push(padOsc);

    // Gentle melodic pulse
    const leadOsc = this.ctx.createOscillator();
    const leadGain = this.ctx.createGain();
    leadOsc.type = 'sine';
    leadOsc.frequency.value = this.currentFreqs[0];
    leadGain.gain.value = 0.45;
    leadOsc.connect(leadGain);
    leadGain.connect(this.masterGain);
    leadOsc.start();
    this.oscillators.push(leadOsc);

    this.stepTimer = window.setInterval(() => {
      if (!this.ctx) return;
      this.stepIndex = (this.stepIndex + 1) % this.currentFreqs.length;
      const nextFreq = this.currentFreqs[this.stepIndex];
      leadOsc.frequency.setTargetAtTime(nextFreq, this.ctx.currentTime, 0.06);
    }, 650);
  }

  setVolume(volume, muted) {
    if (!this.ctx || !this.masterGain) return;
    const targetGain = muted ? 0 : Math.max(0, Math.min(1, volume)) * 0.08;
    this.masterGain.gain.setTargetAtTime(targetGain, this.ctx.currentTime, 0.05);
  }

  stopOscillators() {
    if (this.stepTimer) {
      window.clearInterval(this.stepTimer);
      this.stepTimer = null;
    }
    this.oscillators.forEach((osc) => {
      try {
        osc.stop();
        osc.disconnect();
      } catch {
        // Ignore already stopped oscillators
      }
    });
    this.oscillators = [];
  }

  pause() {
    if (this.ctx && this.masterGain) {
      this.masterGain.gain.setTargetAtTime(0, this.ctx.currentTime, 0.05);
    }
    this.stopOscillators();
  }
}

export const audioPreview = new AudioPreviewEngine();
