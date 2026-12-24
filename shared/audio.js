// Small synthesised sounds. The context is created on the first user gesture.
let ac = null, muted = false;
try { muted = localStorage.getItem('df:muted') === '1'; } catch {}
export const isMuted = () => muted;
export function setMuted(v) { muted = v; try { localStorage.setItem('df:muted', v ? '1' : '0'); } catch {} }
function ctx() {
  if (muted) return null;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ac = ac || new AC();
  if (ac.state === 'running') return ac;
  ac.resume(); // nothing is queued meanwhile, or it would all play at once on unlock
  return null;
}
// Phones accept only some events as permission to play sound.
export function unlockOnGesture() {
  for (const t of ['pointerdown', 'pointerup', 'click', 'keydown']) document.addEventListener(t, ctx, true);
}
export function tone(freq, dur = 0.15, { type = 'sine', gain = 0.12, to = freq, delay = 0 } = {}) {
  const a = ctx(); if (!a) return;
  const t = a.currentTime + delay, o = a.createOscillator(), g = a.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(Math.max(20, to), t + dur);
  g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(gain, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  o.connect(g).connect(a.destination); o.start(t); o.stop(t + dur + 0.02);
}
export function noise(dur = 0.2, { gain = 0.2, freq = 1200, q = 0.8 } = {}) {
  const a = ctx(); if (!a) return;
  const b = a.createBuffer(1, Math.ceil(a.sampleRate * dur), a.sampleRate), d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / d.length) ** 2;
  const s = a.createBufferSource(), f = a.createBiquadFilter(), g = a.createGain();
  s.buffer = b; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = q; g.gain.value = gain;
  s.connect(f).connect(g).connect(a.destination); s.start();
}
export const chime = (good = true) => (good ? [523, 659, 784] : [330, 277]).forEach((f, i) => tone(f, 0.35, { delay: i * 0.08, type: 'triangle', gain: 0.1 }));
