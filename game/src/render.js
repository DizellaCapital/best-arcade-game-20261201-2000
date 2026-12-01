// GLOWMOTH renderer: one canvas, one screen, every frame. The HUD is drawn
// on the canvas itself, so it is visible in every screenshot the game takes.

import {
  WORLD_WIDTH,
  WORLD_HEIGHT,
  MOTH_RADIUS,
  PALETTE,
} from './config.js';
import { formatScore } from './world.js';

function drawNightSky(ctx, world) {
  const gradient = ctx.createLinearGradient(0, 0, 0, WORLD_HEIGHT);
  gradient.addColorStop(0, PALETTE.skyTop);
  gradient.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  for (const star of world.stars) {
    const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(world.time * 1.4 + star.phase));
    ctx.globalAlpha = twinkle;
    ctx.fillStyle = PALETTE.star;
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  ctx.save();
  ctx.shadowColor = PALETTE.moon;
  ctx.shadowBlur = 60;
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(1120, 92, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(18, 8, 46, 0.55)';
  ctx.beginPath();
  ctx.arc(1104, 80, 38, 0, Math.PI * 2);
  ctx.fill();
}

function drawGardenFloor(ctx, world) {
  ctx.fillStyle = PALETTE.grass;
  ctx.beginPath();
  ctx.moveTo(0, WORLD_HEIGHT);
  ctx.lineTo(0, WORLD_HEIGHT - 46);
  for (let x = 0; x <= WORLD_WIDTH; x += 26) {
    const height = 34 + Math.sin(x * 0.05 + 2) * 14;
    ctx.lineTo(x, WORLD_HEIGHT - height);
    ctx.lineTo(x + 13, WORLD_HEIGHT - 46);
  }
  ctx.lineTo(WORLD_WIDTH, WORLD_HEIGHT);
  ctx.closePath();
  ctx.fill();
  for (const flower of world.flowers) {
    const glow = 0.6 + 0.4 * Math.sin(world.time * 2 + flower.hue * 9);
    ctx.save();
    ctx.globalAlpha = glow;
    ctx.fillStyle = PALETTE.flower;
    for (let p = 0; p < flower.petals; p++) {
      const angle = (p / flower.petals) * Math.PI * 2 + flower.hue;
      ctx.beginPath();
      ctx.arc(
        flower.x + Math.cos(angle) * 5,
        flower.y + Math.sin(angle) * 5,
        3.2,
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }
    ctx.fillStyle = '#fff3b0';
    ctx.beginPath();
    ctx.arc(flower.x, flower.y, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawPollenOrb(ctx, orb, time) {
  const bob = Math.sin(time * 2.2 + orb.bobPhase) * 3;
  const y = orb.y + bob;
  ctx.save();
  ctx.shadowColor = orb.golden ? PALETTE.goldenOrb : PALETTE.orbGlow;
  ctx.shadowBlur = orb.golden ? 26 : 16;
  ctx.fillStyle = orb.golden ? PALETTE.goldenOrb : PALETTE.orb;
  ctx.beginPath();
  ctx.arc(orb.x, y, orb.radius, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
  ctx.beginPath();
  ctx.arc(orb.x - orb.radius * 0.3, y - orb.radius * 0.3, orb.radius * 0.32, 0, Math.PI * 2);
  ctx.fill();
  if (orb.golden) {
    ctx.strokeStyle = 'rgba(255, 243, 176, 0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(orb.x, y, orb.radius + 7 + Math.sin(time * 5) * 2, 0, Math.PI * 2);
    ctx.stroke();
  }
}

function drawThornWasp(ctx, wasp, time) {
  ctx.save();
  ctx.translate(wasp.x, wasp.y);
  const heading = Math.atan2(wasp.vy, wasp.vx);
  ctx.rotate(heading);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.35)';
  const flap = Math.sin(wasp.wingPhase) * 0.5;
  ctx.beginPath();
  ctx.ellipse(-2, -12 - flap * 3, 9, 4.5, -0.5 - flap * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(-2, 12 + flap * 3, 9, 4.5, 0.5 + flap * 0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.waspBody;
  ctx.beginPath();
  ctx.ellipse(0, 0, 15, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.waspStripe;
  ctx.beginPath();
  ctx.ellipse(-4, 0, 3.2, 9.4, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(3, 0, 3.2, 9.2, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.waspBody;
  ctx.beginPath();
  ctx.moveTo(-15, -4);
  ctx.lineTo(-23, 0);
  ctx.lineTo(-15, 4);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.waspEye;
  ctx.beginPath();
  ctx.arc(9, -3.5, 2.2, 0, Math.PI * 2);
  ctx.arc(9, 3.5, 2.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawGlowmoth(ctx, world) {
  const moth = world.moth;
  ctx.save();
  ctx.translate(moth.x, moth.y);
  if (!moth.alive) ctx.rotate(0.9);
  else ctx.rotate(moth.angle + Math.PI / 2);
  const flap = Math.sin(moth.flapPhase);
  const blink = moth.invulnerableLeft > 0 && Math.floor(world.time * 12) % 2 === 0;
  ctx.globalAlpha = blink ? 0.35 : 1;
  ctx.shadowColor = PALETTE.mothGlow;
  ctx.shadowBlur = 26;
  ctx.fillStyle = PALETTE.mothWing;
  ctx.beginPath();
  ctx.ellipse(-13, -4 - flap * 7, 15, 9 + flap * 3, -0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(13, -4 - flap * 7, 15, 9 + flap * 3, 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
  ctx.beginPath();
  ctx.ellipse(-13, -4 - flap * 7, 7, 4, -0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(13, -4 - flap * 7, 7, 4, 0.7, 0, Math.PI * 2);
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.fillStyle = PALETTE.mothBody;
  ctx.beginPath();
  ctx.ellipse(0, 0, 6.5, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = PALETTE.mothBody;
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.moveTo(-3, -12);
  ctx.quadraticCurveTo(-9, -20, -13, -22);
  ctx.moveTo(3, -12);
  ctx.quadraticCurveTo(9, -20, 13, -22);
  ctx.stroke();
  ctx.fillStyle = '#123b32';
  ctx.beginPath();
  ctx.arc(-2.4, -4, 1.6, 0, Math.PI * 2);
  ctx.arc(2.4, -4, 1.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  ctx.globalAlpha = 1;
}

function drawParticles(ctx, world) {
  for (const particle of world.particles) {
    ctx.globalAlpha = Math.max(0, particle.life / particle.maxLife);
    ctx.fillStyle = particle.color;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawFloaters(ctx, world) {
  ctx.textAlign = 'center';
  ctx.font = 'bold 20px Arial, sans-serif';
  for (const floater of world.floaters) {
    ctx.globalAlpha = Math.max(0, floater.life / floater.maxLife);
    ctx.fillStyle = floater.color;
    ctx.fillText(floater.text, floater.x, floater.y);
  }
  ctx.globalAlpha = 1;
}

function drawLivesIcons(ctx, lives) {
  ctx.textAlign = 'left';
  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.fillStyle = PALETTE.hudDim;
  ctx.fillText('LIVES', 28, 34);
  for (let i = 0; i < 3; i++) {
    const x = 36 + i * 30;
    const y = 58;
    ctx.save();
    ctx.globalAlpha = i < lives ? 1 : 0.22;
    ctx.fillStyle = PALETTE.mothWing;
    ctx.beginPath();
    ctx.ellipse(x - 6, y, 8, 5, -0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.ellipse(x + 6, y, 8, 5, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.mothBody;
    ctx.beginPath();
    ctx.ellipse(x, y, 3.5, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawHud(ctx, world) {
  ctx.fillStyle = 'rgba(6, 12, 20, 0.42)';
  ctx.fillRect(0, 0, WORLD_WIDTH, 74);
  drawLivesIcons(ctx, world.lives);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.hudDim;
  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.fillText('SCORE', WORLD_WIDTH / 2, 30);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 34px Arial, sans-serif';
  ctx.fillText(formatScore(world.score), WORLD_WIDTH / 2, 64);
  ctx.textAlign = 'right';
  ctx.fillStyle = PALETTE.hudDim;
  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.fillText('WAVE', WORLD_WIDTH - 28, 34);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 34px Arial, sans-serif';
  ctx.fillText(String(world.wave), WORLD_WIDTH - 28, 64);
  if (world.combo > 1) {
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.gold;
    ctx.font = 'bold 19px Arial, sans-serif';
    ctx.fillText(`COMBO x${world.combo}`, WORLD_WIDTH / 2, 96);
  }
  const moth = world.moth;
  const dashReady = moth.dashCooldownLeft <= 0;
  const dashFraction = dashReady ? 1 : 1 - moth.dashCooldownLeft / 1.6;
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.hudDim;
  ctx.font = 'bold 12px Arial, sans-serif';
  ctx.fillText('DASH — SPACE / CLICK', WORLD_WIDTH / 2, 116);
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.fillRect(WORLD_WIDTH / 2 - 55, 122, 110, 6);
  ctx.fillStyle = dashReady ? PALETTE.mothGlow : PALETTE.hudDim;
  ctx.fillRect(WORLD_WIDTH / 2 - 55, 122, 110 * dashFraction, 6);
}

function drawBanner(ctx, world) {
  if (world.bannerTimer <= 0 || !world.bannerText) return;
  ctx.save();
  ctx.globalAlpha = Math.min(1, world.bannerTimer);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 40px Arial, sans-serif';
  ctx.shadowColor = PALETTE.mothGlow;
  ctx.shadowBlur = 24;
  ctx.fillText(world.bannerText, WORLD_WIDTH / 2, 190);
  ctx.restore();
}

function drawTitleScreen(ctx, world) {
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 84px Georgia, serif';
  ctx.shadowColor = PALETTE.mothGlow;
  ctx.shadowBlur = 34;
  ctx.fillText('GLOWMOTH', WORLD_WIDTH / 2, 240);
  ctx.shadowBlur = 0;
  ctx.fillStyle = PALETTE.hudDim;
  ctx.font = '22px Arial, sans-serif';
  ctx.fillText('A glowmoth in the night garden — gather the pollen, dodge the thorn-wasps.', WORLD_WIDTH / 2, 282);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 19px Arial, sans-serif';
  ctx.fillText('ORBS +10  •  GOLDEN ORB +50  •  NEAR MISS +25  •  DASH THROUGH DANGER', WORLD_WIDTH / 2, 322);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 24px Arial, sans-serif';
  const pulse = 0.65 + 0.35 * Math.sin(world.time * 3.4);
  ctx.globalAlpha = pulse;
  ctx.fillText('PRESS ENTER OR CLICK TO PLAY', WORLD_WIDTH / 2, 392);
  ctx.globalAlpha = 1;
  ctx.fillStyle = PALETTE.hudDim;
  ctx.font = '17px Arial, sans-serif';
  ctx.fillText('Move: mouse or WASD / arrows   •   Dash: SPACE or click   •   3 lives, waves get faster', WORLD_WIDTH / 2, 428);
}

function drawGameOverScreen(ctx, world) {
  ctx.fillStyle = 'rgba(5, 8, 16, 0.62)';
  ctx.fillRect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.danger;
  ctx.font = 'bold 78px Georgia, serif';
  ctx.shadowColor = PALETTE.danger;
  ctx.shadowBlur = 30;
  ctx.fillText('GAME OVER', WORLD_WIDTH / 2, 260);
  ctx.shadowBlur = 0;
  ctx.fillStyle = PALETTE.hudDim;
  ctx.font = 'bold 18px Arial, sans-serif';
  ctx.fillText('THE GARDEN GOES DARK', WORLD_WIDTH / 2, 296);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = 'bold 22px Arial, sans-serif';
  ctx.fillText('FINAL SCORE', WORLD_WIDTH / 2, 348);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 64px Arial, sans-serif';
  ctx.fillText(formatScore(world.finalScore), WORLD_WIDTH / 2, 414);
  ctx.fillStyle = PALETTE.hudText;
  ctx.font = '20px Arial, sans-serif';
  ctx.fillText(
    `Reached WAVE ${world.wave}  •  ${world.orbsCollectedTotal} pollen orbs  •  ${world.nearMisses} near misses`,
    WORLD_WIDTH / 2,
    452,
  );
  const pulse = 0.65 + 0.35 * Math.sin(world.time * 3.4);
  ctx.globalAlpha = pulse;
  ctx.font = 'bold 24px Arial, sans-serif';
  ctx.fillText('PRESS R TO FLY AGAIN', WORLD_WIDTH / 2, 512);
  ctx.globalAlpha = 1;
}

export function renderWorld(ctx, world) {
  ctx.save();
  if (world.shakeTimeLeft > 0) {
    const strength = 7 * (world.shakeTimeLeft / 0.35);
    ctx.translate(
      (Math.random() - 0.5) * strength,
      (Math.random() - 0.5) * strength,
    );
  }
  drawNightSky(ctx, world);
  drawGardenFloor(ctx, world);
  for (const orb of world.orbs) drawPollenOrb(ctx, orb, world.time);
  for (const wasp of world.wasps) drawThornWasp(ctx, wasp, world.time);
  if (world.phase !== 'title' || world.moth.alive) drawGlowmoth(ctx, world);
  drawParticles(ctx, world);
  drawFloaters(ctx, world);
  ctx.restore();
  if (world.phase === 'title') {
    drawTitleScreen(ctx, world);
    return;
  }
  drawHud(ctx, world);
  drawBanner(ctx, world);
  if (world.phase === 'over') {
    if (world.deathReason) {
      ctx.textAlign = 'center';
      ctx.fillStyle = PALETTE.danger;
      ctx.font = 'bold 22px Arial, sans-serif';
      ctx.fillText(world.deathReason, WORLD_WIDTH / 2, 170);
    }
    drawGameOverScreen(ctx, world);
  }
}
