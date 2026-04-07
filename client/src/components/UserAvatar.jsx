import { getAvatarData } from '../utils/avatar.js';

export default function UserAvatar({ user, size = 34, withGlow = false }) {
  const avatar = getAvatarData(user);
  const scale = size / 34;

  return (
    <div style={{
      width: `${size}px`,
      height: `${size}px`,
      borderRadius: '50%',
      position: 'relative',
      overflow: 'hidden',
      background: `radial-gradient(circle at 30% 25%, ${avatar.accentColor} 0%, ${avatar.suitColor} 72%)`,
      border: `1px solid ${avatar.accentColor}55`,
      boxShadow: withGlow ? `0 0 14px ${avatar.suitColor}55` : 'none',
      flexShrink: 0,
    }}>
      <div style={{
        position: 'absolute',
        left: `${6 * scale}px`,
        top: `${15 * scale}px`,
        width: `${22 * scale}px`,
        height: `${16 * scale}px`,
        borderRadius: `${10 * scale}px ${10 * scale}px ${8 * scale}px ${8 * scale}px`,
        background: avatar.suitColor,
        border: `1px solid ${avatar.accentColor}`,
      }} />
      <div style={{
        position: 'absolute',
        left: `${9 * scale}px`,
        top: `${6 * scale}px`,
        width: `${16 * scale}px`,
        height: `${16 * scale}px`,
        borderRadius: '50%',
        background: avatar.skinColor,
        border: `1px solid ${avatar.accentColor}88`,
      }} />
      <div style={{
        position: 'absolute',
        left: `${10 * scale}px`,
        top: `${10 * scale}px`,
        width: `${14 * scale}px`,
        height: `${7 * scale}px`,
        borderRadius: `${6 * scale}px`,
        background: avatar.visorColor,
        border: `1px solid ${avatar.accentColor}99`,
        boxShadow: `inset 0 1px 0 rgba(255,255,255,0.45)`,
      }} />
      <div style={{
        position: 'absolute',
        right: `${3 * scale}px`,
        bottom: `${3 * scale}px`,
        minWidth: `${11 * scale}px`,
        height: `${11 * scale}px`,
        borderRadius: '999px',
        background: 'rgba(5,5,16,0.72)',
        color: 'white',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: `0 ${2 * scale}px`,
        fontSize: `${6.5 * scale}px`,
        fontWeight: 700,
        letterSpacing: '0.2px',
      }}>
        {avatar.initials}
      </div>
    </div>
  );
}
