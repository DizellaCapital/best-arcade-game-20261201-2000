// Synthesised sound for GLOWMOTH: every effect is built with WebAudio
// oscillators, so the game ships no audio files and makes no network request.

export function createAudioEngine() {
  const engine = {
    context: null,
    enabled: true,
  };
  return engine;
}

export function ensureAudio(engine) {
  if (engine.context || !engine.enabled) return;
  try {
    const AudioContext = window.AudioContext || window.webkitAudioContext;
    if (!AudioContext) {
      engine.enabled = false;
      return;
    }
    engine.context = new AudioContext();
  } catch {
    engine.enabled = false;
  }
}

function playTone(engine, frequency, durationSeconds, type, gainValue, slideTo) {
  if (!engine.context || !engine.enabled) return;
  try {
    const now = engine.context.currentTime;
    const oscillator = engine.context.createOscillator();
    const gain = engine.context.createGain();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, now);
    if (slideTo) oscillator.frequency.exponentialRampToValueAtTime(slideTo, now + durationSeconds);
    gain.gain.setValueAtTime(gainValue, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + durationSeconds);
    oscillator.connect(gain);
    gain.connect(engine.context.destination);
    oscillator.start(now);
    oscillator.stop(now + durationSeconds);
  } catch {
    engine.enabled = false;
  }
}

export function playCollectSound(engine, comboMultiplier) {
  const step = Math.min(comboMultiplier, 8);
  playTone(engine, 620 + step * 45, 0.12, 'sine', 0.16, 940 + step * 45);
}

export function playGoldenSound(engine) {
  playTone(engine, 880, 0.14, 'triangle', 0.18, 1320);
  playTone(engine, 1320, 0.18, 'sine', 0.12, 1760);
}

export function playDashSound(engine) {
  playTone(engine, 420, 0.16, 'sawtooth', 0.07, 120);
}

export function playNearMissSound(engine) {
  playTone(engine, 1180, 0.09, 'square', 0.05, 1560);
}

export function playHitSound(engine) {
  playTone(engine, 180, 0.28, 'square', 0.2, 55);
}

export function playWaveSound(engine) {
  playTone(engine, 523, 0.1, 'triangle', 0.14);
  playTone(engine, 659, 0.1, 'triangle', 0.14);
  playTone(engine, 784, 0.16, 'triangle', 0.14);
}

export function playGameOverSound(engine) {
  playTone(engine, 392, 0.22, 'triangle', 0.16, 311);
  playTone(engine, 311, 0.3, 'triangle', 0.16, 233);
}
