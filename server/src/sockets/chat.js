/**
 * Chat socket handler — Messaging events
 */

import chatRoomManager from '../services/ChatRoomManager.js';

export function handleChat(socket, io, gameState) {
  socket.on('chat-message', async (data) => {
    const { roomId, content } = data;
    if (!roomId || !content || typeof content !== 'string') return;

    // Validate content length
    const trimmed = content.trim();
    if (trimmed.length === 0 || trimmed.length > 500) return;

    const user = gameState.getUser(socket.id);
    if (!user) return;

    // Verify user is in the room
    const userRooms = chatRoomManager.getUserRooms(socket.id);
    const inRoom = userRooms.some(r => r.roomId === roomId);
    if (!inRoom) return;

    // Store message
    const message = await chatRoomManager.storeMessage(
      roomId,
      user.id,
      user.username,
      user.color,
      trimmed
    );

    // Broadcast to room (including sender for confirmation)
    io.to(roomId).emit('chat-message', {
      roomId,
      senderId: user.id,
      senderName: user.username,
      senderColor: user.color,
      content: trimmed,
      timestamp: message.timestamp,
    });
  });
}
