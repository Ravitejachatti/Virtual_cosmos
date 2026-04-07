/**
 * WorldMap — Background rendering: starfield, grid, nebulae, boundaries
 */

import * as PIXI from 'pixi.js';
import { WORLD_WIDTH, WORLD_HEIGHT, NEBULA_CONFIGS } from '../utils/constants.js';
import { SPACE_LOCATIONS } from '../utils/spaceLocations.js';

class WorldMap {
  constructor() {
    this.container = new PIXI.Container();
    this._buildBackground();
    this._buildGrid();
    this._buildNebulae();
    this._buildLocations();
    this._buildBoundary();
    this._buildStars();
  }

  _buildBackground() {
    // Deep space background
    const bg = new PIXI.Graphics();
    bg.rect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    bg.fill({ color: 0x050510 });
    this.container.addChild(bg);
  }

  _buildGrid() {
    const grid = new PIXI.Graphics();
    const spacing = 100;

    for (let x = 0; x <= WORLD_WIDTH; x += spacing) {
      grid.moveTo(x, 0);
      grid.lineTo(x, WORLD_HEIGHT);
    }
    for (let y = 0; y <= WORLD_HEIGHT; y += spacing) {
      grid.moveTo(0, y);
      grid.lineTo(WORLD_WIDTH, y);
    }
    grid.stroke({ color: 0xffffff, width: 0.5, alpha: 0.03 });
    this.container.addChild(grid);
  }

  _buildNebulae() {
    for (const config of NEBULA_CONFIGS) {
      const nebula = new PIXI.Graphics();
      // Multiple layers for a soft nebula effect
      for (let i = 3; i >= 0; i--) {
        const r = config.radius * (1 + i * 0.3);
        nebula.circle(config.x, config.y, r);
        nebula.fill({ color: config.color, alpha: config.alpha * (1 - i * 0.2) });
      }
      this.container.addChild(nebula);
    }
  }

  _buildBoundary() {
    const border = new PIXI.Graphics();
    border.rect(0, 0, WORLD_WIDTH, WORLD_HEIGHT);
    border.stroke({ color: 0x00d2ff, width: 2, alpha: 0.3 });

    // Corner markers
    const cornerSize = 30;
    const corners = [
      [0, 0, cornerSize, 0, 0, cornerSize],
      [WORLD_WIDTH, 0, -cornerSize, 0, 0, cornerSize],
      [0, WORLD_HEIGHT, cornerSize, 0, 0, -cornerSize],
      [WORLD_WIDTH, WORLD_HEIGHT, -cornerSize, 0, 0, -cornerSize],
    ];

    for (const [cx, cy, dx1, dy1, dx2, dy2] of corners) {
      border.moveTo(cx + dx1, cy + dy1);
      border.lineTo(cx, cy);
      border.lineTo(cx + dx2, cy + dy2);
    }
    border.stroke({ color: 0x00d2ff, width: 2, alpha: 0.5 });

    this.container.addChild(border);
  }

  _buildLocations() {
    for (const location of SPACE_LOCATIONS) {
      const zone = new PIXI.Graphics();
      zone.circle(location.x, location.y, location.radius);
      zone.fill({ color: location.color, alpha: 0.035 });
      zone.stroke({ color: location.color, width: 1.5, alpha: 0.18 });
      this.container.addChild(zone);

      const beacon = new PIXI.Graphics();
      beacon.circle(location.x, location.y, 10);
      beacon.fill({ color: location.color, alpha: 0.85 });
      beacon.stroke({ color: 0xffffff, width: 1.4, alpha: 0.25 });
      beacon.circle(location.x, location.y, 22);
      beacon.stroke({ color: location.color, width: 1, alpha: 0.12 });
      this.container.addChild(beacon);

      const label = new PIXI.Text({
        text: location.name,
        style: {
          fontFamily: 'Orbitron, Inter, sans-serif',
          fontSize: 15,
          fontWeight: '700',
          fill: 0xe8f7ff,
          dropShadow: true,
          dropShadowColor: 0x000000,
          dropShadowBlur: 6,
          dropShadowDistance: 0,
          dropShadowAlpha: 0.9,
        },
      });
      label.anchor.set(0.5, 1);
      label.x = location.x;
      label.y = location.y - location.radius - 8;
      this.container.addChild(label);

      const subtitle = new PIXI.Text({
        text: location.description,
        style: {
          fontFamily: 'Inter, sans-serif',
          fontSize: 11,
          fill: 0x8ea8b8,
          dropShadow: true,
          dropShadowColor: 0x000000,
          dropShadowBlur: 4,
          dropShadowDistance: 0,
          dropShadowAlpha: 0.8,
        },
      });
      subtitle.anchor.set(0.5, 1);
      subtitle.x = location.x;
      subtitle.y = label.y + 16;
      this.container.addChild(subtitle);
    }
  }

  _buildStars() {
    const starCount = 300;
    const stars = new PIXI.Graphics();

    for (let i = 0; i < starCount; i++) {
      const x = Math.random() * WORLD_WIDTH;
      const y = Math.random() * WORLD_HEIGHT;
      const radius = Math.random() * 1.5 + 0.5;
      const alpha = Math.random() * 0.5 + 0.1;

      stars.circle(x, y, radius);
      stars.fill({ color: 0xffffff, alpha });
    }

    this.container.addChild(stars);

    // Brighter accent stars
    const brightStars = new PIXI.Graphics();
    const brightColors = [0x00d2ff, 0x7a2dff, 0xff2d87, 0x00e676];

    for (let i = 0; i < 30; i++) {
      const x = Math.random() * WORLD_WIDTH;
      const y = Math.random() * WORLD_HEIGHT;
      const color = brightColors[Math.floor(Math.random() * brightColors.length)];

      brightStars.circle(x, y, 2);
      brightStars.fill({ color, alpha: 0.4 });
      // Glow
      brightStars.circle(x, y, 6);
      brightStars.fill({ color, alpha: 0.08 });
    }

    this.container.addChild(brightStars);
  }

  destroy() {
    this.container.destroy({ children: true });
  }
}

export default WorldMap;
