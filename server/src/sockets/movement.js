/**
 * Movement socket handler — Position update events
 */

const THROTTLE_MS = 50; // Max 20 updates/sec per user
const lastUpdate = new Map();

export function handleMovement(socket, io, gameState) {
  socket.on('position-update', (data) => {
    const now = Date.now();
    const last = lastUpdate.get(socket.id) || 0;

    // Server-side rate limiting
    if (now - last < THROTTLE_MS) return;
    lastUpdate.set(socket.id, now);

    const { x, y } = data;
    if (typeof x !== 'number' || typeof y !== 'number') return;

    const user = gameState.updatePosition(socket.id, x, y);
    if (!user) return;

    // Broadcast to all other users
    socket.broadcast.emit('user-moved', {
      id: user.id,
      position: user.position,
    });
  });
}

export function cleanupMovement(socketId) {
  lastUpdate.delete(socketId);
}
