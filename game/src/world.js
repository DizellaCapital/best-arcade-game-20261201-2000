// GLOWMOTH world: the moth, the pollen orbs, the thorn-wasps, the waves and
// the score. One rule: collect light, dodge the sting, and risk the dash.

import {
  WORLD_WIDTH,
  WORLD_HEIGHT,
  MOTH_RADIUS,
  MOTH_ACCELERATION,
  MOTH_MAX_SPEED,
  MOTH_DRAG,
  DASH_SPEED,
  DASH_SECONDS,
  DASH_COOLDOWN_SECONDS,
  DASH_INVULNERABLE_SECONDS,
  ORB_RADIUS,
  ORB_TARGET_COUNT,
  ORB_POINTS,
  ORB_SPAWN_SECONDS,
  GOLDEN_ORB_RADIUS,
  GOLDEN_ORB_POINTS,
  GOLDEN_ORB_EVERY_SECONDS,
  WASP_RADIUS,
  WASP_BASE_SPEED,
  WASP_SPEED_PER_WAVE,
  WASP_MAX_SPEED,
  WASP_SPAWN_SECONDS,
  WASP_MAX_COUNT,
  NEAR_MISS_RADIUS,
  NEAR_MISS_POINTS,
  COMBO_WINDOW_SECONDS,
  COMBO_MAX_MULTIPLIER,
  ORBS_PER_WAVE,
  WAVE_CLEAR_BONUS_PER_WAVE,
  START_LIVES,
  HIT_INVULNERABLE_SECONDS,
} from './config.js';
import { createSeededRandom, randomInRange } from './random.js';
import {
  axisFromKeys,
  keyIsDown,
  keyWasPressed,
} from './input.js';
import {
  playCollectSound,
  playGoldenSound,
  playDashSound,
  playNearMissSound,
  playHitSound,
  playWaveSound,
  playGameOverSound,
} from './audio.js';

export function createWorld(seed) {
  const random = createSeededRandom(seed);
  const stars = [];
  for (let i = 0; i < 90; i++) {
    stars.push({
      x: random() * WORLD_WIDTH,
      y: random() * WORLD_HEIGHT * 0.55,
      radius: 0.6 + random() * 1.5,
      phase: random() * Math.PI * 2,
    });
  }
  const flowers = [];
  for (let i = 0; i < 12; i++) {
    flowers.push({
      x: 40 + random() * (WORLD_WIDTH - 80),
      y: WORLD_HEIGHT - 26 - random() * 46,
      petals: 5 + Math.floor(random() * 3),
      hue: random(),
    });
  }
  return {
    seed,
    random,
    phase: 'title',
    time: 0,
    score: 0,
    lives: START_LIVES,
    wave: 1,
    combo: 0,
    comboTimer: 0,
    orbsCollectedThisWave: 0,
    orbsCollectedTotal: 0,
    nearMisses: 0,
    moth: {
      x: WORLD_WIDTH / 2,
      y: WORLD_HEIGHT / 2,
      vx: 0,
      vy: 0,
      angle: -Math.PI / 2,
      dashTimeLeft: 0,
      dashCooldownLeft: 0,
      invulnerableLeft: 0,
      flapPhase: 0,
      alive: true,
    },
    orbs: [],
    wasps: [],
    particles: [],
    floaters: [],
    stars,
    flowers,
    orbSpawnTimer: 0,
    waspSpawnTimer: 1.5,
    goldenTimer: GOLDEN_ORB_EVERY_SECONDS,
    bannerText: '',
    bannerTimer: 0,
    deathReason: '',
    shakeTimeLeft: 0,
    finalScore: 0,
  };
}

export function startGame(world, audio) {
  world.phase = 'play';
  world.time = 0;
  world.score = 0;
  world.lives = START_LIVES;
  world.wave = 1;
  world.combo = 0;
  world.comboTimer = 0;
  world.orbsCollectedThisWave = 0;
  world.orbsCollectedTotal = 0;
  world.nearMisses = 0;
  world.moth.x = WORLD_WIDTH / 2;
  world.moth.y = WORLD_HEIGHT / 2;
  world.moth.vx = 0;
  world.moth.vy = 0;
  world.moth.angle = -Math.PI / 2;
  world.moth.dashTimeLeft = 0;
  world.moth.dashCooldownLeft = 0;
  world.moth.invulnerableLeft = 0;
  world.moth.alive = true;
  world.orbs = [];
  world.wasps = [];
  world.particles = [];
  world.floaters = [];
  world.orbSpawnTimer = 0;
  world.waspSpawnTimer = 1.5;
  world.goldenTimer = GOLDEN_ORB_EVERY_SECONDS;
  world.bannerText = 'WAVE 1 — COLLECT THE POLLEN';
  world.bannerTimer = 2.2;
  world.deathReason = '';
  world.shakeTimeLeft = 0;
  world.finalScore = 0;
  spawnOrb(world, false);
  spawnOrb(world, false);
  spawnOrb(world, false);
  playWaveSound(audio);
}

function spawnOrb(world, golden) {
  const margin = 60;
  const orb = {
    x: randomInRange(world.random, margin, WORLD_WIDTH - margin),
    y: randomInRange(world.random, 90, WORLD_HEIGHT - margin),
    radius: golden ? GOLDEN_ORB_RADIUS : ORB_RADIUS,
    golden,
    bobPhase: world.random() * Math.PI * 2,
    age: 0,
  };
  world.orbs.push(orb);
}

function spawnWasp(world) {
  const side = Math.floor(world.random() * 4);
  let x = 0;
  let y = 0;
  if (side === 0) { x = -30; y = randomInRange(world.random, 60, WORLD_HEIGHT - 60); }
  if (side === 1) { x = WORLD_WIDTH + 30; y = randomInRange(world.random, 60, WORLD_HEIGHT - 60); }
  if (side === 2) { x = randomInRange(world.random, 60, WORLD_WIDTH - 60); y = -30; }
  if (side === 3) { x = randomInRange(world.random, 60, WORLD_WIDTH - 60); y = WORLD_HEIGHT + 30; }
  const speed = Math.min(
    WASP_BASE_SPEED + (world.wave - 1) * WASP_SPEED_PER_WAVE,
    WASP_MAX_SPEED,
  );
  world.wasps.push({
    x,
    y,
    vx: 0,
    vy: 0,
    speed,
    radius: WASP_RADIUS,
    wingPhase: world.random() * Math.PI * 2,
    nearMissGiven: false,
  });
}

function addParticles(world, x, y, count, color, speed) {
  for (let i = 0; i < count; i++) {
    const angle = world.random() * Math.PI * 2;
    const velocity = speed * (0.4 + world.random() * 0.8);
    world.particles.push({
      x,
      y,
      vx: Math.cos(angle) * velocity,
      vy: Math.sin(angle) * velocity,
      life: 0.45 + world.random() * 0.35,
      maxLife: 0.8,
      radius: 1.5 + world.random() * 2.5,
      color,
    });
  }
}

function addFloater(world, x, y, text, color) {
  world.floaters.push({ x, y, text, color, life: 1.1, maxLife: 1.1 });
}

function distance(ax, ay, bx, by) {
  return Math.hypot(ax - bx, ay - by);
}

function updateMoth(world, input, dt) {
  const moth = world.moth;
  const steerX = axisFromKeys(input, 'arrowleft', 'arrowright') + axisFromKeys(input, 'a', 'd');
  const steerY = axisFromKeys(input, 'arrowup', 'arrowdown') + axisFromKeys(input, 'w', 's');
  if (steerX !== 0 || steerY !== 0) {
    const length = Math.hypot(steerX, steerY);
    moth.vx += (steerX / length) * MOTH_ACCELERATION * dt;
    moth.vy += (steerY / length) * MOTH_ACCELERATION * dt;
  } else if (input.mouseSeen && world.time - input.mouseMovedAt < 2.5) {
    const dx = input.mouseX - moth.x;
    const dy = input.mouseY - moth.y;
    const dist = Math.hypot(dx, dy);
    if (dist > 8) {
      moth.vx += (dx / dist) * MOTH_ACCELERATION * 0.9 * dt;
      moth.vy += (dy / dist) * MOTH_ACCELERATION * 0.9 * dt;
    }
  }
  const speed = Math.hypot(moth.vx, moth.vy);
  const cap = moth.dashTimeLeft > 0 ? DASH_SPEED : MOTH_MAX_SPEED;
  if (speed > cap) {
    moth.vx = (moth.vx / speed) * cap;
    moth.vy = (moth.vy / speed) * cap;
  }
  const drag = Math.exp(-MOTH_DRAG * dt);
  moth.vx *= drag;
  moth.vy *= drag;
  moth.x += moth.vx * dt;
  moth.y += moth.vy * dt;
  moth.x = Math.max(MOTH_RADIUS + 8, Math.min(WORLD_WIDTH - MOTH_RADIUS - 8, moth.x));
  moth.y = Math.max(MOTH_RADIUS + 56, Math.min(WORLD_HEIGHT - MOTH_RADIUS - 8, moth.y));
  if (speed > 30) moth.angle = Math.atan2(moth.vy, moth.vx);
  moth.flapPhase += dt * (8 + speed / 45);
  if (moth.dashTimeLeft > 0) moth.dashTimeLeft -= dt;
  if (moth.dashCooldownLeft > 0) moth.dashCooldownLeft -= dt;
  if (moth.invulnerableLeft > 0) moth.invulnerableLeft -= dt;
}

function tryDash(world, input, audio) {
  const moth = world.moth;
  const wantsDash = keyWasPressed(input, ' ') || keyWasPressed(input, 'shift')
    || keyWasPressed(input, 'pointer');
  if (!wantsDash || moth.dashCooldownLeft > 0 || moth.dashTimeLeft > 0) return;
  let dx = moth.vx;
  let dy = moth.vy;
  if (Math.hypot(dx, dy) < 20) {
    dx = Math.cos(moth.angle);
    dy = Math.sin(moth.angle);
  }
  const length = Math.hypot(dx, dy);
  moth.vx = (dx / length) * DASH_SPEED;
  moth.vy = (dy / length) * DASH_SPEED;
  moth.dashTimeLeft = DASH_SECONDS;
  moth.dashCooldownLeft = DASH_COOLDOWN_SECONDS;
  moth.invulnerableLeft = Math.max(moth.invulnerableLeft, DASH_INVULNERABLE_SECONDS);
  addParticles(world, moth.x, moth.y, 10, '#7ef0e0', 260);
  playDashSound(audio);
}

function updateOrbs(world, dt, audio) {
  world.orbSpawnTimer -= dt;
  if (world.orbSpawnTimer <= 0 && world.orbs.length < ORB_TARGET_COUNT) {
    spawnOrb(world, false);
    world.orbSpawnTimer = ORB_SPAWN_SECONDS;
  }
  world.goldenTimer -= dt;
  if (world.goldenTimer <= 0) {
    spawnOrb(world, true);
    world.goldenTimer = GOLDEN_ORB_EVERY_SECONDS;
  }
  const moth = world.moth;
  for (let i = world.orbs.length - 1; i >= 0; i--) {
    const orb = world.orbs[i];
    orb.age += dt;
    if (distance(moth.x, moth.y, orb.x, orb.y) < MOTH_RADIUS + orb.radius + 4) {
      world.orbs.splice(i, 1);
      world.combo = Math.min(world.combo + 1, COMBO_MAX_MULTIPLIER);
      world.comboTimer = COMBO_WINDOW_SECONDS;
      const points = (orb.golden ? GOLDEN_ORB_POINTS : ORB_POINTS) * Math.max(1, world.combo);
      world.score += points;
      world.orbsCollectedTotal += 1;
      world.orbsCollectedThisWave += 1;
      addParticles(world, orb.x, orb.y, orb.golden ? 16 : 8, orb.golden ? '#fff3b0' : '#ffd94d', 180);
      addFloater(world, orb.x, orb.y - 14, `+${points}`, orb.golden ? '#fff3b0' : '#ffd94d');
      if (orb.golden) playGoldenSound(audio);
      else playCollectSound(audio, world.combo);
      if (world.orbsCollectedThisWave >= ORBS_PER_WAVE) advanceWave(world, audio);
    }
  }
}

function advanceWave(world, audio) {
  world.orbsCollectedThisWave = 0;
  world.wave += 1;
  const bonus = WAVE_CLEAR_BONUS_PER_WAVE * world.wave;
  world.score += bonus;
  world.bannerText = `WAVE ${world.wave} — BONUS +${bonus}`;
  world.bannerTimer = 2.2;
  spawnWasp(world);
  spawnWasp(world);
  playWaveSound(audio);
}

function updateWasps(world, dt, audio) {
  world.waspSpawnTimer -= dt;
  const targetCount = Math.min(1 + world.wave, WASP_MAX_COUNT);
  if (world.waspSpawnTimer <= 0 && world.wasps.length < targetCount) {
    spawnWasp(world);
    world.waspSpawnTimer = WASP_SPAWN_SECONDS;
  }
  const moth = world.moth;
  for (let i = world.wasps.length - 1; i >= 0; i--) {
    const wasp = world.wasps[i];
    wasp.wingPhase += dt * 42;
    const dx = moth.x - wasp.x;
    const dy = moth.y - wasp.y;
    const dist = Math.hypot(dx, dy) || 1;
    const wobble = Math.sin(world.time * 2.4 + wasp.wingPhase) * 0.35;
    const steerX = dx / dist + -dy / dist * wobble;
    const steerY = dy / dist + dx / dist * wobble;
    const steerLength = Math.hypot(steerX, steerY) || 1;
    wasp.vx += (steerX / steerLength) * wasp.speed * 2.2 * dt;
    wasp.vy += (steerY / steerLength) * wasp.speed * 2.2 * dt;
    const waspSpeed = Math.hypot(wasp.vx, wasp.vy);
    if (waspSpeed > wasp.speed) {
      wasp.vx = (wasp.vx / waspSpeed) * wasp.speed;
      wasp.vy = (wasp.vy / waspSpeed) * wasp.speed;
    }
    wasp.x += wasp.vx * dt;
    wasp.y += wasp.vy * dt;
    if (dist < NEAR_MISS_RADIUS && dist > MOTH_RADIUS + wasp.radius + 2) {
      if (!wasp.nearMissGiven && moth.invulnerableLeft <= 0) {
        wasp.nearMissGiven = true;
        world.nearMisses += 1;
        world.combo = Math.min(world.combo + 1, COMBO_MAX_MULTIPLIER);
        world.comboTimer = COMBO_WINDOW_SECONDS;
        world.score += NEAR_MISS_POINTS;
        addFloater(world, moth.x, moth.y - 26, `NEAR MISS +${NEAR_MISS_POINTS}`, '#7ef0e0');
        addParticles(world, moth.x, moth.y, 6, '#7ef0e0', 140);
        playNearMissSound(audio);
      }
    } else if (dist > NEAR_MISS_RADIUS + 60) {
      wasp.nearMissGiven = false;
    }
    if (dist < MOTH_RADIUS + wasp.radius && moth.invulnerableLeft <= 0) {
      stingMoth(world, wasp, audio);
      if (world.phase !== 'play') return;
    }
  }
}

function stingMoth(world, wasp, audio) {
  const moth = world.moth;
  world.lives -= 1;
  world.combo = 0;
  world.comboTimer = 0;
  moth.invulnerableLeft = HIT_INVULNERABLE_SECONDS;
  world.shakeTimeLeft = 0.35;
  world.deathReason = 'Stung by a thorn-wasp!';
  addParticles(world, moth.x, moth.y, 22, '#ff5a4d', 320);
  addFloater(world, moth.x, moth.y - 30, 'STUNG!', '#ff5a4d');
  playHitSound(audio);
  const index = world.wasps.indexOf(wasp);
  if (index >= 0) world.wasps.splice(index, 1);
  if (world.lives <= 0) {
    world.phase = 'over';
    world.finalScore = world.score;
    moth.alive = false;
    playGameOverSound(audio);
  }
}

function updateParticlesAndFloaters(world, dt) {
  for (let i = world.particles.length - 1; i >= 0; i--) {
    const particle = world.particles[i];
    particle.life -= dt;
    particle.x += particle.vx * dt;
    particle.y += particle.vy * dt;
    particle.vx *= Math.exp(-2.5 * dt);
    particle.vy *= Math.exp(-2.5 * dt);
    if (particle.life <= 0) world.particles.splice(i, 1);
  }
  for (let i = world.floaters.length - 1; i >= 0; i--) {
    const floater = world.floaters[i];
    floater.life -= dt;
    floater.y -= 34 * dt;
    if (floater.life <= 0) world.floaters.splice(i, 1);
  }
}

export function updateWorld(world, input, dt, audio) {
  world.time += dt;
  if (world.bannerTimer > 0) world.bannerTimer -= dt;
  if (world.shakeTimeLeft > 0) world.shakeTimeLeft -= dt;
  if (world.comboTimer > 0) {
    world.comboTimer -= dt;
    if (world.comboTimer <= 0) world.combo = 0;
  }
  updateParticlesAndFloaters(world, dt);
  if (world.phase === 'title') {
    world.moth.flapPhase += dt * 9;
    world.moth.x = WORLD_WIDTH / 2 + Math.sin(world.time * 0.7) * 26;
    world.moth.y = WORLD_HEIGHT / 2 - 40 + Math.sin(world.time * 1.3) * 14;
    if (keyWasPressed(input, 'enter') || keyWasPressed(input, ' ') || keyWasPressed(input, 'pointer')) {
      startGame(world, audio);
    }
    return;
  }
  if (world.phase === 'over') {
    if (keyWasPressed(input, 'r') || keyWasPressed(input, 'enter') || keyWasPressed(input, 'pointer')) {
      startGame(world, audio);
    }
    return;
  }
  updateMoth(world, input, dt);
  tryDash(world, input, audio);
  updateOrbs(world, dt, audio);
  if (world.phase !== 'play') return;
  updateWasps(world, dt, audio);
}

export function formatScore(score) {
  return score.toLocaleString('en-US');
}
