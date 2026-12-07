// The Keeper's Last Light — sound, synthesised with WebAudio. One job: small
// sounds for clicks, pickups, the fire's hush and the lamp's lighting. No
// audio files, no network; silence is the default until the player clicks.
export function createAudio() {
  let ctx = null;
  let muted = false;
  let fireNode = null;

  function ensure() {
    if (!ctx) {
      try {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        ctx = null;
      }
    }
    if (ctx && ctx.state === 'suspended') void ctx.resume();
    return ctx;
  }

  function tone(freq, dur, type = 'sine', gain = 0.08, when = 0) {
    const ac = ensure();
    if (!ac || muted) return;
    const osc = ac.createOscillator();
    const g = ac.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    g.gain.setValueAtTime(gain, ac.currentTime + when);
    g.gain.exponentialRampToValueAtTime(0.0001, ac.currentTime + when + dur);
    osc.connect(g).connect(ac.destination);
    osc.start(ac.currentTime + when);
    osc.stop(ac.currentTime + when + dur + 0.05);
  }

  return {
    unlock() { ensure(); },
    setMuted(value) { muted = value; },
    blip() { tone(660, 0.09, 'triangle', 0.05); },
    pickup() { tone(523, 0.12, 'sine', 0.07); tone(784, 0.16, 'sine', 0.06, 0.08); },
    unlockDoor() { tone(220, 0.15, 'square', 0.04); tone(330, 0.2, 'square', 0.04, 0.12); },
    pour() {
      const ac = ensure();
      if (!ac || muted) return;
      const buffer = ac.createBuffer(1, ac.sampleRate * 0.5, ac.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) * 0.12;
      const src = ac.createBufferSource();
      src.buffer = buffer;
      const filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 900;
      src.connect(filter).connect(ac.destination);
      src.start();
    },
    light() {
      tone(392, 0.3, 'sine', 0.08);
      tone(523, 0.4, 'sine', 0.08, 0.12);
      tone(659, 0.6, 'sine', 0.08, 0.24);
      tone(784, 0.9, 'sine', 0.07, 0.36);
    },
    startFire() {
      const ac = ensure();
      if (!ac || muted || fireNode) return;
      const buffer = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < data.length; i += 1) data[i] = (Math.random() * 2 - 1) * 0.06;
      const src = ac.createBufferSource();
      src.buffer = buffer;
      src.loop = true;
      const filter = ac.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 400;
      const g = ac.createGain();
      g.gain.value = 0.5;
      src.connect(filter).connect(g).connect(ac.destination);
      src.start();
      fireNode = src;
    },
  };
}
