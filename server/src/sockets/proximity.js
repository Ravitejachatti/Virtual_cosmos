/**
 * Proximity socket handler — Connection/disconnection events
 */

import chatRoomManager from '../services/ChatRoomManager.js';

const PROXIMITY_RADIUS = 170; // Server-side verification radius (slightly larger for tolerance)

export function handleProximity(socket, io, gameState) {
  socket.on('proximity-enter', async (data) => {
    const { targetUserId } = data;
    if (!targetUserId) return;

    const localUser = gameState.getUser(socket.id);
    const targetUser = gameState.getUserById(targetUserId);

    if (!localUser || !targetUser) return;

    // Server-side distance verification
    const distance = gameState.getDistance(localUser, targetUser);
    if (distance > PROXIMITY_RADIUS) return;

    // Check if room already exists
    if (chatRoomManager.hasRoom(localUser.id, targetUser.id)) return;

    // Create chat room
    const roomId = chatRoomManager.createRoom(localUser, targetUser);

    // Join Socket.IO room
    const targetSocketId = gameState.getSocketId(targetUser.id);
    socket.join(roomId);
    if (targetSocketId) {
      const targetSocket = io.sockets.sockets.get(targetSocketId);
      if (targetSocket) {
        targetSocket.join(roomId);
      }
    }

    // Notify both users
    const roomInfo = chatRoomManager.getRoomInfo(roomId);
    const messages = await chatRoomManager.getRecentMessages(roomId);

    socket.emit('chat-connected', {
      roomId,
      partner: {
        id: targetUser.id,
        username: targetUser.username,
        color: targetUser.color,
        avatar: targetUser.avatar,
      },
      participants: roomInfo.participants,
      messages,
    });

    if (targetSocketId) {
      io.to(targetSocketId).emit('chat-connected', {
        roomId,
        partner: {
          id: localUser.id,
          username: localUser.username,
          color: localUser.color,
          avatar: localUser.avatar,
        },
        participants: roomInfo.participants,
        messages,
      });
    }
  });

  socket.on('proximity-leave', (data) => {
    const { targetUserId } = data;
    if (!targetUserId) return;

    const localUser = gameState.getUser(socket.id);
    if (!localUser) return;

    const roomId = chatRoomManager.constructor.getRoomId(localUser.id, targetUserId);

    if (!chatRoomManager.activeRooms.has(roomId)) return;

    // Leave Socket.IO room
    socket.leave(roomId);
    const targetSocketId = gameState.getSocketId(targetUserId);
    if (targetSocketId) {
      const targetSocket = io.sockets.sockets.get(targetSocketId);
      if (targetSocket) {
        targetSocket.leave(roomId);
      }
    }

    // Notify both users
    socket.emit('chat-disconnected', { roomId });
    if (targetSocketId) {
      io.to(targetSocketId).emit('chat-disconnected', { roomId });
    }

    // Cleanup room
    chatRoomManager.destroyRoom(roomId);
  });
}
