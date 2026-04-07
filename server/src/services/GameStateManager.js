/**
 * GameStateManager — In-memory user state management
 */

import User from '../models/User.js';
import { isDBConnected } from '../config/db.js';
import { createAvatarProfile, pickAvatarColor } from '../utils/avatar.js';

const WORLD_WIDTH = 3000;
const WORLD_HEIGHT = 2000;
const POSITION_PERSIST_DELAY_MS = 250;

class GameStateManager {
  constructor() {
    // Map<socketId, UserState>
    this.users = new Map();
    // Map<odId, socketId> for reverse lookup
    this.userIdToSocket = new Map();
    this.positionPersistTimers = new Map();
  }

  _createSpawnPosition() {
    return {
      x: 400 + Math.random() * (WORLD_WIDTH - 800),
      y: 300 + Math.random() * (WORLD_HEIGHT - 600),
    };
  }

  /**
   * Register a new user
   */
  async addUser(socketId, username) {
    const trimmed = username.trim();
    const normalizedUsername = trimmed.toLowerCase();
    const fallbackPosition = this._createSpawnPosition();
    let userId = `user_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
    let color = pickAvatarColor(trimmed);
    let avatar = createAvatarProfile(trimmed, color);
    let position = fallbackPosition;

    if (isDBConnected()) {
      const persistedUser = await User.findOneAndUpdate(
        { normalizedUsername },
        {
          $set: {
            username: trimmed,
            normalizedUsername,
            color,
            avatar,
            socketId,
            isOnline: true,
            lastSeen: new Date(),
          },
          $setOnInsert: {
            position: fallbackPosition,
          },
        },
        {
          new: true,
          upsert: true,
          runValidators: true,
        }
      );

      userId = persistedUser._id.toString();
      color = persistedUser.color;
      avatar = persistedUser.avatar;
      position = persistedUser.position;
    }

    const user = {
      id: userId,
      socketId,
      username: trimmed,
      color,
      avatar,
      position: { x: position.x, y: position.y },
      joinedAt: Date.now(),
    };

    this.users.set(socketId, user);
    this.userIdToSocket.set(userId, socketId);

    return user;
  }

  /**
   * Remove user on disconnect
   */
  removeUser(socketId) {
    const user = this.users.get(socketId);
    if (user) {
      const persistTimer = this.positionPersistTimers.get(socketId);
      if (persistTimer) {
        clearTimeout(persistTimer);
        this.positionPersistTimers.delete(socketId);
      }

      this.userIdToSocket.delete(user.id);
      this.users.delete(socketId);

      if (isDBConnected()) {
        User.findByIdAndUpdate(user.id, {
          $set: {
            position: user.position,
            socketId: null,
            isOnline: false,
            lastSeen: new Date(),
          },
        }).catch((err) => {
          console.error('Failed to persist disconnect:', err.message);
        });
      }
    }
    return user;
  }

  _schedulePositionPersist(socketId, user) {
    if (!isDBConnected()) return;

    const existingTimer = this.positionPersistTimers.get(socketId);
    if (existingTimer) clearTimeout(existingTimer);

    const timer = setTimeout(() => {
      User.findByIdAndUpdate(user.id, {
        $set: {
          position: user.position,
          lastSeen: new Date(),
        },
      }).catch((err) => {
        console.error('Failed to persist position:', err.message);
      }).finally(() => {
        this.positionPersistTimers.delete(socketId);
      });
    }, POSITION_PERSIST_DELAY_MS);

    this.positionPersistTimers.set(socketId, timer);
  }

  /**
   * Update user position
   */
  updatePosition(socketId, x, y) {
    const user = this.users.get(socketId);
    if (user) {
      // Clamp to world boundaries
      user.position.x = Math.max(30, Math.min(WORLD_WIDTH - 30, x));
      user.position.y = Math.max(30, Math.min(WORLD_HEIGHT - 30, y));
      this._schedulePositionPersist(socketId, user);
    }
    return user;
  }

  /**
   * Get user by socket ID
   */
  getUser(socketId) {
    return this.users.get(socketId) || null;
  }

  /**
   * Get user by user ID
   */
  getUserById(userId) {
    const socketId = this.userIdToSocket.get(userId);
    if (socketId) return this.users.get(socketId) || null;
    return null;
  }

  /**
   * Get socket ID for a user ID
   */
  getSocketId(userId) {
    return this.userIdToSocket.get(userId) || null;
  }

  /**
   * Get all online users
   */
  getAllUsers() {
    return Array.from(this.users.values());
  }

  /**
   * Get all users except the given socket
   */
  getOtherUsers(socketId) {
    return this.getAllUsers().filter(u => u.socketId !== socketId);
  }

  /**
   * Calculate distance between two users
   */
  getDistance(userA, userB) {
    const dx = userA.position.x - userB.position.x;
    const dy = userA.position.y - userB.position.y;
    return Math.sqrt(dx * dx + dy * dy);
  }

  /**
   * Check if username is already taken
   */
  isUsernameTaken(username) {
    for (const user of this.users.values()) {
      if (user.username.toLowerCase() === username.toLowerCase()) {
        return true;
      }
    }
    return false;
  }

  /**
   * Get online user count
   */
  getOnlineCount() {
    return this.users.size;
  }
}

// Singleton instance
const gameState = new GameStateManager();
export default gameState;
