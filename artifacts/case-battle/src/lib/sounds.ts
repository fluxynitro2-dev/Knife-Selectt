let ctx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!ctx) ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
  return ctx;
}

function playTone(freq: number, duration: number, type: OscillatorType = "square", vol = 0.08) {
  const c = getCtx();
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.connect(gain);
  gain.connect(c.destination);
  osc.type = type;
  osc.frequency.setValueAtTime(freq, c.currentTime);
  gain.gain.setValueAtTime(vol, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + duration);
  osc.start(c.currentTime);
  osc.stop(c.currentTime + duration);
}

// Single tick used during reel spinning
export function playTick() {
  playTone(800, 0.04, "square", 0.06);
}

// Win melody — pitch/richness scales with rarity
export function playWin(rarity: string) {
  const r = rarity.toLowerCase();
  const c = getCtx();

  type Note = [number, number, number]; // [freq, time, duration]
  let notes: Note[];

  if (r.includes("legendary")) {
    // Big triumphant fanfare
    notes = [
      [523, 0.00, 0.12], [659, 0.12, 0.12], [784, 0.24, 0.12],
      [1047, 0.36, 0.25], [1047, 0.65, 0.15], [1175, 0.85, 0.35],
    ];
  } else if (r.includes("epic")) {
    notes = [
      [440, 0.00, 0.1], [554, 0.12, 0.1], [659, 0.24, 0.1], [880, 0.38, 0.25],
    ];
  } else if (r.includes("rare")) {
    notes = [
      [392, 0.00, 0.1], [494, 0.13, 0.1], [587, 0.26, 0.2],
    ];
  } else if (r.includes("uncommon")) {
    notes = [
      [330, 0.00, 0.1], [415, 0.14, 0.18],
    ];
  } else {
    notes = [
      [262, 0.00, 0.08], [330, 0.12, 0.12],
    ];
  }

  notes.forEach(([freq, time, duration]) => {
    const osc = c.createOscillator();
    const gain = c.createGain();
    osc.connect(gain);
    gain.connect(c.destination);
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, c.currentTime + time);
    gain.gain.setValueAtTime(0.18, c.currentTime + time);
    gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + time + duration);
    osc.start(c.currentTime + time);
    osc.stop(c.currentTime + time + duration + 0.01);
  });
}

// Unlock the AudioContext on first user gesture (iOS requirement)
export function unlockAudio() {
  if (ctx && ctx.state === "suspended") ctx.resume();
  if (!ctx) getCtx();
}
