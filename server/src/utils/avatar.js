const AVATAR_COLORS = [
  '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4',
  '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F',
  '#BB8FCE', '#85C1E9', '#F1948A', '#82E0AA',
  '#F0B27A', '#AED6F1', '#D7BDE2', '#A3E4D7',
];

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

export function pickAvatarColor(username) {
  const hash = hashString(username.trim().toLowerCase());
  return AVATAR_COLORS[hash % AVATAR_COLORS.length];
}

export function createAvatarProfile(username, suitColor = pickAvatarColor(username)) {
  const normalized = username.trim().toLowerCase();
  const hash = hashString(normalized);

  return {
    initials: username.trim().slice(0, 2).toUpperCase(),
    suitColor,
    skinColor: SKIN_TONES[hash % SKIN_TONES.length],
    visorColor: VISOR_COLORS[hash % VISOR_COLORS.length],
    accentColor: ACCENT_COLORS[hash % ACCENT_COLORS.length],
  };
}
