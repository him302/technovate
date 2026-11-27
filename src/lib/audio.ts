"use client";

/**
 * PROCEDURAL SOUND ENGINE
 * -----------------------
 * Every sound is synthesised with the Web Audio API — spray hiss, siren,
 * motorcycle, ambience, whooshes. No audio files to download or license.
 *
 * Muted by default. The AudioContext is only created after the user turns
 * sound on (a user gesture), so nothing ever autoplays.
 *
 * Loops are "desired state": the director can ask for the siren while muted,
 * and if the user unmutes mid-scene the siren starts from there.
 */
import { site } from "@/data/site";

type LoopName = "ambience" | "siren" | "engine" | "spray" | "music";

interface Loop {
  stop: (fade?: number) => void;
  node?: { setLevel?: (v: number) => void; rev?: (to: number, dur: number) => void };
}

class SoundEngine {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private noise: AudioBuffer | null = null;
  private brown: AudioBuffer | null = null;
  private enabled = false;
  private desired = new Set<LoopName>();
  private loops = new Map<LoopName, Loop>();
  /** the visitor can mute just the music and keep the film's sound effects */
  private musicOn = true;

  setMusic(on: boolean) {
    this.musicOn = on;
    if (on) {
      if (this.desired.has("music")) this.startLoop("music");
    } else {
      const l = this.loops.get("music");
      if (l) {
        l.stop(0.6);
        this.loops.delete("music");
      }
    }
  }

  get isEnabled() {
    return this.enabled;
  }

  /**
   * Retry playback from inside a user gesture: resumes a suspended context and
   * restarts the music element if the browser refused to start it earlier.
   */
  unlock() {
    if (!this.enabled || !this.ctx) return;
    if (this.ctx.state === "suspended") this.ctx.resume().catch(() => undefined);
    const t = this.track;
    if (t && t.el.paused && this.loops.has("music")) t.el.play().catch(() => undefined);
  }

  /** Must be called from a user gesture the first time. */
  async setEnabled(on: boolean) {
    this.enabled = on;
    if (on) {
      if (!this.ctx) this.init();
      if (this.ctx!.state === "suspended") await this.ctx!.resume();
      this.master!.gain.cancelScheduledValues(this.ctx!.currentTime);
      this.master!.gain.setTargetAtTime(0.75, this.ctx!.currentTime, 0.15);
      this.desired.forEach((n) => this.startLoop(n));
    } else if (this.ctx && this.master) {
      this.master.gain.setTargetAtTime(0, this.ctx.currentTime, 0.08);
      this.loops.forEach((l) => l.stop(0.1));
      this.loops.clear();
    }
  }

  private init() {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    this.ctx = new AC();
    this.master = this.ctx.createGain();
    this.master.gain.value = 0;
    const comp = this.ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.ratio.value = 4;
    this.master.connect(comp).connect(this.ctx.destination);

    const len = this.ctx.sampleRate * 2;
    this.noise = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const d = this.noise.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;

    this.brown = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
    const b = this.brown.getChannelData(0);
    let last = 0;
    for (let i = 0; i < len; i++) {
      last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02;
      b[i] = last * 3.5;
    }
  }

  private ready() {
    return this.enabled && this.ctx && this.master;
  }

  private src(buf: AudioBuffer, loop = false) {
    const s = this.ctx!.createBufferSource();
    s.buffer = buf;
    s.loop = loop;
    return s;
  }

  /* ------------------------------ one-shots ------------------------------ */

  spray(duration = 0.7, level = 0.45) {
    if (!this.ready()) return;
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    // can rattle
    for (let i = 0; i < 3; i++) {
      const r = this.src(this.noise!);
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 2600;
      bp.Q.value = 6;
      const g = ctx.createGain();
      const at = t + i * 0.07;
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(0.5 * level, at + 0.005);
      g.gain.exponentialRampToValueAtTime(0.001, at + 0.05);
      r.connect(bp).connect(g).connect(this.master!);
      r.start(at, Math.random());
      r.stop(at + 0.06);
    }
    // hiss
    const s = this.src(this.noise!);
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 3200;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 7000;
    bp.Q.value = 0.7;
    const g = ctx.createGain();
    const st = t + 0.22;
    g.gain.setValueAtTime(0, st);
    g.gain.linearRampToValueAtTime(level, st + 0.04);
    g.gain.setValueAtTime(level, st + duration);
    g.gain.exponentialRampToValueAtTime(0.001, st + duration + 0.15);
    s.connect(hp).connect(bp).connect(g).connect(this.master!);
    s.start(st, Math.random());
    s.stop(st + duration + 0.2);
  }

  whoosh(level = 0.5) {
    if (!this.ready()) return;
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    const s = this.src(this.noise!);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 1.4;
    bp.frequency.setValueAtTime(300, t);
    bp.frequency.exponentialRampToValueAtTime(3200, t + 0.28);
    bp.frequency.exponentialRampToValueAtTime(220, t + 0.7);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(level, t + 0.25);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.75);
    s.connect(bp).connect(g).connect(this.master!);
    s.start(t, Math.random());
    s.stop(t + 0.8);
  }

  screech(level = 0.3) {
    if (!this.ready()) return;
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    const s = this.src(this.noise!);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 12;
    bp.frequency.setValueAtTime(1900, t);
    bp.frequency.linearRampToValueAtTime(1500, t + 0.7);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(level, t + 0.05);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.8);
    s.connect(bp).connect(g).connect(this.master!);
    s.start(t, Math.random());
    s.stop(t + 0.85);
  }

  /** Kick-start lever: metal clack + low compression thud. */
  clunk(level = 0.5) {
    if (!this.ready()) return;
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = "triangle";
    o.frequency.setValueAtTime(90, t);
    o.frequency.exponentialRampToValueAtTime(38, t + 0.18);
    const g = ctx.createGain();
    g.gain.setValueAtTime(level, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
    o.connect(g).connect(this.master!);
    o.start(t);
    o.stop(t + 0.24);
    const n = this.src(this.noise!);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 3200;
    bp.Q.value = 3;
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(level * 0.5, t);
    g2.gain.exponentialRampToValueAtTime(0.001, t + 0.05);
    n.connect(bp).connect(g2).connect(this.master!);
    n.start(t, Math.random());
    n.stop(t + 0.06);
  }

  /** UI tick for hovers. */
  blip(pitch = 1) {
    if (!this.ready()) return;
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = "triangle";
    o.frequency.setValueAtTime(880 * pitch, t);
    o.frequency.exponentialRampToValueAtTime(1320 * pitch, t + 0.05);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.06, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.08);
    o.connect(g).connect(this.master!);
    o.start(t);
    o.stop(t + 0.1);
  }

  /** Bass thump + paint slap for wipes and big clicks. */
  slap(level = 0.6) {
    if (!this.ready()) return;
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(40, t + 0.25);
    const g = ctx.createGain();
    g.gain.setValueAtTime(level, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.3);
    o.connect(g).connect(this.master!);
    o.start(t);
    o.stop(t + 0.32);
    const s = this.src(this.noise!);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 1400;
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(level * 0.6, t);
    g2.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    s.connect(lp).connect(g2).connect(this.master!);
    s.start(t, Math.random());
    s.stop(t + 0.14);
  }

  /* -------------------------------- loops -------------------------------- */

  want(name: LoopName, on: boolean) {
    if (on) {
      this.desired.add(name);
      if (this.ready() && !this.loops.has(name)) this.startLoop(name);
    } else {
      this.desired.delete(name);
      const l = this.loops.get(name);
      if (l) {
        l.stop(name === "engine" ? 1.2 : 0.6);
        this.loops.delete(name);
      }
    }
  }

  /** Engine revs (only while the engine loop runs). */
  rev(to: number, dur: number) {
    this.loops.get("engine")?.node?.rev?.(to, dur);
  }

  setLevel(name: LoopName, v: number) {
    this.loops.get(name)?.node?.setLevel?.(v);
  }

  stopAll() {
    this.desired.clear();
    this.loops.forEach((l) => l.stop(0.3));
    this.loops.clear();
  }

  private startLoop(name: LoopName) {
    if (!this.ready() || this.loops.has(name)) return;
    if (name === "music" && !this.musicOn) return;
    const loop =
      name === "ambience" ? this.ambience() : name === "siren" ? this.siren() : name === "spray" ? this.sprayLoop() : name === "music" ? this.music() : this.engine();
    this.loops.set(name, loop);
  }


  /* ------------------------- film one-shots ------------------------- */

  /** Shaking a spray can: the mixing ball clacking. */
  rattle(duration = 0.9, level = 0.5) {
    if (!this.ready()) return;
    const ctx = this.ctx!;
    const t0 = ctx.currentTime;
    const n = Math.floor(duration / 0.085);
    for (let i = 0; i < n; i++) {
      const at = t0 + i * 0.085 + Math.random() * 0.012;
      const r = this.src(this.noise!);
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 2300 + Math.random() * 900;
      bp.Q.value = 7;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0, at);
      g.gain.linearRampToValueAtTime(level, at + 0.004);
      g.gain.exponentialRampToValueAtTime(0.001, at + 0.045);
      r.connect(bp).connect(g).connect(this.master!);
      r.start(at, Math.random());
      r.stop(at + 0.05);
    }
  }

  /** An aluminium can hitting concrete and bouncing. */
  clink(level = 0.5) {
    if (!this.ready()) return;
    const ctx = this.ctx!;
    [0, 0.18, 0.31, 0.4].forEach((d, i) => {
      const at = ctx.currentTime + d;
      const k = level * (1 - i * 0.22);
      [1850, 2930, 4120].forEach((f, j) => {
        const o = ctx.createOscillator();
        o.type = "sine";
        o.frequency.value = f * (1 + Math.random() * 0.02);
        const g = ctx.createGain();
        g.gain.setValueAtTime(k * (0.25 - j * 0.06), at);
        g.gain.exponentialRampToValueAtTime(0.001, at + 0.22 - i * 0.03);
        o.connect(g).connect(this.master!);
        o.start(at);
        o.stop(at + 0.25);
      });
    });
  }

  /** A sneaker slapping wet concrete. */
  step(level = 0.35) {
    if (!this.ready()) return;
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    const s = this.src(this.noise!);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 900 + Math.random() * 500;
    bp.Q.value = 1.2;
    const g = ctx.createGain();
    g.gain.setValueAtTime(level, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
    s.connect(bp).connect(g).connect(this.master!);
    s.start(t, Math.random());
    s.stop(t + 0.14);
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(50, t + 0.08);
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(level * 0.8, t);
    g2.gain.exponentialRampToValueAtTime(0.001, t + 0.1);
    o.connect(g2).connect(this.master!);
    o.start(t);
    o.stop(t + 0.12);
  }

  /** Key turn: switch click, then the instrument whine as the needle sweeps. */
  ignition(level = 0.4) {
    if (!this.ready()) return;
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    const s = this.src(this.noise!);
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 3000;
    const g = ctx.createGain();
    g.gain.setValueAtTime(level, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
    s.connect(hp).connect(g).connect(this.master!);
    s.start(t);
    s.stop(t + 0.04);
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(600, t + 0.05);
    o.frequency.linearRampToValueAtTime(2400, t + 0.5);
    o.frequency.linearRampToValueAtTime(1200, t + 0.95);
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(0.0001, t + 0.05);
    g2.gain.linearRampToValueAtTime(level * 0.12, t + 0.2);
    g2.gain.exponentialRampToValueAtTime(0.0001, t + 1.0);
    o.connect(g2).connect(this.master!);
    o.start(t + 0.05);
    o.stop(t + 1.05);
  }

  /** Electric starter cranking a big single. */
  starter(duration = 0.5, level = 0.4) {
    if (!this.ready()) return;
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(48, t);
    o.frequency.linearRampToValueAtTime(70, t + duration);
    const am = ctx.createGain();
    am.gain.value = 0.5;
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 9;
    const lg = ctx.createGain();
    lg.gain.value = 0.5;
    lfo.connect(lg).connect(am.gain);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 900;
    const g = ctx.createGain();
    g.gain.setValueAtTime(level, t);
    g.gain.setValueAtTime(level, t + duration);
    g.gain.exponentialRampToValueAtTime(0.001, t + duration + 0.08);
    o.connect(am).connect(lp).connect(g).connect(this.master!);
    o.start(t);
    lfo.start(t);
    o.stop(t + duration + 0.1);
    lfo.stop(t + duration + 0.1);
  }

  /** Riser into the reveal. */
  riser(duration = 1.4, level = 0.35) {
    if (!this.ready()) return;
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    const s = this.src(this.noise!);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.Q.value = 2;
    bp.frequency.setValueAtTime(300, t);
    bp.frequency.exponentialRampToValueAtTime(6000, t + duration);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, t);
    g.gain.exponentialRampToValueAtTime(level, t + duration);
    g.gain.exponentialRampToValueAtTime(0.001, t + duration + 0.05);
    s.connect(bp).connect(g).connect(this.master!);
    s.start(t, Math.random());
    s.stop(t + duration + 0.1);
  }

  /** Police "whoop": the short yelp a patrol car gives — a rising then falling wail through a horn speaker. */
  whoop(level = 0.4, count = 2) {
    if (!this.ready()) return;
    const ctx = this.ctx!;
    const t0 = ctx.currentTime;
    for (let k = 0; k < count; k++) {
      const t = t0 + k * 0.42;
      const o = ctx.createOscillator();
      o.type = "sawtooth";
      o.frequency.setValueAtTime(520, t);
      o.frequency.exponentialRampToValueAtTime(1450, t + 0.16);
      o.frequency.exponentialRampToValueAtTime(700, t + 0.36);
      // horn-speaker colour: band-limited, a little distorted
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1300;
      bp.Q.value = 0.9;
      const sh = ctx.createWaveShaper();
      const curve = new Float32Array(256);
      for (let i = 0; i < 256; i++) {
        const x = (i / 255) * 2 - 1;
        curve[i] = Math.tanh(x * 2.4);
      }
      sh.curve = curve;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.001, t);
      g.gain.exponentialRampToValueAtTime(level, t + 0.03);
      g.gain.setValueAtTime(level, t + 0.28);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      o.connect(sh).connect(bp).connect(g).connect(this.master!);
      o.start(t);
      o.stop(t + 0.4);
    }
  }

  /** Dramatic hit for a reaction shot: low boom, a reversed-cymbal swell into a sharp crack. */
  stinger(level = 0.6) {
    if (!this.ready()) return;
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.type = "sine";
    o.frequency.setValueAtTime(110, t);
    o.frequency.exponentialRampToValueAtTime(38, t + 0.9);
    const g = ctx.createGain();
    g.gain.setValueAtTime(level, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 1.1);
    o.connect(g).connect(this.master!);
    o.start(t);
    o.stop(t + 1.2);
    // crack
    const s = this.src(this.noise!);
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 1800;
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(level * 0.7, t);
    g2.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
    s.connect(hp).connect(g2).connect(this.master!);
    s.start(t, Math.random());
    s.stop(t + 0.3);
    // dissonant tension stab
    for (const f of [233, 247, 370]) {
      const v = ctx.createOscillator();
      v.type = "triangle";
      v.frequency.value = f;
      const vg = ctx.createGain();
      vg.gain.setValueAtTime(level * 0.12, t);
      vg.gain.exponentialRampToValueAtTime(0.001, t + 0.9);
      v.connect(vg).connect(this.master!);
      v.start(t);
      v.stop(t + 1);
    }
  }

  /** The drop: sub boom + crash at the reveal. */
  drop(level = 0.8) {
    if (!this.ready()) return;
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    const o = ctx.createOscillator();
    o.frequency.setValueAtTime(90, t);
    o.frequency.exponentialRampToValueAtTime(32, t + 1.2);
    const g = ctx.createGain();
    g.gain.setValueAtTime(level, t);
    g.gain.exponentialRampToValueAtTime(0.001, t + 1.6);
    o.connect(g).connect(this.master!);
    o.start(t);
    o.stop(t + 1.7);
    const s = this.src(this.noise!);
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 5000;
    const g2 = ctx.createGain();
    g2.gain.setValueAtTime(level * 0.35, t);
    g2.gain.exponentialRampToValueAtTime(0.001, t + 1.4);
    s.connect(hp).connect(g2).connect(this.master!);
    s.start(t, Math.random());
    s.stop(t + 1.5);
  }

  /* ------------------------- film loops ------------------------- */

  private sprayLoop(): Loop {
    const ctx = this.ctx!;
    const out = ctx.createGain();
    out.gain.setValueAtTime(0, ctx.currentTime);
    out.gain.linearRampToValueAtTime(0.22, ctx.currentTime + 0.04);
    out.connect(this.master!);
    const n = this.src(this.noise!, true);
    const hp = ctx.createBiquadFilter();
    hp.type = "highpass";
    hp.frequency.value = 3000;
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 7200;
    bp.Q.value = 0.6;
    // the hiss breathes with the hand
    const lfo = ctx.createOscillator();
    lfo.frequency.value = 3.1;
    const lg = ctx.createGain();
    lg.gain.value = 0.06;
    lfo.connect(lg).connect(out.gain);
    n.connect(hp).connect(bp).connect(out);
    n.start();
    lfo.start();
    return { stop: (f) => this.fadeOut(out, [n, lfo], f ?? 0.08), node: { setLevel: (v) => out.gain.setTargetAtTime(0.22 * v, ctx.currentTime, 0.05) } };
  }

  /** A lazy 88 bpm boom-bap loop: kick, snare, swung hats, a minor bassline, vinyl crackle. */
  /* ---------------- licensed music track (site.music.src) ---------------- */

  private track: { el: HTMLAudioElement; out: GainNode; started: boolean } | null = null;
  /** the music file couldn't be loaded (e.g. not in this checkout): use the built-in beat */
  private trackFailed = false;

  private trackLoop(src: string): Loop {
    const ctx = this.ctx!;
    if (!this.track) {
      const el = new Audio(src);
      el.addEventListener("error", () => {
        this.trackFailed = true;
        // swap to the synthesised beat if the music was meant to be playing
        if (this.loops.has("music")) {
          this.loops.get("music")?.stop(0.1);
          this.loops.delete("music");
          this.startLoop("music");
        }
      }, { once: true });
      el.loop = true;
      el.preload = "auto";
      el.crossOrigin = "anonymous";
      const out = ctx.createGain();
      out.gain.value = 0;
      ctx.createMediaElementSource(el).connect(out).connect(this.master!);
      this.track = { el, out, started: false };
      if (process.env.NODE_ENV !== "production") (window as unknown as { __track: HTMLAudioElement }).__track = el;
    }
    const t = this.track;
    // every page load starts the track somewhere new; later toggles resume where it is
    const begin = () => {
      if (!t.started && Number.isFinite(t.el.duration) && t.el.duration > 30) {
        t.el.currentTime = Math.random() * (t.el.duration - 25);
      }
      t.started = true;
      t.el.play().catch(() => undefined);
    };
    if (t.el.readyState >= 1) begin();
    else t.el.addEventListener("loadedmetadata", begin, { once: true });
    t.out.gain.cancelScheduledValues(ctx.currentTime);
    t.out.gain.setTargetAtTime(0.55, ctx.currentTime, 0.8);
    return {
      stop: (f) => {
        t.out.gain.cancelScheduledValues(ctx.currentTime);
        t.out.gain.setTargetAtTime(0, ctx.currentTime, (f ?? 0.8) / 3);
        window.setTimeout(() => {
          if (!this.loops.has("music")) t.el.pause();
        }, (f ?? 0.8) * 1000 + 300);
      },
      node: { setLevel: (v) => t.out.gain.setTargetAtTime(0.55 * v, ctx.currentTime, 0.6) },
    };
  }

  private music(): Loop {
    if (site.music.src && !this.trackFailed) return this.trackLoop(site.music.src);
    const ctx = this.ctx!;
    const out = ctx.createGain();
    out.gain.setValueAtTime(0, ctx.currentTime);
    out.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 2);
    out.connect(this.master!);
    const bpm = 88;
    const step = 60 / bpm / 4;
    const kick = [0, 7, 10];
    const snare = [4, 12];
    const bass = [40, 0, 0, 0, 0, 0, 43, 0, 45, 0, 0, 0, 0, 0, 43, 0, 38, 0, 0, 0, 0, 0, 40, 0, 43, 0, 0, 0, 45, 0, 43, 0];
    let next = ctx.currentTime + 0.1;
    let idx = 0;
    const midi = (m: number) => 440 * Math.pow(2, (m - 69) / 12);
    const hit = (at: number, fn: (at: number) => void) => fn(at);
    const kickAt = (at: number) => {
      const o = ctx.createOscillator();
      o.frequency.setValueAtTime(120, at);
      o.frequency.exponentialRampToValueAtTime(42, at + 0.18);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.9, at);
      g.gain.exponentialRampToValueAtTime(0.001, at + 0.32);
      o.connect(g).connect(out);
      o.start(at);
      o.stop(at + 0.34);
    };
    const snareAt = (at: number) => {
      const s = this.src(this.noise!);
      const bp = ctx.createBiquadFilter();
      bp.type = "bandpass";
      bp.frequency.value = 1900;
      bp.Q.value = 0.8;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.5, at);
      g.gain.exponentialRampToValueAtTime(0.001, at + 0.2);
      s.connect(bp).connect(g).connect(out);
      s.start(at, Math.random());
      s.stop(at + 0.22);
      const o = ctx.createOscillator();
      o.frequency.setValueAtTime(220, at);
      const g2 = ctx.createGain();
      g2.gain.setValueAtTime(0.25, at);
      g2.gain.exponentialRampToValueAtTime(0.001, at + 0.1);
      o.connect(g2).connect(out);
      o.start(at);
      o.stop(at + 0.12);
    };
    const hatAt = (at: number, open: boolean) => {
      const s = this.src(this.noise!);
      const hp = ctx.createBiquadFilter();
      hp.type = "highpass";
      hp.frequency.value = 8000;
      const g = ctx.createGain();
      g.gain.setValueAtTime(open ? 0.12 : 0.08, at);
      g.gain.exponentialRampToValueAtTime(0.001, at + (open ? 0.16 : 0.04));
      s.connect(hp).connect(g).connect(out);
      s.start(at, Math.random());
      s.stop(at + 0.18);
    };
    const bassAt = (at: number, m: number) => {
      const o = ctx.createOscillator();
      o.type = "triangle";
      o.frequency.value = midi(m);
      const lp = ctx.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.value = 420;
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, at);
      g.gain.linearRampToValueAtTime(0.38, at + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, at + step * 5);
      o.connect(lp).connect(g).connect(out);
      o.start(at);
      o.stop(at + step * 5.2);
    };
    const crackle = this.src(this.noise!, true);
    const cbp = ctx.createBiquadFilter();
    cbp.type = "highpass";
    cbp.frequency.value = 6000;
    const cg = ctx.createGain();
    cg.gain.value = 0.012;
    crackle.connect(cbp).connect(cg).connect(out);
    crackle.start();
    const timer = window.setInterval(() => {
      while (next < ctx.currentTime + 0.2) {
        const s16 = idx % 16;
        const swing = s16 % 2 ? step * 0.18 : 0;
        const at = next + swing;
        if (kick.includes(s16)) hit(at, kickAt);
        if (snare.includes(s16)) hit(at, snareAt);
        if (s16 % 2 === 0) hatAt(at, s16 === 14);
        const b = bass[idx % 32];
        if (b) bassAt(at, b);
        idx++;
        next += step;
      }
    }, 40);
    return {
      stop: (f) => {
        window.clearInterval(timer);
        this.fadeOut(out, [crackle], f ?? 0.8);
      },
      node: { setLevel: (v) => out.gain.setTargetAtTime(0.5 * v, ctx.currentTime, 0.6) },
    };
  }

  private fadeOut(g: GainNode, stops: (AudioScheduledSourceNode)[], fade = 0.5) {
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    g.gain.cancelScheduledValues(t);
    g.gain.setValueAtTime(g.gain.value, t);
    g.gain.linearRampToValueAtTime(0, t + fade);
    stops.forEach((s) => {
      try {
        s.stop(t + fade + 0.05);
      } catch {
        /* already stopped */
      }
    });
  }

  private ambience(): Loop {
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    const out = ctx.createGain();
    out.gain.setValueAtTime(0, t);
    out.gain.linearRampToValueAtTime(0.32, t + 2);
    out.connect(this.master!);
    // city rumble
    const b = this.src(this.brown!, true);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 380;
    b.connect(lp).connect(out);
    b.start();
    // electrical hum of the street lamp
    const hum = ctx.createOscillator();
    hum.frequency.value = 50;
    const hg = ctx.createGain();
    hg.gain.value = 0.05;
    hum.connect(hg).connect(out);
    hum.start();
    // distant wind hiss
    const n = this.src(this.noise!, true);
    const bp = ctx.createBiquadFilter();
    bp.type = "bandpass";
    bp.frequency.value = 900;
    bp.Q.value = 0.4;
    const ng = ctx.createGain();
    ng.gain.value = 0.05;
    n.connect(bp).connect(ng).connect(out);
    n.start();
    return {
      stop: (f) => this.fadeOut(out, [b, hum, n], f),
      node: { setLevel: (v) => out.gain.setTargetAtTime(0.32 * v, ctx.currentTime, 0.3) },
    };
  }

  private siren(): Loop {
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    const out = ctx.createGain();
    out.gain.setValueAtTime(0, t);
    out.gain.linearRampToValueAtTime(0.16, t + 1.2);
    const pan = ctx.createStereoPanner();
    pan.pan.setValueAtTime(0.8, t);
    pan.pan.linearRampToValueAtTime(-0.2, t + 6);
    out.connect(pan).connect(this.master!);
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 2400;
    lp.connect(out);
    const oscs: OscillatorNode[] = [];
    // wail: two detuned oscillators swept by a slow LFO
    const lfo = ctx.createOscillator();
    lfo.type = "triangle";
    lfo.frequency.value = 0.42;
    const depth = ctx.createGain();
    depth.gain.value = 360;
    lfo.connect(depth);
    for (const [type, det] of [["sawtooth", 0], ["square", 7]] as const) {
      const o = ctx.createOscillator();
      o.type = type;
      o.frequency.value = 980;
      o.detune.value = det;
      depth.connect(o.frequency);
      const g = ctx.createGain();
      g.gain.value = type === "square" ? 0.35 : 0.5;
      o.connect(g).connect(lp);
      o.start();
      oscs.push(o);
    }
    lfo.start();
    return {
      stop: (f) => this.fadeOut(out, [...oscs, lfo], f),
      node: {
        setLevel: (v) => {
          out.gain.setTargetAtTime(0.2 * v, ctx.currentTime, 0.35);
          lp.frequency.setTargetAtTime(500 + 2400 * Math.min(1, v), ctx.currentTime, 0.35);
        },
      },
    };
  }

  private engine(): Loop {
    const ctx = this.ctx!;
    const t = ctx.currentTime;
    const out = ctx.createGain();
    out.gain.setValueAtTime(0, t);
    out.gain.linearRampToValueAtTime(0.22, t + 0.3);
    out.connect(this.master!);

    const shaper = ctx.createWaveShaper();
    const curve = new Float32Array(1024);
    for (let i = 0; i < 1024; i++) {
      const x = (i / 1023) * 2 - 1;
      curve[i] = Math.tanh(x * 3.2);
    }
    shaper.curve = curve;
    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.value = 520;
    shaper.connect(lp).connect(out);

    const base = ctx.createOscillator();
    base.type = "sawtooth";
    base.frequency.value = 34;
    const sub = ctx.createOscillator();
    sub.type = "square";
    sub.frequency.value = 17;
    // putt-putt: amplitude modulation at firing rate
    const am = ctx.createGain();
    am.gain.value = 0.35;
    const firing = ctx.createOscillator();
    firing.type = "square";
    firing.frequency.value = 12.5; // single-cylinder 'dug-dug'
    const fd = ctx.createGain();
    fd.gain.value = 0.65;
    firing.connect(fd).connect(am.gain);
    base.connect(am);
    sub.connect(am);
    am.connect(shaper);
    base.start();
    sub.start();
    firing.start();

    const rev = (to: number, dur: number) => {
      const now = ctx.currentTime;
      for (const [o, mul] of [[base, 1], [sub, 0.5], [firing, 0.37]] as const) {
        o.frequency.cancelScheduledValues(now);
        o.frequency.setValueAtTime(o.frequency.value, now);
        o.frequency.linearRampToValueAtTime(to * mul, now + dur);
      }
      lp.frequency.setTargetAtTime(500 + to * 14, now, dur / 3);
    };

    return {
      stop: (f) => this.fadeOut(out, [base, sub, firing], f),
      node: { rev, setLevel: (v) => out.gain.setTargetAtTime(0.22 * v, ctx.currentTime, 0.2) },
    };
  }
}

export const sound = new SoundEngine();
