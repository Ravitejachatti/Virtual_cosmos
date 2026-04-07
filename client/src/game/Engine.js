/**
 * Engine — PixiJS application setup, game loop, camera system
 */

import * as PIXI from 'pixi.js';
import { WORLD_WIDTH, WORLD_HEIGHT, POSITION_EMIT_INTERVAL } from '../utils/constants.js';
import WorldMap from './WorldMap.js';
import Player from './Player.js';
import RemotePlayer from './RemotePlayer.js';
import InputHandler from './InputHandler.js';
import ProximityDetector from './ProximityDetector.js';

class Engine {
  constructor() {
    this.app = null;
    this.worldContainer = null;
    this.player = null;
    this.remotePlayers = new Map(); // Map<userId, RemotePlayer>
    this.inputHandler = new InputHandler();
    this.proximityDetector = new ProximityDetector();
    this.worldMap = null;

    this._lastPositionEmit = 0;
    this._onPositionUpdate = null; // callback
    this._canvasRef = null;
    this._time = 0;
    this._boundGameLoop = this._gameLoop.bind(this);
    this._onResize = null;
  }

  /**
   * Initialize the PixiJS application
   */
  async init(canvasElement) {
    this._canvasRef = canvasElement;

    this.app = new PIXI.Application();
    await this.app.init({
      canvas: canvasElement,
      resizeTo: window,
      background: '#050510',
      antialias: true,
      preference: 'webgl',
      powerPreference: 'high-performance',
      preferWebGLVersion: 2,
      resolution: window.devicePixelRatio || 1,
      autoDensity: true,
    });

    // World container (moves for camera)
    this.worldContainer = new PIXI.Container();
    this.app.stage.addChild(this.worldContainer);

    // Build world map
    this.worldMap = new WorldMap();
    this.worldContainer.addChild(this.worldMap.container);

    // Input handler
    this.inputHandler.init();

    // Handle resize
    this._onResize = () => this.resize();
    window.addEventListener('resize', this._onResize);

    // Start game loop
    this.app.ticker.add(this._boundGameLoop);
  }

  /**
   * Set the local player
   */
  setPlayer(userData) {
    if (this.player) {
      this.worldContainer.removeChild(this.player.container);
      this.player.destroy();
    }

    this.player = new Player(userData);
    this.worldContainer.addChild(this.player.container);
    this._updateCamera();
  }

  /**
   * Add a remote player
   */
  addRemotePlayer(userData) {
    if (this.remotePlayers.has(userData.id)) return;

    const remote = new RemotePlayer(userData);
    this.remotePlayers.set(userData.id, remote);
    this.worldContainer.addChild(remote.container);
  }

  /**
   * Update a remote player's target position
   */
  updateRemotePlayerPosition(userId, x, y) {
    const remote = this.remotePlayers.get(userId);
    if (remote) {
      remote.setTargetPosition(x, y);
    }
  }

  /**
   * Remove a remote player
   */
  removeRemotePlayer(userId) {
    const remote = this.remotePlayers.get(userId);
    if (remote) {
      this.worldContainer.removeChild(remote.container);
      remote.destroy();
      this.remotePlayers.delete(userId);
      this.proximityDetector.removeUser(userId);
    }
  }

  /**
   * Main game loop (60fps)
   */
  _gameLoop(ticker) {
    this._time += ticker.deltaTime * 0.016;

    if (!this.player) return;

    // Update local player position
    const moved = this.player.update(this.inputHandler);
    this.player.animateGlow(this._time);

    // Emit position if moved
    if (moved) {
      const now = Date.now();
      if (now - this._lastPositionEmit >= POSITION_EMIT_INTERVAL) {
        this._lastPositionEmit = now;
        this._onPositionUpdate?.(this.player.position.x, this.player.position.y);
      }
    }

    // Update camera
    if (moved) {
      this._updateCamera();
    }

    // Update remote players (interpolation)
    for (const [, remote] of this.remotePlayers) {
      remote.update(this._time);
    }

    // Build proximity check map
    const remotePositions = new Map();
    for (const [id, remote] of this.remotePlayers) {
      remotePositions.set(id, { position: remote.position });
    }

    // Run proximity detection
    this.proximityDetector.check(this.player, remotePositions);
  }

  /**
   * Camera follows the local player (centered)
   */
  _updateCamera() {
    if (!this.player || !this.app) return;

    const screenW = this.app.screen.width;
    const screenH = this.app.screen.height;

    // Center camera on player
    let camX = -this.player.position.x + screenW / 2;
    let camY = -this.player.position.y + screenH / 2;

    // Clamp camera to world boundaries
    camX = Math.min(0, Math.max(camX, -(WORLD_WIDTH - screenW)));
    camY = Math.min(0, Math.max(camY, -(WORLD_HEIGHT - screenH)));

    this.worldContainer.x = camX;
    this.worldContainer.y = camY;
  }

  /**
   * Set proximity state visuals on remote players
   */
  setRemoteProximity(userId, isClose) {
    const remote = this.remotePlayers.get(userId);
    if (remote) {
      remote.setProximity(isClose);
    }
  }

  /**
   * Handle window resize
   */
  resize() {
    if (!this.app) return;
    this.app.renderer.resize(window.innerWidth, window.innerHeight);
    this._updateCamera();
  }

  /**
   * Set callback for position updates
   */
  onPositionUpdate(cb) {
    this._onPositionUpdate = cb;
  }

  /**
   * Set callbacks for proximity events
   */
  onProximityEnter(cb) {
    this.proximityDetector.onEnter = cb;
  }

  onProximityLeave(cb) {
    this.proximityDetector.onLeave = cb;
  }

  /**
   * Cleanup
   */
  destroy() {
    window.removeEventListener('resize', this._onResize);
    this.inputHandler.destroy();
    this.proximityDetector.reset();

    if (this.player) {
      this.player.destroy();
    }

    for (const [, remote] of this.remotePlayers) {
      remote.destroy();
    }
    this.remotePlayers.clear();

    if (this.worldMap) {
      this.worldMap.destroy();
    }

    if (this.app) {
      this.app.ticker.remove(this._boundGameLoop);
      try {
        this.app.destroy({
          removeView: false,
        }, {
          children: true,
          texture: true,
          textureSource: true,
        });
      } catch (err) {
        console.warn('🔍 PixiJS destroy error (usually safe in StrictMode):', err.message);
      }
      this.app = null;
    }
  }
}

export default Engine;
