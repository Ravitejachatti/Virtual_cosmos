import { useState, useEffect } from 'react';
import useGameStore from '../store/useGameStore';
import { connectSocket, getSocket } from '../services/socket';

function createStars() {
  return Array.from({ length: 80 }, (_, i) => ({
    id: i,
    x: Math.random() * 100,
    y: Math.random() * 100,
    size: Math.random() * 2 + 1,
    duration: (Math.random() * 3 + 2).toFixed(1),
    delay: (Math.random() * 5).toFixed(1),
  }));
}

export default function Landing({ onJoin }) {
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [isConnecting, setIsConnecting] = useState(false);
  const [stars] = useState(() => createStars());
  const onlineCount = useGameStore((s) => s.onlineCount);
  const isConnected = useGameStore((s) => s.isConnected);

  // Listen for online count updates even before joining
  useEffect(() => {
    const socket = connectSocket();
    const setConnected = useGameStore.getState().setConnected;

    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('online-count', (count) => {
      useGameStore.getState().setOnlineCount(count);
    });

    return () => {
      socket.off('connect');
      socket.off('disconnect');
      socket.off('online-count');
    };
  }, []);
  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = username.trim();

    if (trimmed.length < 2) {
      setError('Username must be at least 2 characters');
      return;
    }
    if (trimmed.length > 15) {
      setError('Username must be 15 characters or less');
      return;
    }
    if (!/^[a-zA-Z0-9_-]+$/.test(trimmed)) {
      setError('Only letters, numbers, - and _ allowed');
      return;
    }

    setError('');
    setIsConnecting(true);

    const socket = getSocket();
    socket.emit('join', { username: trimmed }, (response) => {
      if (response.error) {
        setError(response.error);
        setIsConnecting(false);
        return;
      }

      onJoin(response);
    });
  };

  return (
    <div className="landing-bg" style={{
      width: '100vw',
      height: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Twinkling stars */}
      {stars.map((star) => (
        <div
          key={star.id}
          className="star"
          style={{
            left: `${star.x}%`,
            top: `${star.y}%`,
            width: `${star.size}px`,
            height: `${star.size}px`,
            '--duration': `${star.duration}s`,
            '--delay': `${star.delay}s`,
          }}
        />
      ))}

      {/* Floating orbs */}
      <div style={{
        position: 'absolute',
        width: '300px',
        height: '300px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(0,210,255,0.08) 0%, transparent 70%)',
        top: '10%',
        right: '15%',
        animation: 'float 6s ease-in-out infinite',
      }} />
      <div style={{
        position: 'absolute',
        width: '250px',
        height: '250px',
        borderRadius: '50%',
        background: 'radial-gradient(circle, rgba(122,45,255,0.08) 0%, transparent 70%)',
        bottom: '15%',
        left: '10%',
        animation: 'float 8s ease-in-out infinite reverse',
      }} />

      {/* Landing Card */}
      <div className="landing-card animate-slide-up" style={{
        width: '420px',
        maxWidth: '90vw',
        padding: '48px 40px',
        borderRadius: 'var(--radius-xl)',
        textAlign: 'center',
        position: 'relative',
        zIndex: 2,
      }}>
        {/* Logo / Icon */}
        <div style={{
          fontSize: '48px',
          marginBottom: '8px',
          filter: 'drop-shadow(0 0 20px rgba(0,210,255,0.3))',
        }}>
          🌌
        </div>

        {/* Title */}
        <h1 className="cosmic-title" style={{
          fontSize: '2.2rem',
          fontWeight: '800',
          marginBottom: '8px',
          letterSpacing: '2px',
        }}>
          VIRTUAL COSMOS
        </h1>

        <p style={{
          color: 'var(--text-secondary)',
          fontSize: '0.95rem',
          marginBottom: '36px',
          lineHeight: '1.6',
        }}>
          Enter a universe of proximity-based connections.
          <br />
          Move close to chat. Move away to disconnect.
        </p>

        <div style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '24px',
          padding: '8px 12px',
          borderRadius: '999px',
          border: `1px solid ${isConnected ? 'rgba(0,230,118,0.25)' : 'rgba(255,82,82,0.25)'}`,
          background: isConnected ? 'rgba(0,230,118,0.08)' : 'rgba(255,82,82,0.08)',
          color: isConnected ? 'var(--accent-green)' : '#ff8a80',
          fontSize: '0.8rem',
          fontWeight: '600',
        }}>
          <span style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: isConnected ? 'var(--accent-green)' : '#ff5252',
            boxShadow: `0 0 8px ${isConnected ? 'var(--accent-green)' : '#ff5252'}`,
          }} />
          {isConnected ? 'Server connected' : 'Server unavailable'}
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ marginBottom: '24px' }}>
          <div style={{ marginBottom: '16px' }}>
            <input
              type="text"
              className="cosmic-input"
              placeholder="Choose your callsign..."
              value={username}
              onChange={(e) => {
                setUsername(e.target.value);
                setError('');
              }}
              maxLength={15}
              autoFocus
              id="username-input"
            />
          </div>

          {error && (
            <p style={{
              color: '#ff5252',
              fontSize: '0.85rem',
              marginBottom: '12px',
              animation: 'slide-up 0.2s ease-out',
            }}>
              {error}
            </p>
          )}

          <button
            type="submit"
            className="cosmic-btn"
            disabled={isConnecting || username.trim().length < 2}
            id="join-btn"
          >
            {isConnecting ? (
              <span style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}>
                <span style={{ animation: 'spin-slow 1s linear infinite', display: 'inline-block' }}>⟳</span>
                Entering Cosmos...
              </span>
            ) : (
              'Enter the Cosmos →'
            )}
          </button>
        </form>

        {/* Online count */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          color: 'var(--text-muted)',
          fontSize: '0.85rem',
        }}>
          <span style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: 'var(--accent-green)',
            boxShadow: '0 0 8px var(--accent-green)',
          }} />
          <span>{onlineCount} explorer{onlineCount !== 1 ? 's' : ''} online</span>
        </div>

        {/* Controls hint */}
        <div style={{
          marginTop: '28px',
          padding: '16px',
          borderRadius: 'var(--radius-md)',
          background: 'rgba(255,255,255,0.02)',
          border: '1px solid var(--border-subtle)',
        }}>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginBottom: '8px' }}>
            CONTROLS
          </p>
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            gap: '16px',
            color: 'var(--text-secondary)',
            fontSize: '0.85rem',
          }}>
            <span>⌨️ <strong>WASD</strong> / Arrow Keys</span>
            <span>💬 Auto-chat on proximity</span>
          </div>
        </div>
      </div>
    </div>
  );
}
