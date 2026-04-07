import useGameStore from '../store/useGameStore';
import { WORLD_WIDTH, WORLD_HEIGHT } from '../utils/constants';
import { SPACE_LOCATIONS } from '../utils/spaceLocations.js';

const MINIMAP_WIDTH = 200;
const MINIMAP_HEIGHT = Math.round(MINIMAP_WIDTH * (WORLD_HEIGHT / WORLD_WIDTH));
const SCALE_X = MINIMAP_WIDTH / WORLD_WIDTH;
const SCALE_Y = MINIMAP_HEIGHT / WORLD_HEIGHT;

export default function MiniMap({ onOpen }) {
  const localUser = useGameStore((s) => s.localUser);
  const remotePlayers = useGameStore((s) => s.remotePlayers);
  const connectedUsers = useGameStore((s) => s.connectedUsers);

  const viewportW = (typeof window !== 'undefined' ? window.innerWidth : 1200) * SCALE_X;
  const viewportH = (typeof window !== 'undefined' ? window.innerHeight : 800) * SCALE_Y;

  return (
    <div className="minimap glass" style={{
      width: MINIMAP_WIDTH,
      height: MINIMAP_HEIGHT,
      cursor: 'pointer',
    }} id="minimap" onClick={onOpen} role="button" tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen?.();
        }
      }}>
      {/* World background */}
      <div style={{
        position: 'absolute',
        inset: 0,
        background: 'rgba(5, 5, 16, 0.8)',
        borderRadius: 'inherit',
      }} />

      {/* Grid overlay */}
      <svg
        style={{ position: 'absolute', inset: 0 }}
        width={MINIMAP_WIDTH}
        height={MINIMAP_HEIGHT}
      >
        {/* Grid lines */}
        {Array.from({ length: 6 }, (_, i) => (
          <line
            key={`vg-${i}`}
            x1={i * (MINIMAP_WIDTH / 5)}
            y1={0}
            x2={i * (MINIMAP_WIDTH / 5)}
            y2={MINIMAP_HEIGHT}
            stroke="white"
            strokeOpacity={0.05}
            strokeWidth={0.5}
          />
        ))}
        {Array.from({ length: 5 }, (_, i) => (
          <line
            key={`hg-${i}`}
            x1={0}
            y1={i * (MINIMAP_HEIGHT / 4)}
            x2={MINIMAP_WIDTH}
            y2={i * (MINIMAP_HEIGHT / 4)}
            stroke="white"
            strokeOpacity={0.05}
            strokeWidth={0.5}
          />
        ))}
      </svg>

      {SPACE_LOCATIONS.map((location) => (
        <div
          key={location.id}
          className="minimap-location"
          style={{
            position: 'absolute',
            left: `${location.x * SCALE_X}px`,
            top: `${location.y * SCALE_Y}px`,
            transform: 'translate(-50%, -50%)',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: '2px',
            pointerEvents: 'none',
          }}
        >
          <div style={{
            position: 'absolute',
            left: '50%',
            top: '50%',
            width: '5px',
            height: '5px',
            borderRadius: '50%',
            transform: 'translate(-50%, -50%)',
            background: `#${location.color.toString(16).padStart(6, '0')}`,
            boxShadow: `0 0 8px #${location.color.toString(16).padStart(6, '0')}`,
            border: '1px solid rgba(255,255,255,0.55)',
          }} />
          <div style={{
            width: '7px',
            height: '7px',
            marginTop: '-1px',
            borderRadius: '2px',
            background: 'rgba(5, 5, 16, 0.9)',
            border: `1px solid #${location.color.toString(16).padStart(6, '0')}88`,
            transform: 'rotate(45deg)',
            opacity: 0.95,
          }} />
        </div>
      ))}

      {/* Remote players */}
      {Array.from(remotePlayers.values()).map((player) => {
        const isConn = connectedUsers.has(player.id);
        return (
          <div
            key={player.id}
            className="minimap-dot"
            style={{
              left: `${player.position.x * SCALE_X}px`,
              top: `${player.position.y * SCALE_Y}px`,
              background: `radial-gradient(circle at 35% 35%, ${player.avatar?.accentColor || '#ffffff'} 0%, ${player.color} 75%)`,
              border: `1px solid ${player.avatar?.visorColor || 'rgba(255,255,255,0.7)'}`,
              boxShadow: isConn ? `0 0 6px ${player.color}` : 'none',
              opacity: isConn ? 1 : 0.6,
            }}
          />
        );
      })}

      {/* Local player */}
      {localUser && (
        <>
          {/* Viewport rectangle */}
          <div
            className="minimap-viewport"
            style={{
              left: `${Math.max(0, localUser.position.x * SCALE_X - viewportW / 2)}px`,
              top: `${Math.max(0, localUser.position.y * SCALE_Y - viewportH / 2)}px`,
              width: `${viewportW}px`,
              height: `${viewportH}px`,
            }}
          />
          {/* Player dot (larger, bright) */}
          <div
            className="minimap-dot"
            style={{
              left: `${localUser.position.x * SCALE_X}px`,
              top: `${localUser.position.y * SCALE_Y}px`,
              width: '8px',
              height: '8px',
              background: `radial-gradient(circle at 35% 35%, ${localUser.avatar?.accentColor || '#ffffff'} 0%, ${localUser.color} 75%)`,
              border: `1px solid ${localUser.avatar?.visorColor || 'rgba(255,255,255,0.7)'}`,
              boxShadow: `0 0 8px ${localUser.color}`,
              zIndex: 2,
            }}
          />
        </>
      )}

      {/* Label */}
      <div style={{
        position: 'absolute',
        bottom: '4px',
        right: '6px',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'flex-end',
        gap: '2px',
      }}>
        <div style={{
          fontSize: '0.6rem',
          color: 'var(--text-muted)',
          opacity: 0.6,
        }}>
          MAP
        </div>
        <div style={{
          fontSize: '0.5rem',
          color: 'var(--accent-cyan)',
          opacity: 0.8,
        }}>
          Click to expand
        </div>
      </div>
    </div>
  );
}
