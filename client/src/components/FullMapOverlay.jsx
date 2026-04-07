import useGameStore from '../store/useGameStore';
import { WORLD_WIDTH, WORLD_HEIGHT } from '../utils/constants';
import { SPACE_LOCATIONS } from '../utils/spaceLocations.js';

const MAP_WIDTH = 920;
const MAP_HEIGHT = Math.round(MAP_WIDTH * (WORLD_HEIGHT / WORLD_WIDTH));
const SCALE_X = MAP_WIDTH / WORLD_WIDTH;
const SCALE_Y = MAP_HEIGHT / WORLD_HEIGHT;

export default function FullMapOverlay({ onClose }) {
  const localUser = useGameStore((s) => s.localUser);
  const remotePlayers = useGameStore((s) => s.remotePlayers);
  const connectedUsers = useGameStore((s) => s.connectedUsers);

  return (
    <div className="fullmap-overlay" onClick={onClose}>
      <div className="fullmap-panel glass" onClick={(e) => e.stopPropagation()}>
        <div className="fullmap-header">
          <div>
            <div className="fullmap-title">Universe Map</div>
            <div className="fullmap-subtitle">Named locations, explorers, and live positioning</div>
          </div>
          <button className="fullmap-close" onClick={onClose}>Close</button>
        </div>

        <div
          className="fullmap-canvas"
          style={{ width: `${MAP_WIDTH}px`, height: `${MAP_HEIGHT}px` }}
        >
          <div className="fullmap-bg" />

          <svg
            style={{ position: 'absolute', inset: 0 }}
            width={MAP_WIDTH}
            height={MAP_HEIGHT}
          >
            {Array.from({ length: 7 }, (_, i) => (
              <line
                key={`fg-${i}`}
                x1={i * (MAP_WIDTH / 6)}
                y1={0}
                x2={i * (MAP_WIDTH / 6)}
                y2={MAP_HEIGHT}
                stroke="white"
                strokeOpacity={0.05}
                strokeWidth={0.8}
              />
            ))}
            {Array.from({ length: 5 }, (_, i) => (
              <line
                key={`fh-${i}`}
                x1={0}
                y1={i * (MAP_HEIGHT / 4)}
                x2={MAP_WIDTH}
                y2={i * (MAP_HEIGHT / 4)}
                stroke="white"
                strokeOpacity={0.05}
                strokeWidth={0.8}
              />
            ))}
          </svg>

          {SPACE_LOCATIONS.map((location) => (
            <div
              key={location.id}
              className="fullmap-location"
              style={{
                left: `${location.x * SCALE_X}px`,
                top: `${location.y * SCALE_Y}px`,
              }}
            >
              <div
                className="fullmap-location-anchor"
                style={{
                  background: `#${location.color.toString(16).padStart(6, '0')}`,
                  boxShadow: `0 0 14px #${location.color.toString(16).padStart(6, '0')}`,
                }}
              />
              <div className="fullmap-location-line" />
              <div
                className="fullmap-location-tag"
                style={{
                  borderColor: `#${location.color.toString(16).padStart(6, '0')}88`,
                }}
              >
                <div className="fullmap-location-name">{location.name}</div>
                <div className="fullmap-location-desc">{location.description}</div>
              </div>
            </div>
          ))}

          {Array.from(remotePlayers.values()).map((player) => {
            const isConnected = connectedUsers.has(player.id);
            return (
              <div
                key={player.id}
                className={`fullmap-player ${isConnected ? 'connected' : ''}`}
                style={{
                  left: `${player.position.x * SCALE_X}px`,
                  top: `${player.position.y * SCALE_Y}px`,
                  background: `radial-gradient(circle at 35% 35%, ${player.avatar?.accentColor || '#ffffff'} 0%, ${player.color} 72%)`,
                  borderColor: player.avatar?.visorColor || 'rgba(255,255,255,0.7)',
                }}
                title={player.username}
              >
                <span>{player.username}</span>
              </div>
            );
          })}

          {localUser && (
            <div
              className="fullmap-player self"
              style={{
                left: `${localUser.position.x * SCALE_X}px`,
                top: `${localUser.position.y * SCALE_Y}px`,
                background: `radial-gradient(circle at 35% 35%, ${localUser.avatar?.accentColor || '#ffffff'} 0%, ${localUser.color} 72%)`,
                borderColor: localUser.avatar?.visorColor || 'rgba(255,255,255,0.7)',
              }}
              title={localUser.username}
            >
              <span>{localUser.username} (you)</span>
            </div>
          )}
        </div>

        <div className="fullmap-footer">Click outside the panel to close</div>
      </div>
    </div>
  );
}
