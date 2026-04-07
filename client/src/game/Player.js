/**
 * Player — Local player sprite with movement and rendering via PixiJS
 */

import * as PIXI from 'pixi.js';
import { PLAYER_SPEED, PLAYER_RADIUS, WORLD_WIDTH, WORLD_HEIGHT, PROXIMITY_ENTER_RADIUS } from '../utils/constants.js';
import { clamp, hexToNumber } from '../utils/helpers.js';
import { getAvatarData } from '../utils/avatar.js';

class Player {
  constructor(userData) {
    this.id = userData.id;
    this.username = userData.username;
    this.color = userData.color;
    this.colorNum = hexToNumber(this.color);
    this.avatarData = getAvatarData(userData);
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

    this.shadow = new PIXI.Graphics();
    this.shadow.ellipse(0, this.radius + 8, this.radius * 0.85, this.radius * 0.35);
    this.shadow.fill({ color: 0x000000, alpha: 0.18 });
    this.container.addChild(this.shadow);

    this.backpack = new PIXI.Graphics();
    this.backpack.rect(-this.radius - 3, -4, 8, 20);
    this.backpack.fill({ color: hexToNumber(this.avatarData.accentColor), alpha: 0.85 });
    this.backpack.stroke({ color: 0xffffff, width: 1, alpha: 0.2 });
    this.container.addChild(this.backpack);

    this.body = new PIXI.Graphics();
    this.body.ellipse(0, 8, this.radius * 0.82, this.radius * 0.95);
    this.body.fill({ color: this.colorNum, alpha: 1 });
    this.body.stroke({ color: hexToNumber(this.avatarData.accentColor), width: 2, alpha: 0.55 });
    this.container.addChild(this.body);

    this.head = new PIXI.Graphics();
    this.head.circle(0, -this.radius + 2, this.radius * 0.62);
    this.head.fill({ color: hexToNumber(this.avatarData.skinColor), alpha: 1 });
    this.head.stroke({ color: 0xffffff, width: 1.2, alpha: 0.18 });
    this.container.addChild(this.head);

    this.visor = new PIXI.Graphics();
    this.visor.ellipse(0, -this.radius + 2, this.radius * 0.43, this.radius * 0.24);
    this.visor.fill({ color: hexToNumber(this.avatarData.visorColor), alpha: 0.95 });
    this.visor.stroke({ color: hexToNumber(this.avatarData.accentColor), width: 1.2, alpha: 0.65 });
    this.container.addChild(this.visor);

    this.badge = new PIXI.Graphics();
    this.badge.circle(this.radius * 0.2, 8, this.radius * 0.15);
    this.badge.fill({ color: hexToNumber(this.avatarData.accentColor), alpha: 1 });
    this.container.addChild(this.badge);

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
    this.visor.alpha = 0.92 + Math.sin(time * 2.2) * 0.05;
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
