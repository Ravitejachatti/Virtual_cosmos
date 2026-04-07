import useGameStore from '../store/useGameStore';
import { distance } from '../utils/helpers';

export default function UserList() {
  const localUser = useGameStore((s) => s.localUser);
  const remotePlayers = useGameStore((s) => s.remotePlayers);
  const connectedUsers = useGameStore((s) => s.connectedUsers);
  const onlineCount = useGameStore((s) => s.onlineCount);

  const players = Array.from(remotePlayers.values());

  // Sort by distance to local player
  const sortedPlayers = localUser
    ? [...players].sort((a, b) => {
        const distA = distance(localUser.position.x, localUser.position.y, a.position.x, a.position.y);
        const distB = distance(localUser.position.x, localUser.position.y, b.position.x, b.position.y);
        return distA - distB;
      })
    : players;

  return (
    <div className="user-list glass" style={{
      borderRadius: 'var(--radius-lg)',
      padding: '16px',
      maxHeight: 'calc(100vh - 120px)',
      overflowY: 'auto',
    }} id="user-list">
      {/* Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '14px',
      }}>
        <div style={{
          fontWeight: '600',
          fontSize: '0.85rem',
          color: 'var(--text-primary)',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
        }}>
          <span>👥</span>
          <span>Explorers</span>
        </div>
        <span style={{
          fontSize: '0.75rem',
          color: 'var(--accent-cyan)',
          background: 'rgba(0,210,255,0.1)',
          padding: '2px 8px',
          borderRadius: '8px',
        }}>
          {onlineCount}
        </span>
      </div>

      {/* Local user */}
      {localUser && (
        <div className="user-item" style={{
          background: 'rgba(0,210,255,0.06)',
          borderRadius: 'var(--radius-sm)',
          marginBottom: '8px',
        }}>
          <div className="user-dot" style={{
            background: localUser.color,
            boxShadow: `0 0 8px ${localUser.color}`,
          }} />
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: '0.83rem', fontWeight: '600' }}>
              {localUser.username}
              <span style={{
                fontSize: '0.7rem',
                color: 'var(--text-muted)',
                marginLeft: '6px',
              }}>
                (you)
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Divider */}
      {sortedPlayers.length > 0 && (
        <div style={{
          height: '1px',
          background: 'var(--border-subtle)',
          margin: '8px 0',
        }} />
      )}

      {/* Remote players */}
      {sortedPlayers.map((player) => {
        const isConnected = connectedUsers.has(player.id);
        const dist = localUser
          ? Math.round(distance(localUser.position.x, localUser.position.y, player.position.x, player.position.y))
          : 0;

        return (
          <div key={player.id} className="user-item" style={{
            opacity: isConnected ? 1 : 0.7,
          }}>
            <div
              className={`user-dot ${isConnected ? 'connected' : ''}`}
              style={{
                background: player.color,
                color: player.color,
              }}
            />
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{
                fontSize: '0.82rem',
                fontWeight: isConnected ? '600' : '400',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
              }}>
                {player.username}
              </div>
              <div style={{
                fontSize: '0.7rem',
                color: isConnected ? 'var(--accent-green)' : 'var(--text-muted)',
              }}>
                {isConnected ? '● Connected' : `${dist}px away`}
              </div>
            </div>
          </div>
        );
      })}

      {sortedPlayers.length === 0 && (
        <div style={{
          textAlign: 'center',
          color: 'var(--text-muted)',
          fontSize: '0.8rem',
          padding: '20px 10px',
        }}>
          <div style={{ fontSize: '1.5rem', marginBottom: '8px' }}>🌠</div>
          No other explorers yet...
        </div>
      )}
    </div>
  );
}
