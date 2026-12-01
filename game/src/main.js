// GLOWMOTH boot: one fixed-step loop, instant restart, and a `?shot=`
// mode that renders a single deterministic frame for the screenshots.

import { createWorld, updateWorld } from './world.js';
import { renderWorld } from './render.js';
import {
  createInput,
  consumePressedKeys,
  keyWasPressed,
} from './input.js';
import {
  createAudioEngine,
  ensureAudio,
} from './audio.js';
import { buildShotState } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function readShotNumber() {
  const shot = new URLSearchParams(window.location.search).get('shot');
  if (!shot) return 0;
  const number = Number.parseInt(shot, 10);
  return number >= 1 && number <= 4 ? number : 0;
}

const shotNumber = readShotNumber();
if (shotNumber > 0) {
  const shotWorld = buildShotState(shotNumber);
  renderWorld(ctx, shotWorld);
  document.title = `GLOWMOTH — screenshot ${shotNumber}`;
} else {
  const world = createWorld(Date.now() % 2147483647);
  const input = createInput(canvas);
  const audio = createAudioEngine();
  let lastTimestamp = performance.now();

  function frameLoop(timestamp) {
    const deltaSeconds = Math.min((timestamp - lastTimestamp) / 1000, 0.05);
    lastTimestamp = timestamp;
    if (keyWasPressed(input, 'enter') || keyWasPressed(input, ' ')) ensureAudio(audio);
    updateWorld(world, input, deltaSeconds, audio);
    renderWorld(ctx, world);
    consumePressedKeys(input);
    requestAnimationFrame(frameLoop);
  }

  canvas.addEventListener('pointerdown', () => ensureAudio(audio));
  window.addEventListener('keydown', () => ensureAudio(audio));
  requestAnimationFrame(frameLoop);
}
