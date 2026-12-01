// Deterministic screenshot states for GLOWMOTH: `?shot=1..4` renders one
// fixed frame from a fixed seed, so the screenshots are real renders of the
// game's own code and identical every time they are taken.

import { WORLD_WIDTH, WORLD_HEIGHT } from './config.js';
import { createWorld } from './world.js';

function placeOrb(world, x, y, golden) {
  world.orbs.push({
    x,
    y,
    radius: golden ? 13 : 9,
    golden: Boolean(golden),
    bobPhase: 0.6,
    age: 1.2,
  });
}

function placeWasp(world, x, y, vx, vy) {
  world.wasps.push({
    x,
    y,
    vx,
    vy,
    speed: 150,
    radius: 14,
    wingPhase: 0.8,
    nearMissGiven: false,
  });
}

function placeParticle(world, x, y, color) {
  world.particles.push({
    x,
    y,
    vx: 0,
    vy: 0,
    life: 0.6,
    maxLife: 0.8,
    radius: 3,
    color,
  });
}

export function buildShotState(shotNumber) {
  const world = createWorld(1337);
  world.time = 1.6;
  if (shotNumber === 1) {
    world.phase = 'title';
    world.moth.x = WORLD_WIDTH / 2;
    world.moth.y = WORLD_HEIGHT / 2 - 40;
    world.moth.flapPhase = 0.9;
    placeOrb(world, 300, 430, false);
    placeOrb(world, 420, 300, false);
    placeOrb(world, 860, 300, false);
    placeOrb(world, 980, 430, false);
    placeOrb(world, 640, 520, true);
    placeWasp(world, 180, 240, 40, 20);
    placeWasp(world, 1100, 250, -40, 20);
    return world;
  }
  if (shotNumber === 2) {
    world.phase = 'play';
    world.score = 120;
    world.lives = 3;
    world.wave = 1;
    world.combo = 2;
    world.comboTimer = 2.1;
    world.moth.x = 620;
    world.moth.y = 380;
    world.moth.vx = 260;
    world.moth.vy = -40;
    world.moth.angle = -0.15;
    world.moth.flapPhase = 2.2;
    world.bannerText = 'WAVE 1 — COLLECT THE POLLEN';
    world.bannerTimer = 1.4;
    placeOrb(world, 760, 330, false);
    placeOrb(world, 850, 430, false);
    placeOrb(world, 480, 260, false);
    placeOrb(world, 320, 480, false);
    placeOrb(world, 980, 240, false);
    placeOrb(world, 700, 560, true);
    placeWasp(world, 420, 420, 90, -30);
    placeWasp(world, 1040, 480, -110, -40);
    placeParticle(world, 690, 360, '#ffd94d');
    placeParticle(world, 700, 350, '#ffd94d');
    world.floaters.push({ x: 690, y: 330, text: '+20', color: '#ffd94d', life: 0.9, maxLife: 1.1 });
    return world;
  }
  if (shotNumber === 3) {
    world.phase = 'play';
    world.score = 1870;
    world.lives = 2;
    world.wave = 4;
    world.combo = 5;
    world.comboTimer = 2.4;
    world.orbsCollectedTotal = 34;
    world.nearMisses = 6;
    world.moth.x = 540;
    world.moth.y = 400;
    world.moth.vx = 700;
    world.moth.vy = -160;
    world.moth.angle = -0.22;
    world.moth.flapPhase = 4.1;
    world.moth.dashTimeLeft = 0.08;
    world.moth.dashCooldownLeft = 0.7;
    world.moth.invulnerableLeft = 0.12;
    placeOrb(world, 760, 320, false);
    placeOrb(world, 900, 440, false);
    placeOrb(world, 380, 260, false);
    placeOrb(world, 300, 500, false);
    placeOrb(world, 1020, 300, false);
    placeOrb(world, 660, 540, false);
    placeOrb(world, 830, 250, true);
    placeWasp(world, 430, 430, 130, -50);
    placeWasp(world, 700, 300, -90, 70);
    placeWasp(world, 980, 470, -140, -30);
    placeWasp(world, 260, 330, 120, 40);
    placeWasp(world, 1120, 380, -160, 10);
    placeWasp(world, 600, 220, 60, 120);
    placeParticle(world, 560, 380, '#7ef0e0');
    placeParticle(world, 575, 395, '#7ef0e0');
    placeParticle(world, 545, 410, '#7ef0e0');
    world.floaters.push({ x: 540, y: 350, text: 'NEAR MISS +25', color: '#7ef0e0', life: 0.9, maxLife: 1.1 });
    world.floaters.push({ x: 830, y: 210, text: '+50', color: '#fff3b0', life: 0.9, maxLife: 1.1 });
    return world;
  }
  world.phase = 'over';
  world.score = 2430;
  world.finalScore = 2430;
  world.lives = 0;
  world.wave = 5;
  world.orbsCollectedTotal = 47;
  world.nearMisses = 9;
  world.deathReason = 'Stung by a thorn-wasp!';
  world.moth.x = 950;
  world.moth.y = 580;
  world.moth.alive = false;
  world.moth.flapPhase = 0;
  placeOrb(world, 380, 300, false);
  placeOrb(world, 900, 330, false);
  placeOrb(world, 700, 520, false);
  placeOrb(world, 520, 480, true);
  placeWasp(world, 480, 260, 30, 40);
  placeWasp(world, 800, 280, -30, 40);
  return world;
}
