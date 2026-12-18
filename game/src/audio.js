// UMBRA's sound is synthesised live with WebAudio — no files, no network. A slow koto-like
// pluck over a night pad, soft footfalls, a pebble's tick, the warden's alert sting and the
// shard's chime. Everything starts on the first key press or click, as browsers require.

export class NightAudio {
  constructor() {
    this.ctx = null;
    this.muted = false;
    this.nextPluck = 0;
    this.scale = [220, 261.63, 293.66, 329.63, 392, 440, 523.25]; // A minor pentatonic-ish
  }

  ensure() {
    if (this.ctx || typeof AudioContext === 'undefined') return;
    this.ctx = new AudioContext();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0.5;
    this.master.connect(this.ctx.destination);
    // Night pad: two detuned sines through a slow-breathing lowpass.
    this.padGain = this.ctx.createGain(); this.padGain.gain.value = 0.045;
    const filter = this.ctx.createBiquadFilter(); filter.type = 'lowpass'; filter.frequency.value = 620;
    for (const f of [110, 164.81, 220.5]) {
      const osc = this.ctx.createOscillator(); osc.type = 'sine'; osc.frequency.value = f;
      osc.connect(filter); osc.start();
    }
    filter.connect(this.padGain); this.padGain.connect(this.master);
    const lfo = this.ctx.createOscillator(); lfo.frequency.value = 0.07;
    const lfoGain = this.ctx.createGain(); lfoGain.gain.value = 190;
    lfo.connect(lfoGain); lfoGain.connect(filter.frequency); lfo.start();
  }

  toggleMute() {
    this.muted = !this.muted;
    if (this.master) this.master.gain.value = this.muted ? 0 : 0.5;
    return this.muted;
  }

  tone(freq, dur, type = 'sine', gain = 0.12, slideTo = null, delay = 0) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime + delay;
    const osc = this.ctx.createOscillator(); osc.type = type; osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(g); g.connect(this.master);
    osc.start(t); osc.stop(t + dur + 0.02);
  }

  noise(dur, gain = 0.08, freq = 900) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    const len = Math.floor(this.ctx.sampleRate * dur);
    const buffer = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = this.ctx.createBufferSource(); src.buffer = buffer;
    const filter = this.ctx.createBiquadFilter(); filter.type = 'bandpass'; filter.frequency.value = freq;
    const g = this.ctx.createGain(); g.gain.value = gain;
    src.connect(filter); filter.connect(g); g.connect(this.master);
    src.start(t);
  }

  /** Sparse plucked notes while playing; denser and lower when a warden is closing in. */
  update(tension) {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    if (now < this.nextPluck) return;
    const gap = tension > 0.6 ? 0.55 : tension > 0.25 ? 1.1 : 2.3;
    this.nextPluck = now + gap * (0.7 + Math.random() * 0.7);
    const note = this.scale[Math.floor(Math.random() * this.scale.length)];
    this.tone(note, 1.6, 'triangle', 0.07);
    this.tone(note * 2, 0.7, 'sine', 0.02);
    if (tension > 0.6) this.tone(82.4, 0.5, 'sine', 0.14); // heartbeat under the plucks
  }

  pebble() { this.tone(1900, 0.09, 'sine', 0.08, 900); this.noise(0.05, 0.05, 2600); }
  coin() { this.tone(2093, 0.35, 'sine', 0.1); this.tone(2637, 0.45, 'sine', 0.07, null, 0.07); this.tone(3136, 0.3, 'sine', 0.04, null, 0.15); }
  bell() { this.tone(392, 2.4, 'sine', 0.13); this.tone(587, 1.8, 'sine', 0.06); this.tone(784, 1.2, 'sine', 0.035); this.tone(392, 2.0, 'sine', 0.09, null, 0.9); }
  relic() { this.tone(1318, 0.5, 'sine', 0.1); this.tone(1760, 0.7, 'sine', 0.07, null, 0.09); }
  shard() { [880, 1108, 1318, 1760].forEach((f, i) => this.tone(f, 1.1, 'sine', 0.1, null, i * 0.11)); }
  suspicious() { this.tone(660, 0.22, 'triangle', 0.07, 880); }
  alert() { this.tone(392, 0.4, 'sawtooth', 0.06, 587); this.tone(587, 0.55, 'sawtooth', 0.05, 784, 0.08); }
  caught() { this.tone(220, 1.0, 'sawtooth', 0.09, 55); this.noise(0.5, 0.1, 300); }
  escaped() { [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 1.2, 'triangle', 0.1, null, i * 0.14)); }
  dash() { this.noise(0.22, 0.07, 1400); }
  splash() { this.noise(0.18, 0.05, 700); }
  lanternOut() { this.noise(0.3, 0.06, 500); this.tone(440, 0.4, 'sine', 0.04, 220); }
  step(sneaking) { this.noise(0.05, sneaking ? 0.008 : 0.025, 420); }
}
