/**
 * ChatRoomManager — Manages proximity-based chat rooms
 * 
 * Rooms are created when two users enter proximity.
 * Room IDs are deterministic: sorted user IDs joined.
 */

import { isDBConnected } from '../config/db.js';
import Message from '../models/Message.js';

class ChatRoomManager {
  constructor() {
    // Map<roomId, Set<socketId>>
    this.activeRooms = new Map();
    // Map<roomId, { participants: [{id, username}], messages: [] }>
    this.roomData = new Map();
  }

  /**
   * Generate deterministic room ID for a pair of users
   */
  static getRoomId(userIdA, userIdB) {
    const sorted = [userIdA, userIdB].sort();
    return `room_${sorted[0]}_${sorted[1]}`;
  }

  /**
   * Create or get existing room for two users
   */
  createRoom(userA, userB) {
    const roomId = ChatRoomManager.getRoomId(userA.id, userB.id);

    if (!this.activeRooms.has(roomId)) {
      this.activeRooms.set(roomId, new Set());
      this.roomData.set(roomId, {
        participants: [
          { id: userA.id, username: userA.username, color: userA.color },
          { id: userB.id, username: userB.username, color: userB.color },
        ],
        createdAt: Date.now(),
      });
    }

    this.activeRooms.get(roomId).add(userA.socketId);
    this.activeRooms.get(roomId).add(userB.socketId);

    return roomId;
  }

  /**
   * Remove a user from a room
   */
  leaveRoom(roomId, socketId) {
    const room = this.activeRooms.get(roomId);
    if (room) {
      room.delete(socketId);
      if (room.size === 0) {
        this.destroyRoom(roomId);
      }
    }
  }

  /**
   * Destroy a room
   */
  destroyRoom(roomId) {
    this.activeRooms.delete(roomId);
    this.roomData.delete(roomId);
  }

  /**
   * Get room info
   */
  getRoomInfo(roomId) {
    return this.roomData.get(roomId) || null;
  }

  /**
   * Check if a room exists between two users
   */
  hasRoom(userIdA, userIdB) {
    const roomId = ChatRoomManager.getRoomId(userIdA, userIdB);
    return this.activeRooms.has(roomId);
  }

  /**
   * Get all active rooms for a user (by socketId)
   */
  getUserRooms(socketId) {
    const rooms = [];
    for (const [roomId, members] of this.activeRooms) {
      if (members.has(socketId)) {
        rooms.push({
          roomId,
          ...this.roomData.get(roomId),
        });
      }
    }
    return rooms;
  }

  /**
   * Store a chat message
   */
  async storeMessage(roomId, senderId, senderName, senderColor, content) {
    const message = {
      roomId,
      senderId,
      senderName,
      senderColor,
      content,
      timestamp: Date.now(),
    };

    // Persist to MongoDB if connected
    if (isDBConnected()) {
      try {
        await Message.create(message);
      } catch (err) {
        console.error('Failed to persist message:', err.message);
      }
    }

    return message;
  }

  async getRecentMessages(roomId, limit = 50) {
    if (!isDBConnected()) return [];

    try {
      const messages = await Message.find({ roomId })
        .sort({ timestamp: -1 })
        .limit(limit)
        .lean();

      return messages.reverse().map((message) => ({
        senderId: message.senderId,
        senderName: message.senderName,
        senderColor: message.senderColor || null,
        content: message.content,
        timestamp: message.timestamp instanceof Date
          ? message.timestamp.getTime()
          : new Date(message.timestamp).getTime(),
      }));
    } catch (err) {
      console.error('Failed to load room history:', err.message);
      return [];
    }
  }

  /**
   * Clean up all rooms for a disconnecting user
   */
  cleanupUser(socketId) {
    const roomsToClean = [];
    for (const [roomId, members] of this.activeRooms) {
      if (members.has(socketId)) {
        roomsToClean.push(roomId);
      }
    }
    
    for (const roomId of roomsToClean) {
      this.leaveRoom(roomId, socketId);
    }

    return roomsToClean;
  }
}

const chatRoomManager = new ChatRoomManager();
export default chatRoomManager;
