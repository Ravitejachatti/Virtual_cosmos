import { useRef, useEffect, useState } from 'react';
import Engine from '../game/Engine';
import useGameStore from '../store/useGameStore';
import useChatStore from '../store/useChatStore';
import { getSocket } from '../services/socket';
import ChatPanel from './ChatPanel';
import UserList from './UserList';
import MiniMap from './MiniMap';
import Notification from './Notification';
import FullMapOverlay from './FullMapOverlay';
import { getCurrentLocation } from '../utils/spaceLocations.js';

export default function Cosmos() {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const socketRef = useRef(null);
  const [socketInstance] = useState(() => getSocket());
  const [engineStatus, setEngineStatus] = useState('loading');
  const [isMapOpen, setIsMapOpen] = useState(false);

  const localUser = useGameStore((s) => s.localUser);
  const localUserId = localUser?.id;
  const isConnected = useGameStore((s) => s.isConnected);
  const onlineCount = useGameStore((s) => s.onlineCount);
  const activeConnectionsCount = useGameStore((s) => s.connectedUsers.size);
  const activeRoomsCount = useChatStore((s) => s.rooms.size);
  const currentLocation = localUser?.position
    ? getCurrentLocation(localUser.position.x, localUser.position.y)
    : null;

  // Initialize engine and socket listeners
  useEffect(() => {
    if (!canvasRef.current || !localUserId) return;

    const currentLocalUser = useGameStore.getState().localUser;
    if (!currentLocalUser) return;

    const initialUser = {
      id: currentLocalUser.id,
      username: currentLocalUser.username,
      color: currentLocalUser.color,
      position: { ...currentLocalUser.position },
    };

    let isActive = true;
    const socket = socketInstance;
    socketRef.current = socket;

    const engine = new Engine();
    engineRef.current = engine;

    const {
      addRemotePlayer,
      updateRemotePlayer,
      removeRemotePlayer,
      setOnlineCount,
      setConnected,
      addConnectedUser,
      removeConnectedUser,
      addNotification,
      updateLocalPosition,
    } = useGameStore.getState();

    const {
      addRoom,
      removeRoom,
      addMessage,
    } = useChatStore.getState();

    // Initialize PixiJS engine
    engine.init(canvasRef.current).then(() => {
      if (!isActive) return;

      // Set local player
      engine.setPlayer(initialUser);

      // Add existing remote players
      const currentRemote = useGameStore.getState().remotePlayers;
      for (const [, player] of currentRemote) {
        engine.addRemotePlayer(player);
      }

      // ─── Position Update Callback ───
      engine.onPositionUpdate((x, y) => {
        if (!isActive) return;
        socket.emit('position-update', { x, y });
        updateLocalPosition(x, y);
      });

      // ─── Proximity Callbacks ───
      engine.onProximityEnter((userId) => {
        if (!isActive) return;
        const remote = useGameStore.getState().remotePlayers.get(userId);
        if (!remote) return;

        socket.emit('proximity-enter', { targetUserId: userId });
        addConnectedUser(userId);
        engine.setRemoteProximity(userId, true);

        addNotification({
          message: `Connected with ${remote.username}`,
          type: 'success',
          icon: '🔗',
        });
      });

      engine.onProximityLeave((userId) => {
        if (!isActive) return;
        const remote = useGameStore.getState().remotePlayers.get(userId);
        const username = remote?.username || 'User';

        socket.emit('proximity-leave', { targetUserId: userId });
        removeConnectedUser(userId);
        engine.setRemoteProximity(userId, false);

        addNotification({
          message: `Disconnected from ${username}`,
          type: 'warning',
          icon: '🔌',
        });
      });

      setEngineStatus('ready');
    }).catch(err => {
      if (!isActive) return;
      console.error('PixiJS Init Error:', err);
      setEngineStatus('error');
    });

    // ─── Socket Event Handlers ───
    const handleJoined = (data) => {
      if (!isActive) return;
      addRemotePlayer(data);
      if (engineRef.current) engineRef.current.addRemotePlayer(data);
      addNotification({
        message: `${data.username} entered the cosmos`,
        type: 'info',
        icon: '✨',
      });
    };

    const handleMoved = (data) => {
      if (!isActive) return;
      updateRemotePlayer(data.id, { position: data.position });
      if (engineRef.current) engineRef.current.updateRemotePlayerPosition(data.id, data.position.x, data.position.y);
    };

    const handleLeft = (data) => {
      if (!isActive) return;
      const player = useGameStore.getState().remotePlayers.get(data.id);
      if (player) {
        addNotification({
          message: `${player.username} left the cosmos`,
          type: 'info',
          icon: '💫',
        });
      }
      removeRemotePlayer(data.id);
      if (engineRef.current) engineRef.current.removeRemotePlayer(data.id);
    };

    const handleOnlineCount = (count) => {
      if (!isActive) return;
      setOnlineCount(count);
    };

    const handleSocketConnect = () => {
      if (!isActive) return;
      setConnected(true);
    };

    const handleSocketDisconnect = (reason) => {
      if (!isActive) return;
      setConnected(false);
      addNotification({
        message: `Realtime connection lost${reason ? `: ${reason}` : ''}`,
        type: 'warning',
        icon: '📡',
      });
    };

    const handleSocketConnectError = () => {
      if (!isActive) return;
      setConnected(false);
    };

    const handleChatConnected = (data) => {
      if (!isActive) return;
      addRoom(data.roomId, data.partner, data.messages || []);
    };

    const handleChatDisconnected = (data) => {
      if (!isActive) return;
      removeRoom(data.roomId);
    };

    const handleChatMessage = (data) => {
      if (!isActive) return;
      addMessage(data.roomId, {
        senderId: data.senderId,
        senderName: data.senderName,
        senderColor: data.senderColor,
        content: data.content,
        timestamp: data.timestamp,
      });
    };

    socket.on('user-joined', handleJoined);
    socket.on('user-moved', handleMoved);
    socket.on('user-left', handleLeft);
    socket.on('online-count', handleOnlineCount);
    socket.on('connect', handleSocketConnect);
    socket.on('disconnect', handleSocketDisconnect);
    socket.on('connect_error', handleSocketConnectError);
    socket.on('chat-connected', handleChatConnected);
    socket.on('chat-disconnected', handleChatDisconnected);
    socket.on('chat-message', handleChatMessage);

    // ─── Cleanup ───
    return () => {
      isActive = false;
      socket.off('user-joined', handleJoined);
      socket.off('user-moved', handleMoved);
      socket.off('user-left', handleLeft);
      socket.off('online-count', handleOnlineCount);
      socket.off('connect', handleSocketConnect);
      socket.off('disconnect', handleSocketDisconnect);
      socket.off('connect_error', handleSocketConnectError);
      socket.off('chat-connected', handleChatConnected);
      socket.off('chat-disconnected', handleChatDisconnected);
      socket.off('chat-message', handleChatMessage);
      
      if (engineRef.current) {
        engineRef.current.destroy();
        engineRef.current = null;
      }

      socketRef.current = null;
    };
  }, [localUserId, socketInstance]);

  return (
    <div style={{
      width: '100vw',
      height: '100vh',
      position: 'relative',
      overflow: 'hidden',
      background: '#050510',
    }} id="cosmos-view">
      <canvas
        ref={canvasRef}
        style={{
          position: 'absolute',
          inset: 0,
          outline: 'none',
          opacity: engineStatus === 'ready' ? 1 : 0,
          transition: 'opacity 0.2s ease',
        }}
        tabIndex={0}
        id="game-canvas"
      />

      {engineStatus !== 'ready' && (
        <div style={{
          position: 'absolute',
          inset: 0,
          zIndex: 5,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: 'radial-gradient(circle at center, rgba(10,10,26,0.45), rgba(5,5,16,0.92))',
          color: 'var(--text-primary)',
          textAlign: 'center',
          padding: '24px',
        }}>
          <div className="glass" style={{
            padding: '20px 24px',
            borderRadius: 'var(--radius-lg)',
            maxWidth: '420px',
          }}>
            <div style={{ fontSize: '1.15rem', fontWeight: 700, marginBottom: '8px' }}>
              {engineStatus === 'error' ? 'Workspace failed to initialize' : 'Initializing workspace...'}
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.9rem', lineHeight: 1.6 }}>
              {engineStatus === 'error'
                ? 'The scene could not start. Check the browser console for the PixiJS error details.'
                : 'Connecting the scene, loading the map, and placing your explorer in the cosmos.'}
            </div>
          </div>
        </div>
      )}

      <div className="status-bar glass" style={{
        padding: '10px 16px',
        borderRadius: 'var(--radius-md)',
        display: 'flex',
        alignItems: 'center',
        gap: '14px',
      }}>
        <div style={{
          fontFamily: 'Orbitron, monospace',
          fontWeight: '700',
          fontSize: '0.85rem',
          background: 'linear-gradient(135deg, var(--accent-cyan), var(--accent-purple))',
          WebkitBackgroundClip: 'text',
          WebkitTextFillColor: 'transparent',
        }}>
          COSMOS
        </div>
        <div style={{ width: '1px', height: '16px', background: 'var(--border-subtle)' }} />
        <div style={{ fontSize: '0.78rem', color: 'var(--text-secondary)' }}>{localUser?.username}</div>
        <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)' }}>
          ({Math.round(localUser?.position?.x || 0)}, {Math.round(localUser?.position?.y || 0)})
        </div>
        {currentLocation && (
          <>
            <div style={{ width: '1px', height: '16px', background: 'var(--border-subtle)' }} />
            <div style={{ fontSize: '0.72rem', color: 'var(--accent-cyan)' }}>
              {currentLocation.name}
            </div>
          </>
        )}
      </div>

      <div style={{
        position: 'absolute',
        top: '16px',
        right: '16px',
        zIndex: 15,
        display: 'flex',
        gap: '10px',
        flexWrap: 'wrap',
        justifyContent: 'flex-end',
        maxWidth: 'min(480px, calc(100vw - 32px))',
      }}>
        <div className="glass" style={{
          padding: '10px 14px',
          borderRadius: 'var(--radius-md)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          color: isConnected ? 'var(--accent-green)' : '#ff8a80',
        }}>
          <span style={{
            width: '8px',
            height: '8px',
            borderRadius: '50%',
            background: isConnected ? 'var(--accent-green)' : '#ff5252',
            boxShadow: `0 0 8px ${isConnected ? 'var(--accent-green)' : '#ff5252'}`,
          }} />
          <span style={{ fontSize: '0.76rem', fontWeight: 600 }}>
            {isConnected ? 'Realtime connected' : 'Realtime offline'}
          </span>
        </div>

        <div className="glass" style={{
          padding: '10px 14px',
          borderRadius: 'var(--radius-md)',
          display: 'flex',
          alignItems: 'center',
          gap: '14px',
          color: 'var(--text-secondary)',
          fontSize: '0.76rem',
        }}>
          <span>{onlineCount} online</span>
          <span>{activeConnectionsCount} active links</span>
          <span>{activeRoomsCount} chat room{activeRoomsCount === 1 ? '' : 's'}</span>
        </div>
      </div>

      <div style={{
        position: 'absolute',
        bottom: '16px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 15,
      }}>
        <div className="glass" style={{
          padding: '8px 16px',
          borderRadius: 'var(--radius-md)',
          fontSize: '0.72rem',
          color: 'var(--text-muted)',
          display: 'flex',
          gap: '12px',
        }}>
          <span>WASD / Arrows to move</span>
          <span>•</span>
          <span>Get close to others to chat</span>
        </div>
      </div>

      <UserList />
      <MiniMap onOpen={() => setIsMapOpen(true)} />
      <Notification />
      {socketInstance && (
        <ChatPanel localUserId={localUser?.id} socket={socketInstance} />
      )}
      {isMapOpen && <FullMapOverlay onClose={() => setIsMapOpen(false)} />}
    </div>
  );
}
