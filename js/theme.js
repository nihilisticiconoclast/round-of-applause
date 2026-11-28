/*
 * Round of Applause: the theme tune. An original game-show theme in G major,
 * the key of the winner's fanfare, so the two belong together. Everything is
 * synthesised: brass from detuned saws through a swept filter, an octave
 * synth bass, and a drum machine with hand claps on the backbeat.
 *
 * ROA.Theme.render(ctx, dest, bars, t0) schedules a run of bars at once (for
 * an OfflineAudioContext); ROA.Theme.Player plays it live, looping the main
 * section after the intro.
 */
(function (root) {
  'use strict';

  var ROA = (root.ROA = root.ROA || {});

  var BPM = 132;
  var STEP = 60 / BPM / 4; // a sixteenth note
  var BAR = STEP * 16;

  var LETTER = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function hz(name) {
    var m = /^([A-G])([#b]?)(\d)$/.exec(name);
    var n = LETTER[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0) + 12 * (+m[3] + 1);
    return 440 * Math.pow(2, (n - 69) / 12);
  }

  // Brass-section voicings, kept close together so the chords move smoothly.
  var CHORDS = {
    G: ['G3', 'B3', 'D4', 'G4'],
    Bm: ['F#3', 'B3', 'D4', 'F#4'],
    C: ['G3', 'C4', 'E4', 'G4'],
    D: ['F#3', 'A3', 'D4', 'F#4'],
    Em: ['G3', 'B3', 'E4', 'G4'],
    Am: ['A3', 'C4', 'E4', 'A4'],
    D7: ['F#3', 'A3', 'C4', 'D4'],
    Eb: ['G3', 'Bb3', 'Eb4', 'G4'],
    F: ['A3', 'C4', 'F4', 'A4']
  };
  var ROOT = { G: 'G2', Bm: 'B1', C: 'C2', D: 'D2', Em: 'E2', Am: 'A1', D7: 'D2', Eb: 'Eb2', F: 'F2' };

  // ---------- the score: [step, length, note] in sixteenths ----------
  var INTRO = [
    {
      drums: 'intro1',
      hits: [[0, 3, 'G'], [3, 3, 'G'], [6, 6, 'G'], [12, 4, 'F']],
      lead: [[0, 3, 'B4'], [3, 3, 'B4'], [6, 6, 'D5'], [12, 4, 'C5']]
    },
    {
      drums: 'intro2',
      hits: [[0, 3, 'C'], [3, 3, 'C'], [6, 10, 'D']],
      lead: [[0, 3, 'E5'], [3, 3, 'E5'], [6, 10, 'F#5']]
    }
  ];

  // The hook: a figure stated, answered a third lower, then lifted.
  var A = [
    { chord: 'G', drums: 'A', crash: true, lead: [[0, 3, 'B4'], [3, 1, 'A4'], [4, 2, 'B4'], [6, 4, 'D5'], [10, 2, 'B4'], [12, 4, 'G4']] },
    { chord: 'Bm', drums: 'A', lead: [[0, 3, 'F#4'], [3, 1, 'E4'], [4, 2, 'F#4'], [6, 4, 'A4'], [10, 2, 'F#4'], [12, 4, 'D4']] },
    { chord: 'C', drums: 'A', lead: [[0, 2, 'E4'], [2, 2, 'G4'], [4, 4, 'C5'], [8, 2, 'B4'], [10, 2, 'C5'], [12, 4, 'E5']] },
    { chord: 'D', drums: 'A', open: true, lead: [[0, 6, 'D5'], [6, 2, 'C5'], [8, 4, 'A4'], [12, 2, 'F#4'], [14, 2, 'A4']] },
    { chord: 'Em', drums: 'A', lead: [[0, 3, 'B4'], [3, 1, 'A4'], [4, 2, 'B4'], [6, 4, 'E5'], [10, 2, 'D5'], [12, 4, 'B4']] },
    { chord: 'C', drums: 'A', lead: [[0, 3, 'C5'], [3, 1, 'B4'], [4, 2, 'C5'], [6, 4, 'G5'], [10, 2, 'E5'], [12, 4, 'C5']] },
    { chord: 'Am', drums: 'A', lead: [[0, 2, 'E5'], [2, 2, 'D5'], [4, 2, 'C5'], [6, 2, 'B4'], [8, 4, 'A4'], [12, 2, 'C5'], [14, 2, 'B4']] },
    { chord: 'D7', drums: 'A', open: true, lead: [[0, 6, 'A4'], [6, 2, 'D4'], [8, 2, 'F#4'], [10, 2, 'A4'], [12, 4, 'C5']] }
  ];

  // The lift: E flat and F climbing back home to G, then hits into the hook.
  var B = [
    { chord: 'Eb', drums: 'B', crash: true, swell: true, lead: [[0, 6, 'Bb4'], [6, 2, 'G4'], [8, 4, 'Bb4'], [12, 4, 'Eb5']] },
    { chord: 'F', drums: 'B', swell: true, lead: [[0, 6, 'C5'], [6, 2, 'A4'], [8, 4, 'C5'], [12, 4, 'F5']] },
    { chord: 'G', drums: 'B', crash: true, lead: [[0, 8, 'G5'], [8, 2, 'D5'], [10, 2, 'B4'], [12, 4, 'D5']] },
    {
      drums: 'fill',
      hits: [[0, 2, 'G'], [3, 1, 'G'], [6, 2, 'G'], [10, 6, 'D']],
      lead: [[0, 2, 'G5'], [3, 1, 'G5'], [6, 2, 'G5'], [10, 4, 'F#5']]
    }
  ];

  var END = {
    drums: 'end',
    hits: [[0, 2, 'G'], [3, 1, 'G'], [6, 10, 'G']],
    lead: [[0, 2, 'G5'], [3, 1, 'G5'], [6, 10, 'G5']]
  };

  // ---------- the instruments ----------
  function impulse(ctx, seconds) {
    var sr = ctx.sampleRate;
    var len = Math.floor(sr * seconds);
    var buf = ctx.createBuffer(2, len, sr);
    var pre = Math.floor(sr * 0.012);
    for (var c = 0; c < 2; c++) {
      var d = buf.getChannelData(c);
      for (var i = pre; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.8);
    }
    return buf;
  }

  function Engine(ctx, dest, opts) {
    opts = opts || {};
    this.ctx = ctx;
    this.parts = opts.parts || null; // e.g. ['lead'], for checking the balance
    this.master = ctx.createGain();
    this.master.gain.value = 0.7;
    var comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 8;
    comp.ratio.value = 3.5;
    comp.attack.value = 0.006;
    comp.release.value = 0.15;
    // The compressor adds its own make-up gain, so trim after it for headroom.
    var trim = ctx.createGain();
    trim.gain.value = 0.84;
    if (opts.dry) {
      this.master.connect(dest);
    } else {
      this.master.connect(comp);
      comp.connect(trim);
      trim.connect(dest);
    }
    this.verbIn = ctx.createGain();
    var verb = ctx.createConvolver();
    verb.buffer = impulse(ctx, 1.9);
    var ret = ctx.createGain();
    ret.gain.value = 0.55;
    this.verbIn.connect(verb);
    verb.connect(ret);
    ret.connect(this.master);
    var sr = ctx.sampleRate;
    this.noise = ctx.createBuffer(1, sr, sr);
    var nd = this.noise.getChannelData(0);
    for (var i = 0; i < nd.length; i++) nd[i] = Math.random() * 2 - 1;
  }

  Engine.prototype.out = function (node, pan, wet) {
    var ctx = this.ctx;
    var n = node;
    if (pan && ctx.createStereoPanner) {
      var p = ctx.createStereoPanner();
      p.pan.value = pan;
      node.connect(p);
      n = p;
    }
    n.connect(this.master);
    if (wet) {
      var s = ctx.createGain();
      s.gain.value = wet;
      n.connect(s);
      s.connect(this.verbIn);
    }
  };

  Engine.prototype.noiseSource = function (t, dur) {
    var src = this.ctx.createBufferSource();
    src.buffer = this.noise;
    src.loop = true;
    src.start(t, Math.random() * 0.9);
    src.stop(t + dur);
    return src;
  };

  // Brass: detuned saws, a filter that opens on the attack ("bwah"), a small
  // scoop up into pitch, and vibrato on held notes.
  Engine.prototype.brass = function (freq, t, dur, o) {
    var ctx = this.ctx;
    var attack = o.attack || 0.018;
    var peak = o.bright;
    var f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.Q.value = o.q || 2.4;
    f.frequency.setValueAtTime(Math.max(260, peak * 0.16), t);
    f.frequency.exponentialRampToValueAtTime(peak, t + Math.max(0.05, attack * 1.6));
    f.frequency.setTargetAtTime(peak * 0.55, t + Math.max(0.06, attack * 1.6), 0.18);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(o.gain, t + attack);
    g.gain.setTargetAtTime(o.gain * 0.8, t + attack + 0.01, 0.09);
    var end = t + Math.max(dur, attack + 0.02);
    g.gain.setTargetAtTime(0.0001, end, 0.045);
    var lfo = null;
    var depth = null;
    if (o.vibrato && dur > 0.38) {
      lfo = ctx.createOscillator();
      lfo.frequency.value = 5.6;
      depth = ctx.createGain();
      depth.gain.setValueAtTime(0, t);
      depth.gain.setValueAtTime(0, t + 0.24);
      depth.gain.linearRampToValueAtTime(11, t + 0.5);
      lfo.connect(depth);
      lfo.start(t);
      lfo.stop(end + 0.3);
    }
    o.detunes.forEach(function (d) {
      var osc = ctx.createOscillator();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      osc.detune.setValueAtTime(d - (o.scoop || 0), t);
      osc.detune.linearRampToValueAtTime(d, t + 0.045);
      if (depth) depth.connect(osc.detune);
      osc.connect(f);
      osc.start(t);
      osc.stop(end + 0.3);
    });
    f.connect(g);
    this.out(g, o.pan || 0, o.wet || 0);
  };

  var LEAD = { gain: 0.17, bright: 3400, detunes: [-9, 0, 9], scoop: 35, vibrato: true, wet: 0.22 };
  var STAB = { gain: 0.066, bright: 2300, detunes: [-11, 11], scoop: 18, wet: 0.3 };
  var SWELL = { gain: 0.062, bright: 1700, detunes: [-10, 10], attack: 0.32, wet: 0.36 };
  var HIT = { gain: 0.078, bright: 2900, detunes: [-11, 11], scoop: 22, wet: 0.32 };

  Engine.prototype.chord = function (name, t, dur, base) {
    var self = this;
    CHORDS[name].forEach(function (n, i) {
      var o = Object.create(base);
      o.pan = (i % 2 ? 0.3 : -0.3);
      self.brass(hz(n), t, dur, o);
    });
  };

  // Synth bass: saw and square through a resonant filter that snaps shut.
  Engine.prototype.bass = function (freq, t, dur) {
    var ctx = this.ctx;
    var f = ctx.createBiquadFilter();
    f.type = 'lowpass';
    f.Q.value = 7;
    f.frequency.setValueAtTime(1900, t);
    f.frequency.exponentialRampToValueAtTime(240, t + 0.13);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.15, t + 0.005);
    g.gain.setTargetAtTime(0.095, t + 0.01, 0.08);
    g.gain.setTargetAtTime(0.0001, t + dur, 0.025);
    ['sawtooth', 'square'].forEach(function (type, i) {
      var osc = ctx.createOscillator();
      osc.type = type;
      osc.frequency.value = freq;
      osc.detune.value = i ? -7 : 5;
      osc.connect(f);
      osc.start(t);
      osc.stop(t + dur + 0.2);
    });
    f.connect(g);
    this.out(g, 0, 0);
  };

  Engine.prototype.kick = function (t, v) {
    var ctx = this.ctx;
    var o = ctx.createOscillator();
    o.type = 'sine';
    o.frequency.setValueAtTime(165, t);
    o.frequency.exponentialRampToValueAtTime(47, t + 0.11);
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.95 * v, t + 0.003);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.42);
    o.connect(g);
    o.start(t);
    o.stop(t + 0.45);
    this.out(g, 0, 0.04);
    // the beater's click
    var n = this.noiseSource(t, 0.02);
    var hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 2500;
    var ng = ctx.createGain();
    ng.gain.setValueAtTime(0.18 * v, t);
    ng.gain.exponentialRampToValueAtTime(0.0001, t + 0.012);
    n.connect(hp);
    hp.connect(ng);
    this.out(ng, 0, 0);
  };

  // A drum-machine clap: three quick slaps, then a short tail.
  Engine.prototype.clap = function (t, v) {
    var ctx = this.ctx;
    var n = this.noiseSource(t, 0.3);
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 1150;
    bp.Q.value = 0.8;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    for (var k = 0; k < 3; k++) {
      var at = t + k * 0.0105;
      g.gain.setValueAtTime(0.55 * v, at);
      g.gain.exponentialRampToValueAtTime(0.06 * v, at + 0.0095);
    }
    g.gain.setValueAtTime(0.5 * v, t + 0.032);
    g.gain.setTargetAtTime(0.0001, t + 0.034, 0.045);
    n.connect(bp);
    bp.connect(g);
    this.out(g, -0.05, 0.28);
  };

  Engine.prototype.snare = function (t, v) {
    var ctx = this.ctx;
    var n = this.noiseSource(t, 0.25);
    var hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 1300;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.38 * v, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
    n.connect(hp);
    hp.connect(g);
    this.out(g, 0.05, 0.2);
    var o = ctx.createOscillator();
    o.type = 'triangle';
    o.frequency.setValueAtTime(205, t);
    o.frequency.exponentialRampToValueAtTime(165, t + 0.08);
    var og = ctx.createGain();
    og.gain.setValueAtTime(0.0001, t);
    og.gain.exponentialRampToValueAtTime(0.32 * v, t + 0.002);
    og.gain.exponentialRampToValueAtTime(0.0001, t + 0.09);
    o.connect(og);
    o.start(t);
    o.stop(t + 0.1);
    this.out(og, 0, 0.1);
  };

  Engine.prototype.hat = function (t, v, open) {
    var ctx = this.ctx;
    var len = open ? 0.26 : 0.045;
    var n = this.noiseSource(t, len + 0.05);
    var hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 7200;
    var bp = ctx.createBiquadFilter();
    bp.type = 'bandpass';
    bp.frequency.value = 10500;
    bp.Q.value = 0.6;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.16 * v, t + 0.002);
    g.gain.exponentialRampToValueAtTime(0.0001, t + len);
    n.connect(hp);
    hp.connect(bp);
    bp.connect(g);
    this.out(g, 0.28, 0.08);
  };

  Engine.prototype.crash = function (t, v) {
    var ctx = this.ctx;
    var n = this.noiseSource(t, 2);
    var hp = ctx.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 3600;
    var g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(0.2 * v, t + 0.004);
    g.gain.setTargetAtTime(0.0001, t + 0.01, 0.42);
    n.connect(hp);
    hp.connect(g);
    this.out(g, -0.2, 0.25);
  };

  // ---------- one bar ----------
  Engine.prototype.has = function (part) {
    return !this.parts || this.parts.indexOf(part) >= 0;
  };

  Engine.prototype.bar = function (bar, t) {
    var self = this;
    var at = function (step) { return t + step * STEP; };
    var lead = this.has('lead');
    var brass = this.has('brass');
    var bassOn = this.has('bass');
    var drums = this.has('drums');

    if (lead) {
      (bar.lead || []).forEach(function (n) {
        self.brass(hz(n[2]), at(n[0]), n[1] * STEP * 0.94, LEAD);
      });
    }

    if (bar.hits) {
      bar.hits.forEach(function (h) {
        if (brass) self.chord(h[2], at(h[0]), h[1] * STEP * 0.9, HIT);
        if (bassOn) self.bass(hz(ROOT[h[2]]), at(h[0]), Math.min(h[1], 4) * STEP * 0.9);
      });
    } else {
      if (brass) {
        if (bar.swell) self.chord(bar.chord, at(0), 15 * STEP, SWELL);
        else [2, 6, 10, 14].forEach(function (s) { self.chord(bar.chord, at(s), 1.6 * STEP, STAB); });
      }
      var low = hz(ROOT[bar.chord]);
      if (bassOn) for (var k = 0; k < 8; k++) self.bass(k % 2 ? low * 2 : low, at(k * 2), 1.7 * STEP);
    }

    if (!drums) return;
    var d = bar.drums;
    var s;
    if (d === 'A' || d === 'B') {
      if (bar.crash) self.crash(at(0), 1);
      [0, 4, 8, 12].forEach(function (x) { self.kick(at(x), 1); });
      self.clap(at(4), 1);
      self.clap(at(12), 1);
      if (d === 'B') {
        self.snare(at(4), 0.55);
        self.snare(at(12), 0.55);
      }
      for (s = 0; s < 16; s += d === 'B' ? 1 : 2) {
        if (s === 14 && bar.open) self.hat(at(s), 0.9, true);
        else self.hat(at(s), s % 4 === 2 ? 1 : s % 2 ? 0.35 : 0.55, false);
      }
    } else if (d === 'intro1') {
      self.crash(at(0), 1);
      [0, 3, 6, 12].forEach(function (x) { self.kick(at(x), 1); });
    } else if (d === 'intro2') {
      [0, 3, 6].forEach(function (x) { self.kick(at(x), 1); });
      for (s = 8; s < 16; s++) self.snare(at(s), 0.25 + 0.6 * ((s - 8) / 7));
    } else if (d === 'fill') {
      [0, 3, 6, 10].forEach(function (x) { self.kick(at(x), 1); });
      self.clap(at(6), 0.8);
      for (s = 12; s < 16; s++) self.snare(at(s), 0.45 + 0.4 * ((s - 12) / 3));
    } else if (d === 'end') {
      self.crash(at(0), 1);
      self.kick(at(0), 1);
      self.kick(at(3), 1);
      self.crash(at(6), 1.1);
      self.kick(at(6), 1);
    }
  };

  // Schedule a run of bars from t0, all at once.
  function render(ctx, dest, bars, t0, opts) {
    var e = new Engine(ctx, dest, opts);
    bars.forEach(function (bar, i) { e.bar(bar, t0 + i * BAR); });
    return bars.length * BAR;
  }

  // Live playback, scheduled a bar at a time a little ahead on the audio
  // clock: the intro (if asked for), then the hook and the lift on repeat.
  function Player(ctx, dest, opts) {
    this.ctx = ctx;
    this.dest = dest;
    this.level = opts && opts.level != null ? opts.level : 1;
    this.playing = false;
    this.timer = 0;
    this.fresh();
  }

  Player.prototype.fresh = function () {
    this.out = this.ctx.createGain();
    this.out.gain.value = this.level;
    this.out.connect(this.dest);
    this.engine = new Engine(this.ctx, this.out);
  };

  Player.prototype.start = function (withIntro) {
    if (this.playing) return;
    this.playing = true;
    var self = this;
    var loop = A.concat(B);
    var i = withIntro ? 0 : INTRO.length;
    var next = this.ctx.currentTime + 0.06;
    function tick() {
      while (next < self.ctx.currentTime + 0.3) {
        self.engine.bar(i < INTRO.length ? INTRO[i] : loop[(i - INTRO.length) % loop.length], next);
        next += BAR;
        i++;
      }
    }
    tick();
    this.timer = setInterval(tick, 50);
  };

  Player.prototype.stop = function (fade) {
    if (!this.playing) return;
    this.playing = false;
    clearInterval(this.timer);
    this.timer = 0;
    fade = fade || 0.3;
    var old = this.out;
    var t = this.ctx.currentTime;
    old.gain.cancelScheduledValues(t);
    old.gain.setValueAtTime(old.gain.value, t);
    old.gain.linearRampToValueAtTime(0, t + fade);
    // Notes already scheduled play out into the faded output; let them go
    // once they're done, and start afresh next time.
    setTimeout(function () { old.disconnect(); }, (fade + 2.5) * 1000);
    this.fresh();
  };

  ROA.Theme = {
    BPM: BPM,
    BAR: BAR,
    INTRO: INTRO,
    A: A,
    B: B,
    END: END,
    // Intro, the hook, the lift, the hook again, and the big finish.
    FULL: INTRO.concat(A, B, A, B.slice(0, 3), [END]),
    render: render,
    Player: Player
  };
})(typeof self !== 'undefined' ? self : this);
