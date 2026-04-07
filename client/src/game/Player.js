/**
 * Player — Local player sprite with movement and rendering via PixiJS
 */

import * as PIXI from 'pixi.js';
import { PLAYER_SPEED, PLAYER_RADIUS, WORLD_WIDTH, WORLD_HEIGHT, PROXIMITY_ENTER_RADIUS } from '../utils/constants.js';
import { clamp, hexToNumber } from '../utils/helpers.js';

class Player {
  constructor(userData) {
    this.id = userData.id;
    this.username = userData.username;
    this.color = userData.color;
    this.colorNum = hexToNumber(this.color);
    this.speed = PLAYER_SPEED;
    this.radius = PLAYER_RADIUS;

    this.position = {
      x: userData.position.x,
      y: userData.position.y,
    };

    // Build sprite
    this.container = new PIXI.Container();
    this._buildSprite();
    this._updateSpritePosition();
  }

  _buildSprite() {
    // Proximity zone (semi-transparent circle)
    this.proximityZone = new PIXI.Graphics();
    this.proximityZone.circle(0, 0, PROXIMITY_ENTER_RADIUS);
    this.proximityZone.fill({ color: this.colorNum, alpha: 0.04 });
    this.proximityZone.stroke({ color: this.colorNum, width: 1, alpha: 0.15 });
    this.container.addChild(this.proximityZone);

    // Glow effect (larger, softer circle)
    this.glow = new PIXI.Graphics();
    this.glow.circle(0, 0, this.radius + 12);
    this.glow.fill({ color: this.colorNum, alpha: 0.15 });
    this.container.addChild(this.glow);

    // Main avatar circle
    this.avatar = new PIXI.Graphics();
    this.avatar.circle(0, 0, this.radius);
    this.avatar.fill({ color: this.colorNum, alpha: 1 });
    this.avatar.stroke({ color: 0xffffff, width: 2, alpha: 0.3 });
    this.container.addChild(this.avatar);

    // Inner highlight (for depth)
    this.highlight = new PIXI.Graphics();
    this.highlight.circle(-4, -5, this.radius * 0.4);
    this.highlight.fill({ color: 0xffffff, alpha: 0.2 });
    this.container.addChild(this.highlight);

    // Username label
    this.nameTag = new PIXI.Text({
      text: this.username,
      style: {
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: 13,
        fontWeight: '600',
        fill: 0xffffff,
        dropShadow: true,
        dropShadowColor: 0x000000,
        dropShadowBlur: 4,
        dropShadowDistance: 0,
        dropShadowAlpha: 0.8,
      },
    });
    this.nameTag.anchor.set(0.5, 1);
    this.nameTag.y = -this.radius - 14;
    this.container.addChild(this.nameTag);

    // "You" label below
    this.youLabel = new PIXI.Text({
      text: '(you)',
      style: {
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: 10,
        fill: 0x888888,
      },
    });
    this.youLabel.anchor.set(0.5, 0);
    this.youLabel.y = this.radius + 6;
    this.container.addChild(this.youLabel);
  }

  _updateSpritePosition() {
    this.container.x = this.position.x;
    this.container.y = this.position.y;
  }

  /**
   * Update position based on input
   */
  update(input) {
    const { dx, dy } = input.getMovement();

    if (dx !== 0 || dy !== 0) {
      this.position.x = clamp(
        this.position.x + dx * this.speed,
        this.radius + 10,
        WORLD_WIDTH - this.radius - 10
      );
      this.position.y = clamp(
        this.position.y + dy * this.speed,
        this.radius + 10,
        WORLD_HEIGHT - this.radius - 10
      );

      this._updateSpritePosition();
      return true; // Position changed
    }
    return false;
  }

  /**
   * Animate the glow effect
   */
  animateGlow(time) {
    const pulse = 0.12 + Math.sin(time * 2) * 0.05;
    this.glow.alpha = pulse;
  }

  setPosition(x, y) {
    this.position.x = x;
    this.position.y = y;
    this._updateSpritePosition();
  }

  destroy() {
    this.container.destroy({ children: true });
  }
}

export default Player;
