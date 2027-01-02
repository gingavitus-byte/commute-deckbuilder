// Flex of the Bloodline — Zero-Asset 1980s Arcade / FM-Synth Web Audio Engine
// Unlock-on-first-tap AudioContext synthesizer, persisted in localStorage (defaults ON).

const LEGACY_MUTE_KEY = 'commute_deckbuilder_muted';
const SFX_ENABLED_KEY = 'flex_bloodline_sfx_enabled';

class ArcadeSynthEngine {
  constructor() {
    this.ctx = null;
    this.unlocked = false;
    this.muted = false;

    try {
      const savedEnabled = localStorage.getItem(SFX_ENABLED_KEY);
      if (savedEnabled !== null) {
        this.muted = savedEnabled === 'false';
      } else {
        this.muted = localStorage.getItem(LEGACY_MUTE_KEY) === 'true';
      }
    } catch {
      this.muted = false;
    }

    this._bindFirstTapUnlock();
  }

  get enabled() {
    return !this.muted;
  }

  setEnabled(value) {
    return !this.setMuted(!value);
  }

  setMuted(value) {
    this.muted = Boolean(value);
    try {
      localStorage.setItem(SFX_ENABLED_KEY, String(!this.muted));
      localStorage.setItem(LEGACY_MUTE_KEY, String(this.muted));
    } catch {
      // ignore storage quota errors
    }
    if (!this.muted) {
      this.unlock();
    }
    return this.muted;
  }

  toggleMute() {
    return this.setMuted(!this.muted);
  }

  toggle() {
    this.setEnabled(!this.enabled);
    return this.enabled;
  }

  _bindFirstTapUnlock() {
    if (typeof window === 'undefined') return;
    const handleGesture = () => {
      this.unlock();
      window.removeEventListener('pointerdown', handleGesture, true);
      window.removeEventListener('touchstart', handleGesture, true);
      window.removeEventListener('keydown', handleGesture, true);
    };
    window.addEventListener('pointerdown', handleGesture, true);
    window.addEventListener('touchstart', handleGesture, true);
    window.addEventListener('keydown', handleGesture, true);
  }

  unlock() {
    if (typeof window === 'undefined') return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    if (!this.unlocked && this.ctx) {
      // Play a silent 1-sample buffer to reliably unlock iOS/Android WebKit audio
      try {
        const buf = this.ctx.createBuffer(1, 1, 22050);
        const src = this.ctx.createBufferSource();
        src.buffer = buf;
        src.connect(this.ctx.destination);
        src.start(0);
        this.unlocked = true;
      } catch {
        // ignore unlock edge cases
      }
    }
    return this.ctx;
  }

  _ensureContext() {
    if (this.muted) return null;
    return this.unlock();
  }

  _noiseBuffer(ctx, duration = 0.25) {
    const length = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i += 1) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  // ============================================================================
  // CORE 1980s ARCADE / FM-SYNTH CUES
  // ============================================================================

  // cardPlay: snappy high-pass noise flick + low synth click
  cardPlay() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // High-pass noise flick
    const noise = ctx.createBufferSource();
    noise.buffer = this._noiseBuffer(ctx, 0.055);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(2800, now);
    hp.frequency.exponentialRampToValueAtTime(5200, now + 0.045);

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.18, now + 0.006);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);

    noise.connect(hp);
    hp.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.055);

    // Low synth click
    const click = ctx.createOscillator();
    click.type = 'triangle';
    click.frequency.setValueAtTime(210, now);
    click.frequency.exponentialRampToValueAtTime(72, now + 0.04);

    const cGain = ctx.createGain();
    cGain.gain.setValueAtTime(0.18, now);
    cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);

    click.connect(cGain);
    cGain.connect(ctx.destination);
    click.start(now);
    click.stop(now + 0.05);
  }

  // lightHit (Jab, Crow Peck, Groin Kick, Sweep the Leg):
  // punchy square-wave thud (140Hz -> 45Hz pitch drop) + short white-noise slap
  lightHit() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Punchy square-wave thud (140Hz -> 45Hz)
    const sq = ctx.createOscillator();
    sq.type = 'square';
    sq.frequency.setValueAtTime(140, now);
    sq.frequency.exponentialRampToValueAtTime(45, now + 0.11);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(760, now);
    lp.frequency.exponentialRampToValueAtTime(220, now + 0.11);

    const sqGain = ctx.createGain();
    sqGain.gain.setValueAtTime(0.24, now);
    sqGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

    sq.connect(lp);
    lp.connect(sqGain);
    sqGain.connect(ctx.destination);
    sq.start(now);
    sq.stop(now + 0.13);

    // Short white-noise slap
    const noise = ctx.createBufferSource();
    noise.buffer = this._noiseBuffer(ctx, 0.07);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(2100, now);
    bp.frequency.exponentialRampToValueAtTime(780, now + 0.06);
    bp.Q.value = 1.1;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.001, now);
    nGain.gain.linearRampToValueAtTime(0.26, now + 0.005);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.065);

    noise.connect(bp);
    bp.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.07);
  }

  // heavyHit (Haymaker, Trolley Charge, Folding Chair):
  // deep sub-bass boom + metallic FM crunch
  heavyHit() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Deep sub-bass boom (120Hz -> 30Hz)
    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(120, now);
    sub.frequency.exponentialRampToValueAtTime(30, now + 0.34);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.38, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.38);

    // FM metallic crunch (modulator -> carrier)
    const mod = ctx.createOscillator();
    mod.type = 'square';
    mod.frequency.setValueAtTime(317, now);
    const modGain = ctx.createGain();
    modGain.gain.setValueAtTime(420, now);
    modGain.gain.exponentialRampToValueAtTime(30, now + 0.24);

    const car = ctx.createOscillator();
    car.type = 'sawtooth';
    car.frequency.setValueAtTime(490, now);
    car.frequency.exponentialRampToValueAtTime(160, now + 0.26);

    mod.connect(modGain);
    modGain.connect(car.frequency);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1450, now);
    bp.Q.value = 1.4;

    const cGain = ctx.createGain();
    cGain.gain.setValueAtTime(0.22, now);
    cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    car.connect(bp);
    bp.connect(cGain);
    cGain.connect(ctx.destination);
    mod.start(now);
    car.start(now);
    mod.stop(now + 0.29);
    car.stop(now + 0.29);

    // Wide crunch noise burst
    const noise = ctx.createBufferSource();
    noise.buffer = this._noiseBuffer(ctx, 0.22);
    const nBp = ctx.createBiquadFilter();
    nBp.type = 'bandpass';
    nBp.frequency.setValueAtTime(1800, now);
    nBp.frequency.exponentialRampToValueAtTime(480, now + 0.2);
    nBp.Q.value = 0.8;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.3, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);

    noise.connect(nBp);
    nBp.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.22);
  }

  // blockGain (Bob and Weave): rising dual-tone synth chime (330Hz -> 520Hz)
  blockGain() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const notes = [
      { freq: 330, delay: 0, dur: 0.14 },
      { freq: 520, delay: 0.065, dur: 0.22 },
    ];
    notes.forEach(({ freq, delay, dur }) => {
      const t = now + delay;
      const osc1 = ctx.createOscillator();
      osc1.type = 'triangle';
      osc1.frequency.setValueAtTime(freq, t);

      const osc2 = ctx.createOscillator();
      osc2.type = 'square';
      osc2.frequency.setValueAtTime(freq * 2, t);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2200, t);

      const g1 = ctx.createGain();
      g1.gain.setValueAtTime(0.001, t);
      g1.gain.linearRampToValueAtTime(0.16, t + 0.012);
      g1.gain.exponentialRampToValueAtTime(0.001, t + dur);

      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.001, t);
      g2.gain.linearRampToValueAtTime(0.055, t + 0.012);
      g2.gain.exponentialRampToValueAtTime(0.001, t + dur * 0.85);

      osc1.connect(g1);
      g1.connect(ctx.destination);
      osc2.connect(lp);
      lp.connect(g2);
      g2.connect(ctx.destination);

      osc1.start(t);
      osc2.start(t);
      osc1.stop(t + dur + 0.02);
      osc2.stop(t + dur + 0.02);
    });
  }

  // statusDebuff (Off-Balance, Weak, Muzzled, Slap of Disrespect): descending sawtooth warble
  statusDebuff() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(155, now + 0.28);

    // Warble LFO
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 24;
    const lfoGain = ctx.createGain();
    lfoGain.gain.setValueAtTime(34, now);
    lfoGain.gain.exponentialRampToValueAtTime(10, now + 0.26);
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1600, now);
    lp.frequency.exponentialRampToValueAtTime(420, now + 0.28);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.018);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(lp);
    lp.connect(gain);
    gain.connect(ctx.destination);

    lfo.start(now);
    osc.start(now);
    lfo.stop(now + 0.31);
    osc.stop(now + 0.31);
  }

  // waveAlert (1d3 Bodyguard / Commissioner Sterling wave change): urgent 3-note arcade siren sting
  waveAlert() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const notes = [659.25, 880.0, 1174.66]; // E5 -> A5 -> D6 urgent arcade siren sting
    notes.forEach((freq, i) => {
      const t = now + i * 0.095;
      const dur = i === 2 ? 0.26 : 0.085;

      const osc = ctx.createOscillator();
      osc.type = 'square';
      osc.frequency.setValueAtTime(freq, t);
      if (i === 2) {
        osc.frequency.linearRampToValueAtTime(freq * 1.04, t + 0.12);
        osc.frequency.linearRampToValueAtTime(freq, t + dur);
      }

      const saw = ctx.createOscillator();
      saw.type = 'sawtooth';
      saw.frequency.setValueAtTime(freq * 0.5, t);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(2600, t);

      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.14, t + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);

      osc.connect(lp);
      saw.connect(lp);
      lp.connect(g);
      g.connect(ctx.destination);

      osc.start(t);
      saw.start(t);
      osc.stop(t + dur + 0.02);
      saw.stop(t + dur + 0.02);
    });
  }

  // victory: classic 4-note arpeggiated 80s synth fanfare
  victory() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const notes = [523.25, 659.25, 783.99, 1046.5]; // C5 -> E5 -> G5 -> C6
    notes.forEach((freq, i) => {
      const t = now + i * 0.085;
      const dur = i === 3 ? 0.65 : 0.16;

      const lead = ctx.createOscillator();
      lead.type = i === 3 ? 'sawtooth' : 'square';
      lead.frequency.setValueAtTime(freq, t);

      const sub = ctx.createOscillator();
      sub.type = 'triangle';
      sub.frequency.setValueAtTime(freq * 0.5, t);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1800, t);
      lp.frequency.exponentialRampToValueAtTime(3400, t + 0.12);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.13, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + dur);

      lead.connect(lp);
      sub.connect(lp);
      lp.connect(gain);
      gain.connect(ctx.destination);

      lead.start(t);
      sub.start(t);
      lead.stop(t + dur + 0.03);
      sub.stop(t + dur + 0.03);
    });
  }

  // defeat: low descending brass-synth groan
  defeat() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const notes = [220.0, 196.0, 164.81, 110.0]; // A3 -> G3 -> E3 -> A2
    notes.forEach((freq, i) => {
      const t = now + i * 0.14;
      const dur = i === 3 ? 0.72 : 0.22;

      [-0.6, 0.6].forEach((detuneHz) => {
        const osc = ctx.createOscillator();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(freq + detuneHz, t);
        if (i === 3) {
          osc.frequency.exponentialRampToValueAtTime(freq * 0.84, t + dur);
        }

        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(640, t);
        lp.frequency.exponentialRampToValueAtTime(190, t + dur);

        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0.001, t);
        gain.gain.linearRampToValueAtTime(0.095, t + 0.025);
        gain.gain.exponentialRampToValueAtTime(0.0008, t + dur);

        osc.connect(lp);
        lp.connect(gain);
        gain.connect(ctx.destination);

        osc.start(t);
        osc.stop(t + dur + 0.03);
      });
    });
  }

  // ============================================================================
  // ADDITIONAL GAMEPLAY & TRAIT / RITUAL CUES
  // ============================================================================

  cardDraw(delay = 0) {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;

    const src = ctx.createBufferSource();
    src.buffer = this._noiseBuffer(ctx, 0.12);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.frequency.exponentialRampToValueAtTime(2800, now + 0.1);
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.1, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.11);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.12);
  }

  cardSelect() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.045);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.06, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  punchHit() {
    this.lightHit();
  }

  blockClang() {
    this.blockGain();
  }

  slapDisrespect() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const crack = ctx.createBufferSource();
    crack.buffer = this._noiseBuffer(ctx, 0.08);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(3400, now);
    bp.frequency.exponentialRampToValueAtTime(1150, now + 0.06);
    bp.Q.value = 1.1;

    const cGain = ctx.createGain();
    cGain.gain.setValueAtTime(0.001, now);
    cGain.gain.linearRampToValueAtTime(0.42, now + 0.004);
    cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

    crack.connect(bp);
    bp.connect(cGain);
    cGain.connect(ctx.destination);
    crack.start(now);
    crack.stop(now + 0.08);

    this.statusDebuff();
  }

  dirtyJab() {
    this.lightHit();
  }

  lowBlow() {
    this.lightHit();
    this.statusDebuff();
  }

  chairClang() {
    this.heavyHit();
  }

  trolleyCrash() {
    this.heavyHit();
  }

  counterPunch() {
    this.lightHit();
  }

  kebabFart() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.28);

    const lfo = ctx.createOscillator();
    lfo.frequency.value = 26;
    const lfoGain = ctx.createGain();
    lfoGain.gain.value = 18;
    lfo.connect(lfoGain);
    lfoGain.connect(osc.frequency);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(340, now);
    lp.frequency.exponentialRampToValueAtTime(140, now + 0.28);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(lp);
    lp.connect(gain);
    gain.connect(ctx.destination);

    lfo.start(now);
    osc.start(now);
    lfo.stop(now + 0.31);
    osc.stop(now + 0.31);
  }

  kneeCrack() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [0, 0.032].forEach((offset, idx) => {
      const t = now + offset;
      const src = ctx.createBufferSource();
      src.buffer = this._noiseBuffer(ctx, 0.028);

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(idx === 0 ? 1900 : 2650, t);
      bp.Q.value = 3.2;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.28, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.025);

      src.connect(bp);
      bp.connect(gain);
      gain.connect(ctx.destination);
      src.start(t);
      src.stop(t + 0.028);
    });
  }

  coinSteal() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [1318.5, 1760.0].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.065);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.12, now + i * 0.065);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.065 + 0.24);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.065);
      osc.stop(now + i * 0.065 + 0.26);
    });
  }

  squintClick() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(840, now + 0.05);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  distractWhoosh() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(980, now + 0.22);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.25);
  }

  poiseCrack() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1180, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.12);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.13, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.15);
  }

  poiseBreak() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(145, now);
    sub.frequency.exponentialRampToValueAtTime(32, now + 0.52);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.38, now);
    subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.56);

    sub.connect(subGain);
    subGain.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.58);

    const shatter = ctx.createBufferSource();
    shatter.buffer = this._noiseBuffer(ctx, 0.3);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(2200, now);
    const sGain = ctx.createGain();
    sGain.gain.setValueAtTime(0.18, now);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);

    shatter.connect(hp);
    hp.connect(sGain);
    sGain.connect(ctx.destination);
    shatter.start(now);
    shatter.stop(now + 0.3);
  }

  catchBreath() {
    this.blockGain();
  }

  enemyHit(blocked = false) {
    if (blocked) {
      this.blockGain();
    }
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(120, now);
    osc.frequency.exponentialRampToValueAtTime(38, now + 0.28);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 340;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(blocked ? 0.14 : 0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    osc.connect(lp);
    lp.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.32);
  }

  turnEnd() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(300, now);
    osc.frequency.exponentialRampToValueAtTime(180, now + 0.09);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.1, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.11);
  }

  dazzledSparkle() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [1046.5, 1318.5, 1567.98, 2093.0].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.045);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now + i * 0.045);
      gain.gain.linearRampToValueAtTime(0.09, now + i * 0.045 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.045 + 0.22);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.045);
      osc.stop(now + i * 0.045 + 0.24);
    });
  }

  enrageRoar() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const roar = ctx.createOscillator();
    roar.type = 'sawtooth';
    roar.frequency.setValueAtTime(72, now);
    roar.frequency.exponentialRampToValueAtTime(138, now + 0.22);
    roar.frequency.exponentialRampToValueAtTime(54, now + 0.65);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(280, now);
    lp.frequency.exponentialRampToValueAtTime(980, now + 0.2);
    lp.frequency.exponentialRampToValueAtTime(220, now + 0.65);

    const rGain = ctx.createGain();
    rGain.gain.setValueAtTime(0.001, now);
    rGain.gain.linearRampToValueAtTime(0.26, now + 0.06);
    rGain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);

    roar.connect(lp);
    lp.connect(rGain);
    rGain.connect(ctx.destination);
    roar.start(now);
    roar.stop(now + 0.7);
  }

  mixtapeHype() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      const t = now + i * 0.055;
      const osc = ctx.createOscillator();
      osc.type = i === 3 ? 'sawtooth' : 'square';
      osc.frequency.setValueAtTime(freq, t);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.setValueAtTime(1600, t);
      lp.frequency.exponentialRampToValueAtTime(3200, t + 0.14);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.095, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + (i === 3 ? 0.36 : 0.16));

      osc.connect(lp);
      lp.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + (i === 3 ? 0.38 : 0.18));
    });
  }

  preWorkoutCrash() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(640, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.24);
    osc.frequency.exponentialRampToValueAtTime(68, now + 0.56);

    const vibrato = ctx.createOscillator();
    vibrato.frequency.value = 34;
    const vibGain = ctx.createGain();
    vibGain.gain.setValueAtTime(38, now);
    vibGain.gain.exponentialRampToValueAtTime(6, now + 0.52);
    vibrato.connect(vibGain);
    vibGain.connect(osc.frequency);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(1800, now);
    lp.frequency.exponentialRampToValueAtTime(240, now + 0.54);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.58);

    osc.connect(lp);
    lp.connect(gain);
    gain.connect(ctx.destination);

    vibrato.start(now);
    osc.start(now);
    vibrato.stop(now + 0.6);
    osc.stop(now + 0.6);
  }

  ritualActivate() {
    this.blockGain();
  }
}

export const sfx = new ArcadeSynthEngine();
