// Phase 4: Tactile Mobile Haptics (Web Vibration API)
// Gracefully ignored on unsupported desktop/iOS browsers; persisted in localStorage.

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
      return navigator.vibrate(pattern);
    } catch {
      return false;
    }
  }

  // Card play / UI tap: crisp 12ms pulse
  tap() {
    return this._pulse(12);
  }

  cardPlay() {
    return this._pulse(12);
  }

  // Folding Chair / Trolley Charge impact: heavy [30, 20, 40]
  heavyProp() {
    return this._pulse([30, 20, 40]);
  }

  // Slap of Disrespect: sharp double-snap [15, 25, 15]
  slapDisrespect() {
    return this._pulse([15, 25, 15]);
  }

  // Poise Break Shatter: booming [50, 30, 80]
  poiseBreak() {
    return this._pulse([50, 30, 80]);
  }

  // Taking unblocked HP damage: rough [40, 20, 40]
  unblockedHit() {
    return this._pulse([40, 20, 40]);
  }
}

export const haptics = new HapticsEngine();
