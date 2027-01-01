/* My Health Sport — V3.9 Sensory Engine (Web Audio micro-acoustics & haptics) */
(function () {
  'use strict';

  let actx = null;
  let cfg = {
    sounds: () => true,
    haptics: () => true
  };

  function configure(opts) {
    if (!opts) return;
    if (typeof opts.sounds === 'function') cfg.sounds = opts.sounds;
    if (typeof opts.haptics === 'function') cfg.haptics = opts.haptics;
  }

  function soundsOn() {
    try { return !!cfg.sounds(); } catch (e) { return true; }
  }

  function hapticsOn() {
    try { return !!cfg.haptics(); } catch (e) { return true; }
  }

  function init() {
    try {
      if (!actx) {
        const C = window.AudioContext || window.webkitAudioContext;
        if (C) actx = new C();
      }
      if (actx && actx.state === 'suspended' && typeof actx.resume === 'function') {
        actx.resume();
      }
    } catch (e) { /* ignore */ }
    return actx;
  }

  function haptic(pattern) {
    if (!hapticsOn()) return false;
    try {
      if (window.NATIVE && window.NATIVE.isNative && typeof window.NATIVE.haptic === 'function') {
        const heavy = Array.isArray(pattern) || Number(pattern) >= 28;
        if (window.NATIVE.haptic(heavy ? 'heavy' : 'tap')) return true;
      }
      if (typeof navigator !== 'undefined' && typeof navigator.vibrate === 'function') {
        navigator.vibrate(pattern);
        return true;
      }
    } catch (e) { /* ignore */ }
    return false;
  }

  function ensureContext() {
    if (!soundsOn()) return null;
    if (!actx) init();
    if (!actx) return null;
    try {
      if (actx.state === 'suspended' && typeof actx.resume === 'function') actx.resume();
    } catch (e) { /* ignore */ }
    return actx;
  }

  function destNode(ctx, cutoffHz) {
    if (cutoffHz && typeof ctx.createBiquadFilter === 'function') {
      const f = ctx.createBiquadFilter();
      f.type = 'lowpass';
      f.frequency.setValueAtTime(cutoffHz, ctx.currentTime);
      f.Q.setValueAtTime(0.7, ctx.currentTime);
      f.connect(ctx.destination);
      return f;
    }
    return ctx.destination;
  }

  function tone(ctx, target, opts) {
    const t0 = opts.at != null ? opts.at : ctx.currentTime;
    const dur = opts.dur || 0.12;
    const attack = opts.attack || 0.005;
    const peak = opts.gain || 0.15;
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = opts.type || 'sine';
    o.frequency.setValueAtTime(opts.freq, t0);
    if (opts.detune && o.detune && typeof o.detune.setValueAtTime === 'function') {
      o.detune.setValueAtTime(opts.detune, t0);
    }
    if (opts.toFreq != null) {
      o.frequency.exponentialRampToValueAtTime(Math.max(20, opts.toFreq), t0 + dur);
    }
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(Math.max(0.0002, peak), t0 + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    g.connect(target);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  }

  function tap() {
    haptic(6);
    const ctx = ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const out = destNode(ctx, 1800);
      tone(ctx, out, { freq: 260, toFreq: 95, dur: 0.022, attack: 0.002, gain: 0.055, type: 'sine', at: now });
    } catch (e) { /* ignore */ }
  }

  function tick(sec) {
    haptic(12);
    const ctx = ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const base = sec === 1 ? 987.77 : 783.99;
      const out = destNode(ctx, 2600);
      tone(ctx, out, { freq: base, dur: 0.115, attack: 0.006, gain: 0.16, type: 'sine', at: now });
      tone(ctx, out, { freq: base * 2, dur: 0.08, attack: 0.006, gain: 0.032, type: 'triangle', at: now });
    } catch (e) { /* ignore */ }
  }

  function work() {
    haptic([20, 30, 32]);
    const ctx = ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const out = destNode(ctx, 2400);
      tone(ctx, out, { freq: 587.33, dur: 0.19, attack: 0.005, gain: 0.2, type: 'sine', at: now });
      tone(ctx, out, { freq: 587.33, dur: 0.14, attack: 0.006, gain: 0.045, type: 'triangle', at: now });
      tone(ctx, out, { freq: 880, dur: 0.19, attack: 0.005, gain: 0.2, type: 'sine', at: now + 0.055 });
      tone(ctx, out, { freq: 880, dur: 0.14, attack: 0.006, gain: 0.045, type: 'triangle', at: now + 0.055 });
    } catch (e) { /* ignore */ }
  }

  function rest() {
    haptic(16);
    const ctx = ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const out = destNode(ctx, 2200);
      tone(ctx, out, { freq: 659.25, dur: 0.21, attack: 0.008, gain: 0.15, type: 'sine', at: now });
      tone(ctx, out, { freq: 440, dur: 0.21, attack: 0.008, gain: 0.15, type: 'sine', at: now + 0.065 });
    } catch (e) { /* ignore */ }
  }

  function success() {
    haptic([12, 35, 22]);
    const ctx = ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const out = destNode(ctx, 3200);
      [523.25, 783.99, 1046.5].forEach((freq, i) => {
        tone(ctx, out, { freq, dur: 0.18, attack: 0.005, gain: 0.14, type: 'sine', at: now + i * 0.045 });
      });
    } catch (e) { /* ignore */ }
  }

  function poke() {
    haptic(10);
    const ctx = ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const out = destNode(ctx, 2800);
      tone(ctx, out, { freq: 740, dur: 0.095, attack: 0.004, gain: 0.13, type: 'sine', at: now });
      tone(ctx, out, { freq: 1046.5, dur: 0.115, attack: 0.004, gain: 0.13, type: 'sine', at: now + 0.07 });
    } catch (e) { /* ignore */ }
  }

  function fanfare() {
    haptic([22, 40, 22, 40, 55]);
    const ctx = ensureContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const out = destNode(ctx, 3000);
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const at = now + i * 0.115;
        tone(ctx, out, { freq, detune: -3, dur: 0.32, attack: 0.008, gain: 0.11, type: 'sine', at });
        tone(ctx, out, { freq, detune: 3, dur: 0.32, attack: 0.008, gain: 0.09, type: 'sine', at });
      });
    } catch (e) { /* ignore */ }
  }

  const unlockAudio = () => {
    const ctx = init();
    if (ctx && ctx.state === 'running') {
      ['pointerdown', 'touchstart', 'click'].forEach((ev) => document.removeEventListener(ev, unlockAudio, true));
    }
  };
  ['pointerdown', 'touchstart', 'click'].forEach((ev) => document.addEventListener(ev, unlockAudio, { passive: true, capture: true }));

  window.SFX = { configure, init, haptic, tap, tick, work, rest, success, poke, fanfare };
})();
