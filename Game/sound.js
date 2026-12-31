/* The audio context is created and resumed only by a user gesture. */
const TideSound = (() => {
  const effects = {
    tap:    [0, .39, .67, 1.35], bolt: [.41, 1.08, .65, 1],
    open:   [1.55, .84, .86, .72], page: [4.35, .47, .36, 1.65],
    slam:   [0, .39, .95, .67], knock: [2.4, 1.82, .75, .88],
    radio:  [4.25, 1.24, .51, 1], turn: [4.36, .39, .54, 1.18],
    scrape: [4.84, .49, .35, .72], pin: [.41, .34, .37, 1.35],
  };
  let ctx, bus, rain, tone, tracks, enabled = false, volume = 0, hz = 3200;
  function load(url) {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      xhr.open('GET', url);
      xhr.responseType = 'arraybuffer';
      xhr.onload = () => ctx.decodeAudioData(xhr.response, resolve, reject);
      xhr.onerror = reject;
      xhr.send();
    });
  }
  function unlock(on) {
    enabled = on;
    if (!on && !ctx) return;
    try {
      if (!ctx) {
        ctx = new (window.AudioContext || window.webkitAudioContext)();
        bus = ctx.createGain();
        bus.connect(ctx.destination);
        tone = ctx.createBiquadFilter();
        tone.type = 'lowpass';
        rain = ctx.createGain();
        rain.connect(tone).connect(bus);
        rain.gain.value = volume;
        tone.frequency.value = hz;
        tracks = load('assets/foley.mp3').catch(() => null);
        load('assets/rain.mp3').then(buffer => {
          const loop = ctx.createBufferSource();
          loop.buffer = buffer;
          loop.loop = true;
          loop.connect(rain);
          loop.start();
        }).catch(() => {});
      }
      bus.gain.setTargetAtTime(on ? 0.84 : 0, ctx.currentTime, 0.025);
      if (on && ctx.state !== 'running') ctx.resume().catch(() => {});
    } catch { enabled = false; }
  }
  function place(room, detail, flooded) {
    volume = !room ? 0 : detail === 'glass' ? .79 : flooded ? .56 : room === 'window' ? .42 : .27;
    hz = detail === 'glass' ? 9300 : flooded ? 1150 : room === 'window' ? 5200 : 2900;
    if (!rain) return;
    rain.gain.setTargetAtTime(volume, ctx.currentTime, .18);
    tone.frequency.setTargetAtTime(hz, ctx.currentTime, .18);
  }
  async function play(name, delay = 0, pitch = 1) {
    if (!enabled || !tracks) return;
    const buffer = await tracks;
    if (!enabled || !buffer || document.hidden) return;
    const [start, length, level, rate] = effects[name];
    const voice = ctx.createBufferSource(), gain = ctx.createGain();
    const at = ctx.currentTime + delay, duration = length / (rate * pitch);
    voice.buffer = buffer;
    voice.playbackRate.value = rate * pitch;
    gain.gain.setValueAtTime(level, at);
    gain.gain.setValueAtTime(level, at + duration * .82);
    gain.gain.linearRampToValueAtTime(0, at + duration);
    voice.connect(gain).connect(bus);
    voice.start(at, start, length);
    voice.stop(at + duration);
  }
  document.addEventListener('visibilitychange', () => {
    if (!ctx) return;
    if (document.hidden) ctx.suspend().catch(() => {});
    else if (enabled) unlock(true);
  });
  return { unlock, place, play };
})();
