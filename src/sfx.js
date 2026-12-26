window.fx = (() => {
  let ctx, bus, noise, foot = 0;

  function enable(on) {
    try {
      if (!on) {
        // Disconnect pending sounds too, even if the user unmutes immediately.
        const old = bus;
        bus = null;
        if (old) old.disconnect();
        return;
      }
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      if (!ctx || ctx.state === 'closed') {
        ctx = new Audio();
        bus = noise = null;
      }
      if (ctx.state !== 'running') ctx.resume()?.catch(() => {});
      if (!bus) {
        bus = ctx.createGain();
        bus.connect(ctx.destination);
      }
    } catch { bus = null; }
  }

  function play(name) {
    if (!bus || ctx.state === 'closed') return;
    try {
      const t = ctx.currentTime;
      // A short pitched click or a filtered mechanical noise burst.
      function hit(type, a, b, length, volume, delay = 0) {
        const start = t + delay, end = start + length;
        const env = ctx.createGain();
        let source, sweep;
        if (type === 'noise') {
          if (!noise) {
            noise = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * 0.5), ctx.sampleRate);
            const data = noise.getChannelData(0);
            for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
          }
          source = ctx.createBufferSource();
          source.buffer = noise;
          const filter = ctx.createBiquadFilter();
          filter.type = 'bandpass';
          filter.Q.value = 1.7;
          source.connect(filter);
          filter.connect(env);
          sweep = filter.frequency;
        } else {
          source = ctx.createOscillator();
          source.type = type;
          source.connect(env);
          sweep = source.frequency;
        }
        sweep.setValueAtTime(a, start);
        sweep.exponentialRampToValueAtTime(b, end);
        env.gain.setValueAtTime(0, start);
        env.gain.linearRampToValueAtTime(volume, start + Math.min(0.012, length / 8));
        env.gain.exponentialRampToValueAtTime(0.0001, end);
        env.connect(bus);
        source.start(start);
        source.stop(end + 0.005);
      }
      switch (name) {
        case 'tap':    hit('triangle', 560, 280, 0.065, 0.065); break;
        case 'select': hit('sine', 470, 1040, 0.11, 0.075); break;
        case 'start':  hit('triangle', 175, 940, 0.23, 0.09); break;
        case 'step':
          foot ^= 1;
          hit('sine', 195 + foot * 24, 86, 0.083, 0.042);
          hit('noise', 1300, 510, 0.048, 0.053);
          break;
        case 'key':
          hit('sine', 1410, 1390, 0.27, 0.045);
          hit('sine', 2270, 2200, 0.13, 0.017);
          break;
        case 'pad':
          hit('noise', 880, 330, 0.09, 0.16);
          hit('triangle', 276, 105, 0.14, 0.09);
          break;
        case 'light':
          hit('noise', 3500, 1150, 0.056, 0.14);
          hit('noise', 2100, 1400, 0.045, 0.11, 0.047);
          break;
        case 'turn':   hit('noise', 600, 2300, 0.14, 0.085); break;
        case 'fail':   hit('triangle', 215, 85, 0.32, 0.12); break;
        case 'open':
          hit('noise', 2100, 240, 0.46, 0.17);
          hit('triangle', 115, 64, 0.38, 0.08);
          hit('noise', 700, 270, 0.085, 0.14, 0.31);
          break;
        case 'solved':
          hit('sine', 360, 1720, 0.38, 0.09);
          hit('noise', 1700, 5100, 0.46, 0.057);
          break;
        case 'reset': hit('sine', 790, 210, 0.16, 0.065); break;
        case 'log':   hit('sine', 820, 685, 0.057, 0.027); break;
      }
    } catch { /* Gameplay remains available if audio fails. */ }
  }

  return { enable, play };
})();
