/**
 * Main socket handler — Orchestrates all socket events
 */

import gameState from '../services/GameStateManager.js';
import chatRoomManager from '../services/ChatRoomManager.js';
import { handleMovement, cleanupMovement } from './movement.js';
import { handleProximity } from './proximity.js';
import { handleChat } from './chat.js';

export function registerSocketHandlers(io) {
  io.on('connection', (socket) => {
    console.log(`🔌 Socket connected: ${socket.id}`);

    // ─── JOIN ───
    socket.on('join', async (data, callback) => {
      const { username } = data;

      if (!username || typeof username !== 'string') {
        return callback?.({ error: 'Username is required' });
      }

      const trimmed = username.trim();
      if (trimmed.length < 2 || trimmed.length > 15) {
        return callback?.({ error: 'Username must be 2-15 characters' });
      }

      // Check if username is taken
      if (gameState.isUsernameTaken(trimmed)) {
        return callback?.({ error: 'Username is already taken' });
      }

      let user;
      try {
        user = await gameState.addUser(socket.id, trimmed);
      } catch (error) {
        console.error('Join failed:', error.message);
        return callback?.({ error: 'Failed to join the cosmos' });
      }

      const allUsers = gameState.getOtherUsers(socket.id).map(u => ({
        id: u.id,
        username: u.username,
        color: u.color,
        avatar: u.avatar,
        position: u.position,
      }));

      // Send welcome to the joining user
      callback?.({
        success: true,
        user: {
          id: user.id,
          username: user.username,
          color: user.color,
          avatar: user.avatar,
          position: user.position,
        },
        users: allUsers,
        onlineCount: gameState.getOnlineCount(),
      });

      // Broadcast to everyone else
      socket.broadcast.emit('user-joined', {
        id: user.id,
        username: user.username,
        color: user.color,
        avatar: user.avatar,
        position: user.position,
      });

      socket.broadcast.emit('online-count', gameState.getOnlineCount());

      console.log(`👤 ${user.username} joined the cosmos (${gameState.getOnlineCount()} online)`);
    });

    // ─── Register sub-handlers ───
    handleMovement(socket, io, gameState);
    handleProximity(socket, io, gameState);
    handleChat(socket, io, gameState);

    // ─── DISCONNECT ───
    socket.on('disconnect', () => {
      const user = gameState.getUser(socket.id);

      if (user) {
        // Cleanup chat rooms
        const rooms = chatRoomManager.cleanupUser(socket.id);
        
        // Notify rooms about disconnection
        for (const roomId of rooms) {
          io.to(roomId).emit('chat-disconnected', { roomId });
        }

        // Remove from game state
        gameState.removeUser(socket.id);

        // Broadcast departure
        socket.broadcast.emit('user-left', { id: user.id });
        socket.broadcast.emit('online-count', gameState.getOnlineCount());

        console.log(`👋 ${user.username} left the cosmos (${gameState.getOnlineCount()} online)`);
      }

      // Cleanup throttle state
      cleanupMovement(socket.id);
    });
  });
}
