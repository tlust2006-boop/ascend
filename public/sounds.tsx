// Alarm sounds, synthesized in the browser so they work offline. Each plays one ~2 second phrase;
// the alarm repeats it, getting louder.
type Play = (ctx: AudioContext, t: number, vol: number) => void;

function tone(ctx: AudioContext, t: number, f: number, vol: number, len: number, type: OscillatorType = "sine", attack = 0.02) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0002, vol), t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(ctx.destination); o.start(t); o.stop(t + len + 0.05);
}

/** A bell: a fundamental plus inharmonic partials that ring out. */
function bell(ctx: AudioContext, t: number, f: number, vol: number, len = 2.2) {
  [[1, 1], [2.76, 0.35], [5.4, 0.18], [8.93, 0.08]].forEach(([m, a]) => tone(ctx, t, f * m, vol * a, len / Math.sqrt(m), "sine", 0.005));
}

export const SOUNDS: { key: string; name: string; play: Play }[] = [
  { key: "chime", name: "Chime", play: (c, t, v) => [523, 659, 784].forEach((f, i) => tone(c, t + i * 0.25, f, v, 0.6)) },
  { key: "bells", name: "Morning bells", play: (c, t, v) => [784, 659, 523, 659].forEach((f, i) => bell(c, t + i * 0.45, f, v * 0.8)) },
  { key: "bowl", name: "Singing bowl", play: (c, t, v) => { bell(c, t, 220, v, 4); tone(c, t, 221.5, v * 0.4, 4); } },
  { key: "piano", name: "Soft piano", play: (c, t, v) => [262, 330, 392, 523, 392, 330].forEach((f, i) => { tone(c, t + i * 0.18, f, v * 0.8, 1.2, "triangle", 0.008); tone(c, t + i * 0.18, f * 2, v * 0.15, 0.6, "sine", 0.008); }) },
  { key: "birds", name: "Birdsong", play: (c, t, v) => {
    [0, 0.3, 0.42, 1.1, 1.22, 1.34].forEach((d) => {
      const o = c.createOscillator(), g = c.createGain(), at = t + d;
      o.type = "sine"; o.frequency.setValueAtTime(2600, at); o.frequency.exponentialRampToValueAtTime(4200, at + 0.08); o.frequency.exponentialRampToValueAtTime(3000, at + 0.12);
      g.gain.setValueAtTime(0.0001, at); g.gain.exponentialRampToValueAtTime(v * 0.5, at + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, at + 0.13);
      o.connect(g).connect(c.destination); o.start(at); o.stop(at + 0.15);
    });
  } },
  { key: "marimba", name: "Marimba", play: (c, t, v) => [523, 784, 659, 1047, 784].forEach((f, i) => { tone(c, t + i * 0.2, f, v, 0.35, "sine", 0.003); tone(c, t + i * 0.2, f * 4, v * 0.12, 0.08, "sine", 0.002); }) },
  { key: "classic", name: "Classic alarm", play: (c, t, v) => [0, 0.25, 0.5, 0.75].forEach((d) => tone(c, t + d, 880, v * 0.6, 0.15, "square", 0.005)) },
];

export const soundByKey = (k: string) => SOUNDS.find((s) => s.key === k) ?? SOUNDS[0];

let preview: AudioContext | null = null;
export function previewSound(key: string) {
  preview ??= new AudioContext();
  preview.resume().catch(() => {});
  soundByKey(key).play(preview, preview.currentTime + 0.05, 0.3);
}
