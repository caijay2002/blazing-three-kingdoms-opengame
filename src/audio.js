// 烈火三国 — music and sound effects are synthesized with Web Audio; nothing is downloaded.

const SCENES = {
  title: {
    bpm: 56,
    bars: [
      { arp: [62, 69, 74, 69, 67, 74, 69, 62], mel: [[0, 81, 2], [3, 79, 1.5], [5, 77, 1.5], [7, 74, 1]], bass: 50 },
      { arp: [60, 67, 72, 67, 69, 72, 67, 60], mel: [[0, 76, 2], [3, 79, 1.5], [5, 81, 1.5]], bass: 48 },
      { arp: [58, 65, 70, 65, 67, 70, 65, 58], mel: [[0, 77, 2], [3, 74, 1.5], [5, 72, 1.5], [7, 74, 1]], bass: 46 },
      { arp: [55, 62, 67, 62, 64, 67, 62, 55], mel: [[0, 74, 3], [4, 69, 2], [7, 67, 1]], bass: 43 },
    ],
  },
  battle: {
    bpm: 92,
    bars: [
      { arp: [50, 57, 62, 57, 53, 57, 62, 57], mel: [[0, 69, 1], [2, 72, 1], [4, 74, 1.5], [6, 76, 1]], drums: [1, 0, 0, 2, 1, 0, 2, 0], bass: 50 },
      { arp: [48, 55, 60, 55, 52, 55, 60, 55], mel: [[0, 67, 1], [2, 69, 1], [4, 72, 1.5], [6, 74, 1]], drums: [1, 0, 2, 0, 1, 0, 2, 0], bass: 48 },
      { arp: [46, 53, 58, 53, 50, 53, 58, 53], mel: [[0, 65, 1], [2, 67, 1], [4, 69, 1.5], [6, 72, 1]], drums: [1, 0, 0, 2, 1, 0, 2, 0], bass: 46 },
      { arp: [53, 60, 65, 60, 57, 60, 65, 60], mel: [[0, 72, 1], [2, 74, 1], [4, 76, 2]], drums: [1, 0, 2, 0, 1, 2, 2, 0], bass: 53 },
    ],
  },
  boss: {
    bpm: 112,
    bars: [
      { arp: [45, 52, 57, 52, 48, 52, 57, 52], mel: [[0, 64, 1.5], [2, 67, 1], [4, 69, 1.5], [6, 72, 1]], drums: [1, 2, 0, 1, 2, 0, 1, 2], bass: 45, bell: 45 },
      { arp: [43, 50, 55, 50, 46, 50, 55, 50], mel: [[0, 62, 1.5], [2, 65, 1], [4, 67, 1.5], [6, 70, 1]], drums: [1, 2, 0, 1, 2, 0, 1, 2], bass: 43, bell: 43 },
      { arp: [41, 48, 53, 48, 44, 48, 53, 48], mel: [[0, 60, 1.5], [2, 64, 1], [4, 65, 1.5], [6, 67, 1]], drums: [1, 2, 0, 1, 2, 0, 1, 2], bass: 41, bell: 41 },
      { arp: [40, 47, 52, 47, 43, 47, 52, 47], mel: [[0, 62, 2], [4, 59, 2]], drums: [1, 2, 0, 1, 2, 0, 1, 2], bass: 40, bell: 40 },
    ],
  },
};

export function createAudioEngine() {
  let ac = null;
  let master = null;
  let musicBus = null;
  let sfxBus = null;
  let noise = null;
  let enabled = true;
  let paused = false;
  let scene = null;
  let barIndex = 0;
  let nextBarTime = 0;
  let timer = null;

  function frequency(midi) {
    return 440 * Math.pow(2, (midi - 69) / 12);
  }

  function ensure() {
    if (ac) return ac;
    try {
      const AudioCtor = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtor) return null;
      ac = new AudioCtor();
      master = ac.createGain();
      master.gain.value = enabled ? 0.9 : 0;
      const compressor = ac.createDynamicsCompressor();
      compressor.threshold.value = -18;
      compressor.knee.value = 18;
      compressor.ratio.value = 5;
      compressor.attack.value = 0.005;
      compressor.release.value = 0.2;
      master.connect(compressor);
      compressor.connect(ac.destination);
      musicBus = ac.createGain();
      musicBus.gain.value = 0.58;
      musicBus.connect(master);
      sfxBus = ac.createGain();
      sfxBus.gain.value = 0.62;
      sfxBus.connect(master);
      const length = Math.floor(ac.sampleRate * 1.2);
      noise = ac.createBuffer(1, length, ac.sampleRate);
      const data = noise.getChannelData(0);
      for (let i = 0; i < length; i++) data[i] = Math.random() * 2 - 1;
    } catch (error) {
      ac = null;
      master = null;
      musicBus = null;
      sfxBus = null;
      noise = null;
    }
    return ac;
  }

  function resumeContext() {
    if (!ac) return;
    if (ac.state === 'suspended') Promise.resolve(ac.resume()).catch(function () {});
  }

  function pluck(midi, when, duration, gain, bus) {
    if (!ac) return;
    try {
      const t = Math.max(when, ac.currentTime);
      const osc = ac.createOscillator();
      const g = ac.createGain();
      const filter = ac.createBiquadFilter();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(frequency(midi), t);
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2400, t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain, t + 0.012);
      g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      osc.connect(filter);
      filter.connect(g);
      g.connect(bus || musicBus);
      osc.start(t);
      osc.stop(t + duration + 0.06);
    } catch (error) {}
  }

  function flute(midi, when, duration, gain, bus) {
    if (!ac) return;
    try {
      const t = Math.max(when, ac.currentTime);
      const osc = ac.createOscillator();
      const g = ac.createGain();
      const lfo = ac.createOscillator();
      const lfoGain = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency(midi), t);
      lfo.frequency.value = 4.8;
      lfoGain.gain.value = 2.4;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain, t + 0.08);
      g.gain.setValueAtTime(gain * 0.9, t + duration * 0.62);
      g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      osc.connect(g);
      g.connect(bus || musicBus);
      lfo.start(t);
      osc.start(t);
      lfo.stop(t + duration + 0.08);
      osc.stop(t + duration + 0.08);
    } catch (error) {}
  }

  function bass(midi, when, gain) {
    if (!ac) return;
    try {
      const t = Math.max(when, ac.currentTime);
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(frequency(midi), t);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 1.6);
      osc.connect(g);
      g.connect(musicBus);
      osc.start(t);
      osc.stop(t + 1.7);
    } catch (error) {}
  }

  function drum(when, gain, pitch) {
    if (!ac) return;
    try {
      const t = Math.max(when, ac.currentTime);
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(pitch || 110, t);
      osc.frequency.exponentialRampToValueAtTime(42, t + 0.17);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain, t + 0.008);
      g.gain.exponentialRampToValueAtTime(0.0001, t + 0.3);
      osc.connect(g);
      g.connect(musicBus);
      osc.start(t);
      osc.stop(t + 0.34);
      noiseBurst(t, 0.09, gain * 0.25, 320, 'lowpass');
    } catch (error) {}
  }

  function noiseBurst(when, duration, gain, filterFrequency, filterType) {
    if (!ac || !noise) return;
    try {
      const t = Math.max(when, ac.currentTime);
      const src = ac.createBufferSource();
      src.buffer = noise;
      const g = ac.createGain();
      const filter = ac.createBiquadFilter();
      filter.type = filterType || 'bandpass';
      filter.frequency.setValueAtTime(filterFrequency || 1200, t);
      filter.Q.value = 0.8;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(gain, t + 0.006);
      g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      src.connect(filter);
      filter.connect(g);
      g.connect(sfxBus || master);
      src.start(t);
      src.stop(t + duration + 0.03);
    } catch (error) {}
  }

  function bell(midi, when, duration, gain, bus) {
    if (!ac) return;
    try {
      const t = Math.max(when, ac.currentTime);
      const f = frequency(midi);
      for (const mult of [1, 2.01, 3.02]) {
        const osc = ac.createOscillator();
        const g = ac.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(f * mult, t);
        g.gain.setValueAtTime(0.0001, t);
        g.gain.linearRampToValueAtTime(gain / mult, t + 0.006);
        g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
        osc.connect(g);
        g.connect(bus || musicBus);
        osc.start(t);
        osc.stop(t + duration + 0.05);
      }
    } catch (error) {}
  }

  function scheduleBar(bar, start, bpm) {
    if (!ac) return;
    const beat = 60 / bpm;
    const eighth = beat / 2;
    if (bar.bass) bass(bar.bass, start, 0.2);
    if (bar.bell) bell(bar.bell, start, 2.6, 0.13);
    if (bar.arp) {
      for (let i = 0; i < bar.arp.length; i++) {
        if (bar.arp[i] == null) continue;
        pluck(bar.arp[i], start + i * eighth, eighth * 2.4, 0.075);
      }
    }
    if (bar.mel) {
      for (const note of bar.mel) {
        flute(note[1], start + note[0] * eighth, note[2] * beat, 0.085);
        pluck(note[1] + 12, start + note[0] * eighth, eighth * 1.2, 0.035);
      }
    }
    if (bar.drums) {
      for (let i = 0; i < bar.drums.length; i++) {
        if (bar.drums[i] === 1) drum(start + i * eighth, 0.34, 108);
        else if (bar.drums[i] === 2) drum(start + i * eighth, 0.12, 190);
      }
    }
  }

  function scheduler() {
    if (!ac || !enabled || paused || !scene) return;
    const data = SCENES[scene];
    if (!data) return;
    const barDuration = (60 / data.bpm) * 4;
    if (nextBarTime < ac.currentTime - 1) nextBarTime = ac.currentTime + 0.1;
    let guard = 0;
    while (nextBarTime < ac.currentTime + 0.55 && guard < 8) {
      guard++;
      scheduleBar(data.bars[barIndex % data.bars.length], nextBarTime, data.bpm);
      barIndex++;
      nextBarTime += barDuration;
    }
  }

  function stopScheduler() {
    if (timer !== null) {
      clearInterval(timer);
      timer = null;
    }
  }

  function startScheduler() {
    stopScheduler();
    if (!ac || !enabled || paused || !scene) return;
    nextBarTime = ac.currentTime + 0.15;
    timer = setInterval(scheduler, 120);
    scheduler();
  }

  function unlock() {
    ensure();
    if (!ac) return;
    resumeContext();
    if (scene && enabled && !paused && timer === null) startScheduler();
  }

  function setScene(name) {
    const next = name && SCENES[name] ? name : null;
    if (next === scene && (next === null || timer !== null)) {
      if (next === null) stopScheduler();
      return;
    }
    scene = next;
    barIndex = 0;
    stopScheduler();
    if (scene && ac && enabled && !paused) startScheduler();
  }

  function setEnabled(value) {
    const next = value !== false;
    if (next === enabled) {
      if (next) unlock();
      return;
    }
    enabled = next;
    if (master && ac) {
      try { master.gain.setTargetAtTime(enabled ? 0.9 : 0, ac.currentTime, 0.03); } catch (error) {}
    }
    if (enabled) unlock();
    else stopScheduler();
  }

  function pause(value) {
    const next = !!value;
    if (next === paused) return;
    paused = next;
    if (next) {
      stopScheduler();
      if (ac && ac.state === 'running') Promise.resolve(ac.suspend()).catch(function () {});
    } else {
      ensure();
      resumeContext();
      if (scene && enabled) startScheduler();
    }
  }

  function sfx(name) {
    if (!enabled || paused) return;
    ensure();
    if (!ac) return;
    resumeContext();
    const t = ac.currentTime + 0.01;
    try {
      switch (name) {
        case 'select':
          pluck(81, t, 0.16, 0.16, sfxBus);
          break;
        case 'cursor':
          pluck(88, t, 0.05, 0.035, sfxBus);
          break;
        case 'click':
          pluck(84, t, 0.07, 0.09, sfxBus);
          break;
        case 'move':
          noiseBurst(t, 0.12, 0.1, 900);
          pluck(74, t, 0.14, 0.06, sfxBus);
          break;
        case 'attack':
          noiseBurst(t, 0.18, 0.28, 1500);
          drum(t, 0.2, 150);
          pluck(76, t, 0.2, 0.08, sfxBus);
          break;
        case 'heal':
          for (let i = 0; i < 3; i++) bell([74, 79, 86][i], t + i * 0.07, 0.6, 0.09, sfxBus);
          break;
        case 'kill':
          flute(64, t, 0.4, 0.06, sfxBus);
          flute(57, t + 0.14, 0.55, 0.05, sfxBus);
          noiseBurst(t, 0.22, 0.2, 220, 'lowpass');
          break;
        case 'shield':
          bell(90, t, 0.5, 0.07, sfxBus);
          noiseBurst(t, 0.22, 0.07, 2600, 'highpass');
          break;
        case 'turn':
          drum(t, 0.34, 92);
          bell(38, t + 0.02, 1.4, 0.12, sfxBus);
          break;
        case 'levelup':
          for (let i = 0; i < 4; i++) bell([74, 78, 81, 86][i], t + i * 0.08, 0.6, 0.08, sfxBus);
          break;
        case 'duel':
          drum(t, 0.5, 70);
          bell(45, t + 0.02, 2.0, 0.14, sfxBus);
          noiseBurst(t, 0.45, 0.18, 1400, 'highpass');
          pluck(69, t + 0.35, 0.5, 0.12, sfxBus);
          break;
        case 'win':
          [62, 66, 69, 74, 78, 81, 86].forEach(function (n, i) { pluck(n, t + i * 0.12, 0.8, 0.17, sfxBus); bell(n, t + i * 0.12, 1.0, 0.05, sfxBus); });
          break;
        case 'lose':
          [62, 57, 53, 48].forEach(function (n, i) { flute(n, t + i * 0.18, 0.8, 0.1, sfxBus); });
          noiseBurst(t, 0.8, 0.1, 180, 'lowpass');
          break;
        default:
          pluck(81, t, 0.1, 0.08, sfxBus);
      }
    } catch (error) {}
  }

  return {
    unlock: unlock,
    setScene: setScene,
    setEnabled: setEnabled,
    sfx: sfx,
    pause: pause,
    isEnabled: function () { return enabled; },
  };
}
