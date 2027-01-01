// Procedural Web Audio API SFX synthesizer — 80s Street Brawler & Improvised Metal Props
// Zero external audio files.

const STORAGE_KEY = 'commute_deckbuilder_muted';

class SoundEngine {
  constructor() {
    this.ctx = null;
    this.muted = false;
    try {
      this.muted = localStorage.getItem(STORAGE_KEY) === 'true';
    } catch {
      this.muted = false;
    }
  }

  _ensureContext() {
    if (this.muted) return null;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return null;
    if (!this.ctx) {
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  setMuted(value) {
    this.muted = Boolean(value);
    try {
      localStorage.setItem(STORAGE_KEY, String(this.muted));
    } catch {
      // ignore storage errors
    }
    return this.muted;
  }

  toggleMute() {
    return this.setMuted(!this.muted);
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

  // Soft card deal whoosh
  cardDraw(delay = 0) {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime + delay;

    const src = ctx.createBufferSource();
    src.buffer = this._noiseBuffer(ctx, 0.14);

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1100, now);
    filter.frequency.exponentialRampToValueAtTime(2800, now + 0.11);
    filter.Q.value = 1.6;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.11, now + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.13);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    src.start(now);
    src.stop(now + 0.14);
  }

  // Crisp card select tap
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

  // Bare-knuckle boxing punch ("One-Two Jab" double tap or single counter-punch)
  punchHit(doubleTap = true) {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const hits = doubleTap ? [0, 0.09] : [0];

    hits.forEach((offset, idx) => {
      const now = ctx.currentTime + offset;
      // Snappy leather-knuckle slap
      const noise = ctx.createBufferSource();
      noise.buffer = this._noiseBuffer(ctx, 0.09);

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.setValueAtTime(idx === 0 ? 1500 : 1900, now);
      bp.frequency.exponentialRampToValueAtTime(420, now + 0.08);
      bp.Q.value = 1.2;

      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.001, now);
      nGain.gain.linearRampToValueAtTime(0.2, now + 0.008);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.085);

      noise.connect(bp);
      bp.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);
      noise.stop(now + 0.09);

      // Meaty boxing thud
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(idx === 0 ? 185 : 210, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.11);

      const oGain = ctx.createGain();
      oGain.gain.setValueAtTime(0.26, now);
      oGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);

      osc.connect(oGain);
      oGain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.13);
    });
  }

  // Crisp, snappy cartoon open-hand SLAP! ("Slap of Disrespect")
  slapDisrespect() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Razor-sharp whip transient crack (0–45ms)
    const crack = ctx.createBufferSource();
    crack.buffer = this._noiseBuffer(ctx, 0.085);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(3400, now);
    bp.frequency.exponentialRampToValueAtTime(1150, now + 0.06);
    bp.Q.value = 1.1;

    const cGain = ctx.createGain();
    cGain.gain.setValueAtTime(0.001, now);
    cGain.gain.linearRampToValueAtTime(0.45, now + 0.004);
    cGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    crack.connect(bp);
    bp.connect(cGain);
    cGain.connect(ctx.destination);
    crack.start(now);
    crack.stop(now + 0.085);

    // High-pitched skin-sting slap smack
    const sting = ctx.createBufferSource();
    sting.buffer = this._noiseBuffer(ctx, 0.05);
    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(2400, now);
    const sGain = ctx.createGain();
    sGain.gain.setValueAtTime(0.32, now);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.045);
    sting.connect(hp);
    hp.connect(sGain);
    sGain.connect(ctx.destination);
    sting.start(now);
    sting.stop(now + 0.05);

    // Short resonant cheek pop
    const pop = ctx.createOscillator();
    pop.type = 'triangle';
    pop.frequency.setValueAtTime(580, now);
    pop.frequency.exponentialRampToValueAtTime(150, now + 0.045);
    const pGain = ctx.createGain();
    pGain.gain.setValueAtTime(0.24, now);
    pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
    pop.connect(pGain);
    pGain.connect(ctx.destination);
    pop.start(now);
    pop.stop(now + 0.055);
  }

  // Sharp poke/jab for Throat Jab & The Crow Peck
  dirtyJab() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(760, now);
    osc.frequency.exponentialRampToValueAtTime(190, now + 0.08);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.24, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.1);

    this.punchHit(false);
  }

  // Comic descending BONK-OOOF for Low Blow
  lowBlow() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(290, now);
    osc.frequency.exponentialRampToValueAtTime(64, now + 0.34);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 620;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.26, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

    osc.connect(lp);
    lp.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.38);
  }

  // Subtle comical synth-fart SFX ("Dodgy Kebab" trait on 2-Energy cards)
  kebabFart() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(118, now);
    osc.frequency.exponentialRampToValueAtTime(72, now + 0.14);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.28);

    // Subtle flutter LFO for comical brassy buzz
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

  // Dry bone/joint crack SFX ("Bad Knees" trait on Block cards)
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

  // Coin clink chime ("Kleptomaniac" Gold steal)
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

  // Quick focus-click when squinting to unblur intent ("Forgot Their Glasses")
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

  // Playful cartoon rising "HUH?!" slide whistle for What's That Behind You?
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

  // Iconic steel Folding Chair metallic CLANG!
  chairClang() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Sharp metallic smack burst
    const noise = ctx.createBufferSource();
    noise.buffer = this._noiseBuffer(ctx, 0.22);

    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(2800, now);
    hp.Q.value = 0.9;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.28, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);

    noise.connect(hp);
    hp.connect(nGain);
    nGain.connect(ctx.destination);
    noise.start(now);
    noise.stop(now + 0.22);

    // Inharmonic steel-sheet ringing partials (classic wrestling folding chair clang!)
    const partials = [
      { f: 392, amp: 0.2, dur: 0.44, type: 'square' },
      { f: 618, amp: 0.16, dur: 0.42, type: 'triangle' },
      { f: 994, amp: 0.14, dur: 0.36, type: 'sawtooth' },
      { f: 1585, amp: 0.11, dur: 0.28, type: 'triangle' },
      { f: 2410, amp: 0.08, dur: 0.2, type: 'sine' },
    ];
    partials.forEach(({ f, amp, dur, type }) => {
      const osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.965, now + dur);

      const bp = ctx.createBiquadFilter();
      bp.type = 'bandpass';
      bp.frequency.value = f;
      bp.Q.value = 4.5;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(amp, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + dur);

      osc.connect(bp);
      bp.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + dur + 0.02);
    });

    // Heavy low impact punch beneath the clang
    const thump = ctx.createOscillator();
    thump.type = 'sine';
    thump.frequency.setValueAtTime(140, now);
    thump.frequency.exponentialRampToValueAtTime(42, now + 0.22);
    const tGain = ctx.createGain();
    tGain.gain.setValueAtTime(0.32, now);
    tGain.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
    thump.connect(tGain);
    tGain.connect(ctx.destination);
    thump.start(now);
    thump.stop(now + 0.25);
  }

  // Shopping Trolley rattle + massive metallic wire-frame CRASH-CLANG!
  trolleyCrash() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Quick wheel/wire rattle lead-in (3 short metallic clicks)
    [0, 0.045, 0.09].forEach((offset, i) => {
      const t = now + offset;
      const click = ctx.createOscillator();
      click.type = 'triangle';
      click.frequency.setValueAtTime(920 + i * 180, t);
      click.frequency.exponentialRampToValueAtTime(440, t + 0.035);
      const cGain = ctx.createGain();
      cGain.gain.setValueAtTime(0.11, t);
      cGain.gain.exponentialRampToValueAtTime(0.001, t + 0.04);
      click.connect(cGain);
      cGain.connect(ctx.destination);
      click.start(t);
      click.stop(t + 0.045);
    });

    // Main trolley slam + wire-basket crash at +0.11s
    const hit = now + 0.11;
    const crashNoise = ctx.createBufferSource();
    crashNoise.buffer = this._noiseBuffer(ctx, 0.36);

    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(1850, hit);
    bp.frequency.exponentialRampToValueAtTime(520, hit + 0.32);
    bp.Q.value = 0.7;

    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.32, hit);
    nGain.gain.exponentialRampToValueAtTime(0.001, hit + 0.34);

    crashNoise.connect(bp);
    bp.connect(nGain);
    nGain.connect(ctx.destination);
    crashNoise.start(hit);
    crashNoise.stop(hit + 0.36);

    // Wire-basket metallic ring partials
    [470, 745, 1180, 1890, 2760].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx % 2 === 0 ? 'sawtooth' : 'triangle';
      osc.frequency.setValueAtTime(freq, hit);
      osc.frequency.exponentialRampToValueAtTime(freq * 0.94, hit + 0.42);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.12 - idx * 0.015, hit);
      gain.gain.exponentialRampToValueAtTime(0.0008, hit + 0.4 - idx * 0.04);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(hit);
      osc.stop(hit + 0.44);
    });

    // Heavy trolley collision sub-boom
    const sub = ctx.createOscillator();
    sub.type = 'sine';
    sub.frequency.setValueAtTime(130, hit);
    sub.frequency.exponentialRampToValueAtTime(36, hit + 0.3);
    const sGain = ctx.createGain();
    sGain.gain.setValueAtTime(0.34, hit);
    sGain.gain.exponentialRampToValueAtTime(0.001, hit + 0.32);
    sub.connect(sGain);
    sGain.connect(ctx.destination);
    sub.start(hit);
    sub.stop(hit + 0.34);
  }

  // Cone Block / guard brace thud + metallic block clang
  blockClang() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const freqs = [310, 540, 880];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = idx === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, now);
      osc.frequency.exponentialRampToValueAtTime(f * 0.92, now + 0.2);

      const gain = ctx.createGain();
      const peak = idx === 0 ? 0.16 : idx === 1 ? 0.09 : 0.05;
      gain.gain.setValueAtTime(peak, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.2 - idx * 0.03);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.22);
    });
  }

  // Bob & Weave slip whoosh + counter-punch crack
  counterPunch() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    const whoosh = ctx.createBufferSource();
    whoosh.buffer = this._noiseBuffer(ctx, 0.09);
    const bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.setValueAtTime(600, now);
    bp.frequency.exponentialRampToValueAtTime(1800, now + 0.07);
    const wGain = ctx.createGain();
    wGain.gain.setValueAtTime(0.11, now);
    wGain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    whoosh.connect(bp);
    bp.connect(wGain);
    wGain.connect(ctx.destination);
    whoosh.start(now);
    whoosh.stop(now + 0.09);

    this.punchHit(false);
  }

  // Amber poise pip crack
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

  // Bassy Poise-shatter boom + shard shimmer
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

    const punch = ctx.createOscillator();
    punch.type = 'sawtooth';
    punch.frequency.setValueAtTime(220, now);
    punch.frequency.exponentialRampToValueAtTime(52, now + 0.34);

    const lp = ctx.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.setValueAtTime(900, now);
    lp.frequency.exponentialRampToValueAtTime(160, now + 0.35);

    const pGain = ctx.createGain();
    pGain.gain.setValueAtTime(0.22, now);
    pGain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

    punch.connect(lp);
    lp.connect(pGain);
    pGain.connect(ctx.destination);
    punch.start(now);
    punch.stop(now + 0.38);

    const shatter = ctx.createBufferSource();
    shatter.buffer = this._noiseBuffer(ctx, 0.32);

    const hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.setValueAtTime(2200, now);

    const sGain = ctx.createGain();
    sGain.gain.setValueAtTime(0.18, now);
    sGain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);

    shatter.connect(hp);
    hp.connect(sGain);
    sGain.connect(ctx.destination);
    shatter.start(now);
    shatter.stop(now + 0.32);

    [987, 1480].forEach((freq, i) => {
      const bell = ctx.createOscillator();
      bell.type = 'triangle';
      bell.frequency.setValueAtTime(freq, now + i * 0.03);
      const bGain = ctx.createGain();
      bGain.gain.setValueAtTime(0.08, now + i * 0.03);
      bGain.gain.exponentialRampToValueAtTime(0.0008, now + 0.45);
      bell.connect(bGain);
      bGain.connect(ctx.destination);
      bell.start(now + i * 0.03);
      bell.stop(now + 0.48);
    });
  }

  // Catch Your Breath energetic chime
  catchBreath() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [523.25, 659.25, 783.99].forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + idx * 0.055);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now + idx * 0.055);
      gain.gain.linearRampToValueAtTime(0.1, now + idx * 0.055 + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.055 + 0.28);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + idx * 0.055);
      osc.stop(now + idx * 0.055 + 0.3);
    });
  }

  // Enemy heavy hit on player
  enemyHit(blocked = false) {
    if (blocked) {
      this.blockClang();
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
    rGain.gain.linearRampToValueAtTime(0.28, now + 0.06);
    rGain.gain.exponentialRampToValueAtTime(0.001, now + 0.68);

    roar.connect(lp);
    lp.connect(rGain);
    rGain.connect(ctx.destination);
    roar.start(now);
    roar.stop(now + 0.7);

    [146.83, 220.0, 293.66].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + 0.08 + i * 0.03);

      const filt = ctx.createBiquadFilter();
      filt.type = 'lowpass';
      filt.frequency.value = 1100;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.09, now + 0.08 + i * 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.72);

      osc.connect(filt);
      filt.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + 0.08 + i * 0.03);
      osc.stop(now + 0.75);
    });
  }

  victory() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [293.66, 369.99, 440.0, 587.33].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + i * 0.07);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, now + i * 0.07);
      gain.gain.linearRampToValueAtTime(0.11, now + i * 0.07 + 0.04);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.07 + 0.85);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.9);
    });
  }

  defeat() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [220.0, 207.65, 164.81, 130.81].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, now + i * 0.12);

      const lp = ctx.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 460;

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.09, now + i * 0.12);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.12 + 0.65);

      osc.connect(lp);
      lp.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.12);
      osc.stop(now + i * 0.12 + 0.7);
    });
  }

  // 1980s synthwave cassette hype arpeggio ("Fresh 80s Mixtape" ritual)
  mixtapeHype() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Bright 80s keytar/synthwave rising triad: C5 -> E5 -> G5 -> C6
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

  // Comical descending caffeine-buzz power-down ("PRE-WORKOUT CRASH!" on Turn 3)
  preWorkoutCrash() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    // Jittery high synth screech dropping flat like a dying tape deck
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

  // Punchy 80s garage-gym power chord chime when priming a Pre-Fight Ritual
  ritualActivate() {
    const ctx = this._ensureContext();
    if (!ctx) return;
    const now = ctx.currentTime;

    [329.63, 493.88, 659.25].forEach((freq, i) => {
      const t = now + i * 0.04;
      const osc = ctx.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.11, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0008, t + 0.28);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + 0.3);
    });
  }
}

export const sfx = new SoundEngine();
