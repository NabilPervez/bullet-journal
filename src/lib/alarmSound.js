// A soft two-note chime, looped until stopped. Synthesised so there is no
// audio file to cache, and it works offline in the installed app.
let ctx = null;
let loop = null;

function context() {
  const AC = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!AC) return null;
  if (!ctx) ctx = new AC();
  return ctx;
}

// Browsers only allow audio after a tap; call this from one.
export function unlockAudio() {
  const c = context();
  if (c?.state === "suspended") c.resume().catch(() => {});
}

function chime(c) {
  const now = c.currentTime;
  [659.25, 880].forEach((freq, i) => {
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.type = "sine";
    osc.frequency.value = freq;
    const start = now + i * 0.22;
    gain.gain.setValueAtTime(0, start);
    gain.gain.linearRampToValueAtTime(0.25, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.9);
    osc.connect(gain).connect(c.destination);
    osc.start(start);
    osc.stop(start + 1);
  });
}

export function startAlarm() {
  const c = context();
  if (!c || loop) return;
  c.resume?.().catch(() => {});
  chime(c);
  loop = setInterval(() => chime(c), 2200);
  navigator.vibrate?.([300, 150, 300]);
}

export function stopAlarm() {
  clearInterval(loop);
  loop = null;
  navigator.vibrate?.(0);
}
