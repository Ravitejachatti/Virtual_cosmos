/**
 * RemotePlayer — Other users' sprites with position interpolation
 */

import * as PIXI from 'pixi.js';
import { PLAYER_RADIUS, PROXIMITY_ENTER_RADIUS } from '../utils/constants.js';
import { lerp, hexToNumber } from '../utils/helpers.js';

const LERP_SPEED = 0.15;

class RemotePlayer {
  constructor(userData) {
    this.id = userData.id;
    this.username = userData.username;
    this.color = userData.color;
    this.colorNum = hexToNumber(this.color);
    this.radius = PLAYER_RADIUS;
    this.isInProximity = false;

    this.position = {
      x: userData.position.x,
      y: userData.position.y,
    };

    this.targetPosition = {
      x: userData.position.x,
      y: userData.position.y,
    };

    this.container = new PIXI.Container();
    this._buildSprite();
    this._updateSpritePosition();
  }

  _buildSprite() {
    // Proximity zone (very subtle for remote players)
    this.proximityZone = new PIXI.Graphics();
    this.proximityZone.circle(0, 0, PROXIMITY_ENTER_RADIUS);
    this.proximityZone.fill({ color: this.colorNum, alpha: 0.02 });
    this.proximityZone.stroke({ color: this.colorNum, width: 1, alpha: 0.08 });
    this.container.addChild(this.proximityZone);

    // Glow effect
    this.glow = new PIXI.Graphics();
    this.glow.circle(0, 0, this.radius + 10);
    this.glow.fill({ color: this.colorNum, alpha: 0.1 });
    this.container.addChild(this.glow);

    // Main avatar circle
    this.avatar = new PIXI.Graphics();
    this.avatar.circle(0, 0, this.radius);
    this.avatar.fill({ color: this.colorNum, alpha: 0.9 });
    this.avatar.stroke({ color: 0xffffff, width: 1.5, alpha: 0.25 });
    this.container.addChild(this.avatar);

    // Inner highlight
    this.highlight = new PIXI.Graphics();
    this.highlight.circle(-3, -4, this.radius * 0.35);
    this.highlight.fill({ color: 0xffffff, alpha: 0.15 });
    this.container.addChild(this.highlight);

    // Username label
    this.nameTag = new PIXI.Text({
      text: this.username,
      style: {
        fontFamily: 'Inter, system-ui, sans-serif',
        fontSize: 12,
        fontWeight: '500',
        fill: 0xccccdd,
        dropShadow: true,
        dropShadowColor: 0x000000,
        dropShadowBlur: 4,
        dropShadowDistance: 0,
        dropShadowAlpha: 0.8,
      },
    });
    this.nameTag.anchor.set(0.5, 1);
    this.nameTag.y = -this.radius - 12;
    this.container.addChild(this.nameTag);

    // Connection indicator (hidden by default)
    this.connectionLine = new PIXI.Graphics();
    this.connectionLine.visible = false;
    this.container.addChild(this.connectionLine);
  }

  _updateSpritePosition() {
    this.container.x = this.position.x;
    this.container.y = this.position.y;
  }

  /**
   * Set the target position for interpolation
   */
  setTargetPosition(x, y) {
    this.targetPosition.x = x;
    this.targetPosition.y = y;
  }

  /**
   * Update with interpolation (called every frame)
   */
  update(time) {
    // Smooth interpolation toward target
    this.position.x = lerp(this.position.x, this.targetPosition.x, LERP_SPEED);
    this.position.y = lerp(this.position.y, this.targetPosition.y, LERP_SPEED);
    this._updateSpritePosition();

    // Animate glow
    const pulse = this.isInProximity ? 0.2 + Math.sin(time * 3) * 0.08 : 0.08;
    this.glow.alpha = pulse;
  }

  /**
   * Set proximity state (visual feedback)
   */
  setProximity(isClose) {
    this.isInProximity = isClose;
    
    // Enhance visual when in proximity
    this.proximityZone.alpha = isClose ? 1.5 : 1;
    this.nameTag.style.fill = isClose ? 0xffffff : 0xccccdd;
    this.avatar.alpha = isClose ? 1 : 0.9;
  }

  destroy() {
    this.container.destroy({ children: true });
  }
}

export default RemotePlayer;
