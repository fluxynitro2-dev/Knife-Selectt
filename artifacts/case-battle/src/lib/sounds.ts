let ctx: AudioContext | null = null;

function getCtx(): AudioContext {
  if (!ctx) ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
  if (ctx.state === "suspended") ctx.resume();
  return ctx;
}

function note(freq: number, startSec: number, duration: number, type: OscillatorType = "sine", vol = 0.15) {
  const c = getCtx();
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.connect(gain);
  gain.connect(c.destination);
  osc.type = type;
  osc.frequency.setValueAtTime(freq, c.currentTime + startSec);
  gain.gain.setValueAtTime(vol, c.currentTime + startSec);
  gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + startSec + duration);
  osc.start(c.currentTime + startSec);
  osc.stop(c.currentTime + startSec + duration + 0.01);
}

// Tick sound during reel spinning
export function playTick() {
  note(900, 0, 0.03, "square", 0.05);
}

// Coin received — cheerful ascending chime (plays in Navbar when balance increases)
export function playCoinReceived() {
  note(523, 0.00, 0.10, "sine", 0.14);
  note(659, 0.10, 0.10, "sine", 0.14);
  note(784, 0.20, 0.15, "sine", 0.14);
  note(1047, 0.35, 0.25, "sine", 0.12);
}

// Withdrawal submitted — confident "whoosh" + low confirm tone
export function playWithdrawal() {
  // Descending sweep
  const c = getCtx();
  const osc = c.createOscillator();
  const gain = c.createGain();
  osc.connect(gain);
  gain.connect(c.destination);
  osc.type = "sine";
  osc.frequency.setValueAtTime(800, c.currentTime);
  osc.frequency.exponentialRampToValueAtTime(200, c.currentTime + 0.3);
  gain.gain.setValueAtTime(0.2, c.currentTime);
  gain.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.4);
  osc.start(c.currentTime);
  osc.stop(c.currentTime + 0.45);
  // Confirm ping after
  note(440, 0.35, 0.18, "sine", 0.12);
  note(554, 0.50, 0.25, "sine", 0.12);
}

// Win sound — scales dramatically with rarity
export function playWin(rarity: string) {
  const r = rarity.toLowerCase();

  if (r.includes("legendary")) {
    // Grand fanfare
    note(523, 0.00, 0.12); note(659, 0.12, 0.12); note(784, 0.24, 0.12);
    note(1047, 0.36, 0.20); note(1047, 0.60, 0.12); note(1175, 0.76, 0.12);
    note(1319, 0.92, 0.40, "sine", 0.20);
    // Add shimmer
    note(2093, 0.92, 0.40, "sine", 0.06);
  } else if (r.includes("epic")) {
    note(440, 0.00, 0.10); note(554, 0.12, 0.10);
    note(659, 0.24, 0.10); note(880, 0.38, 0.30, "sine", 0.18);
    note(1108, 0.55, 0.25, "sine", 0.10);
  } else if (r.includes("rare")) {
    note(392, 0.00, 0.10); note(494, 0.13, 0.10);
    note(587, 0.26, 0.22, "sine", 0.16);
    note(740, 0.45, 0.18, "sine", 0.10);
  } else if (r.includes("uncommon")) {
    note(330, 0.00, 0.10); note(415, 0.14, 0.20, "sine", 0.14);
  } else {
    // common
    note(262, 0.00, 0.08, "sine", 0.10); note(330, 0.12, 0.12);
  }
}

// Unlock AudioContext on first user gesture (required by browsers)
export function unlockAudio() {
  getCtx();
}
