/* ==========================================================================
   WEB AUDIO ENGINE — ÂM VANG SÓC BOM BO
   Synthesizes:
   1. Bộ 6 Chiêng Bằng S'tiêng (metallic bronze inharmonic partials + shimmer)
   2. Nhịp chày giã gạo "cắc cùm cum" (wood-on-rim & hollow hardwood mortar)
   Zero external audio files needed — instant playback on click.
   ========================================================================== */

(function () {
  let audioCtx = null;
  let activeTimers = [];

  function getCtx() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      if (!AudioContextClass) return null;
      audioCtx = new AudioContextClass();
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume();
    }
    return audioCtx;
  }

  function stopAllSequences() {
    activeTimers.forEach((id) => clearTimeout(id));
    activeTimers = [];
  }

  // 6 graduated flat bronze gongs of S'tiêng (Chiêng Mẹ -> Chiêng Út)
  const GONG_SCALE = [
    { name: 'Chiêng Mẹ', note: 'Mi trầm', freq: 164.81, size: 68 },
    { name: 'Chiêng Cha', note: 'Sol trầm', freq: 196.0, size: 62 },
    { name: 'Chiêng Chị', note: 'La trung', freq: 220.0, size: 57 },
    { name: 'Chiêng Anh', note: 'Đô trung', freq: 261.63, size: 52 },
    { name: 'Chiêng Em', note: 'Rê cao', freq: 293.66, size: 47 },
    { name: 'Chiêng Út', note: 'Mi cao', freq: 329.63, size: 42 }
  ];

  function playGong(index, damped = false) {
    const ctx = getCtx();
    if (!ctx) return;

    const gong = GONG_SCALE[index] || GONG_SCALE[0];
    const now = ctx.currentTime;
    const duration = damped ? 0.65 : 2.9;

    const master = ctx.createGain();
    master.gain.setValueAtTime(0.001, now);
    master.gain.linearRampToValueAtTime(0.36, now + 0.015);
    master.gain.exponentialRampToValueAtTime(0.0008, now + duration);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.frequency.exponentialRampToValueAtTime(damped ? 600 : 880, now + duration);

    master.connect(filter);
    filter.connect(ctx.destination);

    // Bronze flat gong inharmonic partials
    const partials = [
      { ratio: 1.0, amp: 1.0, type: 'sine', decay: 1.0 },
      { ratio: 1.008, amp: 0.42, type: 'sine', decay: 0.95 }, // warm shimmer beat
      { ratio: 2.03, amp: 0.48, type: 'triangle', decay: 0.7 },
      { ratio: 2.89, amp: 0.28, type: 'sine', decay: 0.55 },
      { ratio: 4.14, amp: 0.16, type: 'sine', decay: 0.38 },
      { ratio: 5.37, amp: 0.09, type: 'sine', decay: 0.24 }
    ];

    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = p.type;
      osc.frequency.setValueAtTime(gong.freq * p.ratio, now);
      // Slight downward pitch settle on impact
      osc.frequency.exponentialRampToValueAtTime(gong.freq * p.ratio * 0.992, now + 0.35);

      g.gain.setValueAtTime(p.amp, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + duration * p.decay);

      osc.connect(g);
      g.connect(master);
      osc.start(now);
      osc.stop(now + duration + 0.05);
    });

    // Soft padded mallet thump
    const malletOsc = ctx.createOscillator();
    const malletGain = ctx.createGain();
    malletOsc.type = 'sine';
    malletOsc.frequency.setValueAtTime(gong.freq * 0.72, now);
    malletOsc.frequency.exponentialRampToValueAtTime(55, now + 0.08);
    malletGain.gain.setValueAtTime(0.28, now);
    malletGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    malletOsc.connect(malletGain);
    malletGain.connect(ctx.destination);
    malletOsc.start(now);
    malletOsc.stop(now + 0.1);
  }

  function playGongEnsemble(onHit, onComplete) {
    stopAllSequences();
    // Traditional interlocking 6-gong festive ostinato ("Mừng Lúa Mới")
    const sequence = [
      { t: 0, idx: 0, damped: false },
      { t: 320, idx: 2, damped: true },
      { t: 540, idx: 3, damped: false },
      { t: 820, idx: 1, damped: false },
      { t: 1080, idx: 4, damped: true },
      { t: 1320, idx: 5, damped: false },
      { t: 1620, idx: 0, damped: false },
      { t: 1920, idx: 3, damped: true },
      { t: 2150, idx: 2, damped: false },
      { t: 2420, idx: 4, damped: false },
      { t: 2680, idx: 5, damped: true },
      { t: 2920, idx: 1, damped: false },
      { t: 3220, idx: 0, damped: false },
      { t: 3480, idx: 2, damped: false },
      { t: 3740, idx: 3, damped: false },
      { t: 4000, idx: 5, damped: false }
    ];

    sequence.forEach((step) => {
      const id = setTimeout(() => {
        playGong(step.idx, step.damped);
        if (onHit) onHit(step.idx);
      }, step.t);
      activeTimers.push(id);
    });

    const endId = setTimeout(() => {
      if (onComplete) onComplete();
    }, 4700);
    activeTimers.push(endId);
  }

  // Pestle & wooden mortar sound synthesizer ("cắc — cùm — cum")
  function playPestle(kind) {
    const ctx = getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;

    if (kind === 'cac') {
      // Crisp hardwood pestle tapping mortar rim ("Cắc")
      const osc = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(980, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.055);

      osc2.type = 'sine';
      osc2.frequency.setValueAtTime(1740, now);
      osc2.frequency.exponentialRampToValueAtTime(760, now + 0.04);

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(1150, now);
      filter.Q.setValueAtTime(2.6, now);

      gain.gain.setValueAtTime(0.45, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.095);

      osc.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      osc2.start(now);
      osc.stop(now + 0.11);
      osc2.stop(now + 0.11);
    } else {
      // Deep hollow log mortar thump ("Cùm" or "Cum")
      const isDeep = kind === 'cum';
      const baseFreq = isDeep ? 142 : 178;
      const endFreq = isDeep ? 64 : 86;

      const osc = ctx.createOscillator();
      const bodyOsc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(baseFreq, now);
      osc.frequency.exponentialRampToValueAtTime(endFreq, now + 0.16);

      bodyOsc.type = 'triangle';
      bodyOsc.frequency.setValueAtTime(baseFreq * 2.15, now);
      bodyOsc.frequency.exponentialRampToValueAtTime(endFreq * 1.9, now + 0.1);

      gain.gain.setValueAtTime(0.55, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + (isDeep ? 0.26 : 0.21));

      osc.connect(gain);
      bodyOsc.connect(gain);
      gain.connect(ctx.destination);

      osc.start(now);
      bodyOsc.start(now);
      osc.stop(now + 0.28);
      bodyOsc.stop(now + 0.28);

      // Subtle dry rice husk crunch burst
      const bufferSize = Math.floor(ctx.sampleRate * 0.06);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.35));
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const nFilter = ctx.createBiquadFilter();
      nFilter.type = 'bandpass';
      nFilter.frequency.setValueAtTime(2200, now);
      const nGain = ctx.createGain();
      nGain.gain.setValueAtTime(0.14, now);
      nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
      noise.connect(nFilter);
      nFilter.connect(nGain);
      nGain.connect(ctx.destination);
      noise.start(now);
    }
  }

  function playBomBoRhythm(onHit, onComplete) {
    stopAllSequences();
    // Classic "Cắc - Cùm - Cum | Cắc - Cùm - Cum" Sóc Bom Bo pounding cadence
    const pattern = [
      { t: 0, kind: 'cac' },
      { t: 240, kind: 'cum' },
      { t: 500, kind: 'cum2' },
      { t: 880, kind: 'cac' },
      { t: 1120, kind: 'cum' },
      { t: 1380, kind: 'cum2' },
      { t: 1760, kind: 'cac' },
      { t: 1960, kind: 'cac' },
      { t: 2200, kind: 'cum' },
      { t: 2460, kind: 'cum2' },
      { t: 2820, kind: 'cac' },
      { t: 3060, kind: 'cum' },
      { t: 3320, kind: 'cum2' }
    ];

    pattern.forEach((step) => {
      const id = setTimeout(() => {
        playPestle(step.kind);
        if (onHit) onHit(step.kind);
      }, step.t);
      activeTimers.push(id);
    });

    const endId = setTimeout(() => {
      if (onComplete) onComplete();
    }, 3900);
    activeTimers.push(endId);
  }

  window.BOMBO_AUDIO = {
    GONG_SCALE,
    playGong,
    playGongEnsemble,
    playPestle,
    playBomBoRhythm,
    stopAllSequences
  };
})();

