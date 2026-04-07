/**
 * Generate a deterministic color from a username string
 */
export function generateColor(username) {
  let hash = 0;
  for (let i = 0; i < username.length; i++) {
    hash = username.charCodeAt(i) + ((hash << 5) - hash);
  }
  const h = Math.abs(hash) % 360;
  return `hsl(${h}, 70%, 60%)`;
}

/**
 * Format a timestamp for chat messages
 */
export function formatTime(timestamp) {
  const date = new Date(timestamp);
  return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

/**
 * Linear interpolation
 */
export function lerp(start, end, t) {
  return start + (end - start) * t;
}

/**
 * Clamp a value between min and max
 */
export function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

/**
 * Calculate squared distance between two points (avoids sqrt)
 */
export function distanceSq(x1, y1, x2, y2) {
  const dx = x1 - x2;
  const dy = y1 - y2;
  return dx * dx + dy * dy;
}

/**
 * Calculate distance between two points
 */
export function distance(x1, y1, x2, y2) {
  return Math.sqrt(distanceSq(x1, y1, x2, y2));
}

/**
 * Convert hex color to PixiJS numeric color
 */
export function hexToNumber(hex) {
  return parseInt(hex.replace('#', ''), 16);
}

/**
 * Generate a unique room ID for a pair of users
 */
export function getRoomId(userIdA, userIdB) {
  const sorted = [userIdA, userIdB].sort();
  return `room_${sorted[0]}_${sorted[1]}`;
}
