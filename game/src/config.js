// GLOWMOTH tuning: every number that shapes how the game feels lives here,
// so balancing the game means editing this file and nothing else.

export const WORLD_WIDTH = 1280;
export const WORLD_HEIGHT = 720;

export const MOTH_RADIUS = 16;
export const MOTH_ACCELERATION = 2600;
export const MOTH_MAX_SPEED = 430;
export const MOTH_DRAG = 3.2;

export const DASH_SPEED = 980;
export const DASH_SECONDS = 0.16;
export const DASH_COOLDOWN_SECONDS = 1.6;
export const DASH_INVULNERABLE_SECONDS = 0.28;

export const ORB_RADIUS = 9;
export const ORB_TARGET_COUNT = 7;
export const ORB_POINTS = 10;
export const ORB_SPAWN_SECONDS = 1.1;

export const GOLDEN_ORB_RADIUS = 13;
export const GOLDEN_ORB_POINTS = 50;
export const GOLDEN_ORB_EVERY_SECONDS = 14;

export const WASP_RADIUS = 14;
export const WASP_BASE_SPEED = 118;
export const WASP_SPEED_PER_WAVE = 13;
export const WASP_MAX_SPEED = 265;
export const WASP_SPAWN_SECONDS = 2.4;
export const WASP_MAX_COUNT = 9;

export const NEAR_MISS_RADIUS = 74;
export const NEAR_MISS_POINTS = 25;
export const COMBO_WINDOW_SECONDS = 3;
export const COMBO_MAX_MULTIPLIER = 8;

export const ORBS_PER_WAVE = 10;
export const WAVE_CLEAR_BONUS_PER_WAVE = 100;

export const START_LIVES = 3;
export const HIT_INVULNERABLE_SECONDS = 2.5;

export const PALETTE = {
  skyTop: '#12082e',
  skyBottom: '#0b2b26',
  star: '#e8f4ff',
  moon: '#ffe9a8',
  grass: '#0d3b2e',
  flower: '#ff7ad9',
  mothWing: '#7ef0e0',
  mothBody: '#e8fff8',
  mothGlow: '#46e8d2',
  orb: '#ffd94d',
  orbGlow: '#ffbf1f',
  goldenOrb: '#fff3b0',
  waspBody: '#2b1a05',
  waspStripe: '#ffb300',
  waspEye: '#ff3b30',
  hudText: '#f4fff9',
  hudDim: '#9fd8c6',
  danger: '#ff5a4d',
  gold: '#ffd94d',
};
