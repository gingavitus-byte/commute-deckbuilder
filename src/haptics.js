// Android Mobile Haptics Engine (Web Vibration API — guarded safe no-op on unsupported browsers)
// Persisted in localStorage (defaults to enabled: true).

const HAPTICS_STORAGE_KEY = 'flex_bloodline_haptics_enabled';

class HapticsEngine {
  constructor() {
    this.enabled = true;
    try {
      const saved = localStorage.getItem(HAPTICS_STORAGE_KEY);
      if (saved === 'false') {
        this.enabled = false;
      }
    } catch {
      this.enabled = true;
    }
  }

  get supported() {
    return typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function';
  }

  setEnabled(value) {
    this.enabled = Boolean(value);
    try {
      localStorage.setItem(HAPTICS_STORAGE_KEY, String(this.enabled));
    } catch {
      // ignore storage quota errors
    }
    if (this.enabled) {
      this.tap();
    }
    return this.enabled;
  }

  toggle() {
    return this.setEnabled(!this.enabled);
  }

  _pulse(pattern) {
    if (!this.enabled || !this.supported) return false;
    try {
      return Boolean(navigator.vibrate?.(pattern));
    } catch {
      return false;
    }
  }

  // Card tap / play: [10]
  tap() {
    return this._pulse([10]);
  }

  cardPlay() {
    return this._pulse([10]);
  }

  // Light attack / Block: [20]
  lightAttack() {
    return this._pulse([20]);
  }

  block() {
    return this._pulse([20]);
  }

  slapDisrespect() {
    return this._pulse([20]);
  }

  // Heavy finisher / Exhaust card: [45, 25, 60]
  heavyFinisher() {
    return this._pulse([45, 25, 60]);
  }

  exhaustCard() {
    return this._pulse([45, 25, 60]);
  }

  heavyProp() {
    return this._pulse([45, 25, 60]);
  }

  poiseBreak() {
    return this._pulse([45, 25, 60]);
  }

  // Wave transition / Boss step-in: [30, 40, 30]
  waveAlert() {
    return this._pulse([30, 40, 30]);
  }

  // Taking enemy damage: [50]
  enemyDamage() {
    return this._pulse([50]);
  }

  unblockedHit() {
    return this._pulse([50]);
  }
}

export const haptics = new HapticsEngine();
