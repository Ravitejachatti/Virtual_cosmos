export const SPACE_LOCATIONS = [
  { id: 'sol-hub', name: 'Sol Hub', x: 520, y: 420, radius: 150, color: 0x00d2ff, description: 'Main rendezvous point near the Solar relay.' },
  { id: 'mars-colony', name: 'Mars Colony', x: 980, y: 720, radius: 130, color: 0xff6b6b, description: 'A busy frontier colony and exploration hub.' },
  { id: 'europa-station', name: 'Europa Station', x: 1480, y: 500, radius: 140, color: 0xaee8ff, description: 'Ice-orbit observatory and comms station.' },
  { id: 'orion-gate', name: 'Orion Gate', x: 2120, y: 360, radius: 170, color: 0x7a2dff, description: 'Deep-space transit lane into the Orion corridor.' },
  { id: 'titan-docks', name: 'Titan Docks', x: 2480, y: 780, radius: 150, color: 0xff9100, description: 'Freighter docks and convoy staging point.' },
  { id: 'andromeda-port', name: 'Andromeda Port', x: 720, y: 1430, radius: 180, color: 0x45b7d1, description: 'Long-range expedition launch terminal.' },
  { id: 'nebula-forge', name: 'Nebula Forge', x: 1630, y: 1520, radius: 160, color: 0xff2d87, description: 'A collaborative build zone inside a luminous cloud.' },
  { id: 'kepler-crossing', name: 'Kepler Crossing', x: 2420, y: 1500, radius: 170, color: 0x00e676, description: 'Meeting point for roaming explorers.' },
];

export function getCurrentLocation(x, y) {
  return SPACE_LOCATIONS.find((location) => {
    const dx = x - location.x;
    const dy = y - location.y;
    return (dx * dx) + (dy * dy) <= location.radius * location.radius;
  }) || null;
}
