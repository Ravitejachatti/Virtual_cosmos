// ─── World ───
export const WORLD_WIDTH = 3000;
export const WORLD_HEIGHT = 2000;

// ─── Player ───
export const PLAYER_SPEED = 4;
export const PLAYER_RADIUS = 20;

// ─── Proximity ───
export const PROXIMITY_ENTER_RADIUS = 150;
export const PROXIMITY_EXIT_RADIUS = 170; // Hysteresis to prevent flickering

// ─── Network ───
export const POSITION_EMIT_INTERVAL = 50; // ms between position broadcasts
export const SERVER_URL = 'http://localhost:3001';

// ─── Chat ───
export const MAX_CHAT_HISTORY = 100;
export const MAX_MESSAGE_LENGTH = 500;

// ─── Visual ───
export const AVATAR_COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4',
  '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
  '#BB8FCE', '#85C1E9', '#F1948A', '#82E0AA',
  '#F0B27A', '#AED6F1', '#D7BDE2', '#A3E4D7',
];

// ─── Map Decorations ───
export const NEBULA_CONFIGS = [
  { x: 500, y: 400, radius: 200, color: 0x7a2dff, alpha: 0.06 },
  { x: 2200, y: 300, radius: 250, color: 0x00d2ff, alpha: 0.05 },
  { x: 1400, y: 1500, radius: 180, color: 0xff2d87, alpha: 0.04 },
  { x: 800, y: 1200, radius: 220, color: 0x00e676, alpha: 0.03 },
  { x: 2500, y: 1600, radius: 160, color: 0xff9100, alpha: 0.05 },
];
