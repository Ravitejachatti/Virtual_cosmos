const SKIN_TONES = ['#F9D7C3', '#E7B98A', '#C98A62', '#8C5A3C'];
const VISOR_COLORS = ['#AEE8FF', '#C7F1FF', '#B8E7FF', '#D4F4FF'];
const ACCENT_COLORS = ['#FFD166', '#FF9F1C', '#2EC4B6', '#E71D36', '#7B2CBF', '#00BBF9'];

function hashString(value) {
  let hash = 0;
  for (let i = 0; i < value.length; i++) {
    hash = (hash << 5) - hash + value.charCodeAt(i);
    hash |= 0;
  }
  return Math.abs(hash);
}

export function getAvatarData(user) {
  const username = user?.username || 'User';
  const color = user?.color || '#4ECDC4';
  const normalized = username.trim().toLowerCase();
  const hash = hashString(normalized);

  return {
    initials: user?.avatar?.initials || username.trim().slice(0, 2).toUpperCase(),
    suitColor: user?.avatar?.suitColor || color,
    skinColor: user?.avatar?.skinColor || SKIN_TONES[hash % SKIN_TONES.length],
    visorColor: user?.avatar?.visorColor || VISOR_COLORS[hash % VISOR_COLORS.length],
    accentColor: user?.avatar?.accentColor || ACCENT_COLORS[hash % ACCENT_COLORS.length],
  };
}
