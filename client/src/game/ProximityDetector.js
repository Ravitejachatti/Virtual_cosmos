/**
 * ProximityDetector — Distance-based connection detection with hysteresis
 */

import { PROXIMITY_ENTER_RADIUS, PROXIMITY_EXIT_RADIUS } from '../utils/constants.js';
import { distanceSq } from '../utils/helpers.js';

class ProximityDetector {
  constructor() {
    this.connectedIds = new Set();
    this.enterRadiusSq = PROXIMITY_ENTER_RADIUS * PROXIMITY_ENTER_RADIUS;
    this.exitRadiusSq = PROXIMITY_EXIT_RADIUS * PROXIMITY_EXIT_RADIUS;
    this.onEnter = null; // callback(userId)
    this.onLeave = null; // callback(userId)
  }

  /**
   * Check proximity of local player against all remote players.
   * Emits onEnter/onLeave callbacks for state changes.
   */
  check(localPlayer, remotePlayers) {
    if (!localPlayer) return;

    const localX = localPlayer.position.x;
    const localY = localPlayer.position.y;

    // Check each remote player
    for (const [id, remote] of remotePlayers) {
      const dSq = distanceSq(localX, localY, remote.position.x, remote.position.y);

      if (!this.connectedIds.has(id)) {
        // Not connected — check if entering proximity
        if (dSq < this.enterRadiusSq) {
          this.connectedIds.add(id);
          this.onEnter?.(id);
        }
      } else {
        // Already connected — check if leaving proximity (with hysteresis)
        if (dSq > this.exitRadiusSq) {
          this.connectedIds.delete(id);
          this.onLeave?.(id);
        }
      }
    }

    // Clean up connected users who are no longer in remotePlayers
    for (const id of this.connectedIds) {
      if (!remotePlayers.has(id)) {
        this.connectedIds.delete(id);
        this.onLeave?.(id);
      }
    }
  }

  /**
   * Force remove a user (e.g., they disconnected)
   */
  removeUser(userId) {
    if (this.connectedIds.has(userId)) {
      this.connectedIds.delete(userId);
    }
  }

  isConnected(userId) {
    return this.connectedIds.has(userId);
  }

  reset() {
    this.connectedIds.clear();
  }
}

export default ProximityDetector;
