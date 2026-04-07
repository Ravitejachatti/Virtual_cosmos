import { useState, useEffect, useRef } from 'react';
import useChatStore from '../store/useChatStore';
import { formatTime } from '../utils/helpers';

export default function ChatPanel({ localUserId, socket }) {
  const rooms = useChatStore((s) => s.rooms);
  const activeRoomId = useChatStore((s) => s.activeRoomId);
  const setActiveRoom = useChatStore((s) => s.setActiveRoom);

  const [inputValue, setInputValue] = useState('');
  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);

  const roomList = Array.from(rooms.entries());
  const activeRoom = activeRoomId ? rooms.get(activeRoomId) : null;

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [activeRoom?.messages?.length]);

  if (roomList.length === 0) return null;

  const handleSend = () => {
    const trimmed = inputValue.trim();
    if (!trimmed || !activeRoomId) return;

    socket.emit('chat-message', {
      roomId: activeRoomId,
      content: trimmed,
    });

    setInputValue('');
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="chat-panel animate-slide-in" id="chat-panel">
      {/* Header */}
      <div style={{
        padding: '16px 20px',
        borderBottom: '1px solid var(--border-subtle)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <span style={{ fontSize: '1.1rem' }}>💬</span>
          <span style={{
            fontWeight: '600',
            fontSize: '0.95rem',
            color: 'var(--text-primary)',
          }}>
            Proximity Chat
          </span>
        </div>
        <span style={{
          fontSize: '0.75rem',
          color: 'var(--accent-green)',
          background: 'rgba(0,230,118,0.1)',
          padding: '3px 10px',
          borderRadius: '10px',
          border: '1px solid rgba(0,230,118,0.2)',
        }}>
          {roomList.length} active
        </span>
      </div>

      {/* Tabs */}
      {roomList.length > 1 && (
        <div style={{
          display: 'flex',
          overflowX: 'auto',
          borderBottom: '1px solid var(--border-subtle)',
          padding: '0 8px',
        }}>
          {roomList.map(([roomId, room]) => (
            <button
              key={roomId}
              className={`chat-tab ${activeRoomId === roomId ? 'active' : ''}`}
              onClick={() => setActiveRoom(roomId)}
              id={`chat-tab-${roomId}`}
            >
              <span style={{
                display: 'inline-block',
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: room.partnerColor,
                marginRight: '6px',
                boxShadow: `0 0 6px ${room.partnerColor}`,
              }} />
              {room.partnerName}
              {room.unread > 0 && (
                <span style={{
                  marginLeft: '6px',
                  background: 'var(--accent-pink)',
                  color: 'white',
                  fontSize: '0.7rem',
                  padding: '1px 6px',
                  borderRadius: '8px',
                }}>
                  {room.unread}
                </span>
              )}
            </button>
          ))}
        </div>
      )}

      {/* Active chat partner info */}
      {activeRoom && (
        <div style={{
          padding: '10px 16px',
          borderBottom: '1px solid var(--border-subtle)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          background: 'rgba(0,0,0,0.2)',
        }}>
          <div style={{
            width: '28px',
            height: '28px',
            borderRadius: '50%',
            background: activeRoom.partnerColor,
            boxShadow: `0 0 10px ${activeRoom.partnerColor}40`,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '0.75rem',
            fontWeight: '700',
            color: 'white',
          }}>
            {activeRoom.partnerName[0].toUpperCase()}
          </div>
          <div>
            <div style={{ fontWeight: '600', fontSize: '0.85rem' }}>
              {activeRoom.partnerName}
            </div>
            <div style={{ fontSize: '0.72rem', color: 'var(--accent-green)' }}>
              ● In proximity
            </div>
          </div>
        </div>
      )}

      {/* Messages */}
      <div style={{
        flex: 1,
        overflowY: 'auto',
        padding: '12px 16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '2px',
      }}>
        {activeRoom && activeRoom.messages.length === 0 && (
          <div style={{
            textAlign: 'center',
            color: 'var(--text-muted)',
            fontSize: '0.85rem',
            padding: '40px 20px',
          }}>
            <div style={{ fontSize: '2rem', marginBottom: '12px' }}>👋</div>
            <p>You're connected with <strong style={{ color: activeRoom.partnerColor }}>
              {activeRoom.partnerName}
            </strong></p>
            <p style={{ marginTop: '6px', fontSize: '0.8rem' }}>
              Say hello! This chat is active while you're nearby.
            </p>
          </div>
        )}

        {activeRoom && activeRoom.messages.map((msg, i) => {
          const isOwn = msg.senderId === localUserId;
          return (
            <div
              key={`${msg.timestamp}-${i}`}
              className={`chat-message ${isOwn ? 'own' : ''}`}
            >
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '3px',
              }}>
                <span style={{
                  fontSize: '0.78rem',
                  fontWeight: '600',
                  color: isOwn ? 'var(--accent-cyan)' : (msg.senderColor || 'var(--text-secondary)'),
                }}>
                  {isOwn ? 'You' : msg.senderName}
                </span>
                <span style={{
                  fontSize: '0.7rem',
                  color: 'var(--text-muted)',
                }}>
                  {formatTime(msg.timestamp)}
                </span>
              </div>
              <p style={{
                fontSize: '0.88rem',
                color: 'var(--text-primary)',
                lineHeight: '1.5',
                wordBreak: 'break-word',
              }}>
                {msg.content}
              </p>
            </div>
          );
        })}
        <div ref={messagesEndRef} />
      </div>

      {/* Input */}
      {activeRoom && (
        <div className="chat-input-wrap">
          <input
            ref={inputRef}
            type="text"
            className="chat-input"
            placeholder="Type a message..."
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onKeyDown={handleKeyDown}
            maxLength={500}
            id="chat-input"
          />
          <button
            className="chat-send-btn"
            onClick={handleSend}
            disabled={!inputValue.trim()}
            id="chat-send-btn"
          >
            Send
          </button>
        </div>
      )}
    </div>
  );
}
