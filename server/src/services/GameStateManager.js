/**
 * GameStateManager — In-memory user state management
 * 
 * Primary state lives in-memory for speed (game loop < 16ms).
 * Periodic batch-write to MongoDB for persistence.
 */

const AVATAR_COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4',
  '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
  '#BB8FCE', '#85C1E9', '#F1948A', '#82E0AA',
  '#F0B27A', '#AED6F1', '#D7BDE2', '#A3E4D7',
];

const WORLD_WIDTH = 3000;
const WORLD_HEIGHT = 2000;

class GameStateManager {
  constructor() {
    // Map<socketId, UserState>
    this.users = new Map();
    // Map<odId, socketId> for reverse lookup
    this.userIdToSocket = new Map();
    this._colorIndex = 0;
  }

  /**
   * Register a new user
   */
  addUser(socketId, username) {
    const userId = `user_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    const color = AVATAR_COLORS[this._colorIndex % AVATAR_COLORS.length];
    this._colorIndex++;

    // Random spawn position (centered area)
    const x = 400 + Math.random() * (WORLD_WIDTH - 800);
    const y = 300 + Math.random() * (WORLD_HEIGHT - 600);

    const user = {
      id: userId,
      socketId,
      username,
      color,
      position: { x, y },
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
      this.userIdToSocket.delete(user.id);
      this.users.delete(socketId);
    }
    return user;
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
