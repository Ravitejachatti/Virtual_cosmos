import { create } from 'zustand';

const useGameStore = create((set) => ({
  // ─── User State ───
  localUser: null,
  remotePlayers: new Map(),

  // ─── Connection State ───
  isConnected: false,
  isJoined: false,
  onlineCount: 0,

  // ─── Proximity State ───
  connectedUsers: new Set(), // Set of user IDs we're in proximity with

  // ─── Notifications ───
  notifications: [],

  // ─── Actions ───
  setLocalUser: (user) => set({ localUser: user }),

  setJoined: (isJoined) => set({ isJoined }),

  setConnected: (isConnected) => set({ isConnected }),

  setOnlineCount: (count) => set({ onlineCount: count }),

  updateLocalPosition: (x, y) => set((state) => ({
    localUser: state.localUser ? { ...state.localUser, position: { x, y } } : null,
  })),

  addRemotePlayer: (player) => set((state) => {
    const newMap = new Map(state.remotePlayers);
    newMap.set(player.id, player);
    return { remotePlayers: newMap };
  }),

  updateRemotePlayer: (id, data) => set((state) => {
    const newMap = new Map(state.remotePlayers);
    const existing = newMap.get(id);
    if (existing) {
      newMap.set(id, { ...existing, ...data });
    }
    return { remotePlayers: newMap };
  }),

  removeRemotePlayer: (id) => set((state) => {
    const newMap = new Map(state.remotePlayers);
    newMap.delete(id);
    const newConnected = new Set(state.connectedUsers);
    newConnected.delete(id);
    return { remotePlayers: newMap, connectedUsers: newConnected };
  }),

  setRemotePlayers: (players) => set(() => {
    const newMap = new Map();
    players.forEach(p => newMap.set(p.id, p));
    return { remotePlayers: newMap };
  }),

  addConnectedUser: (userId) => set((state) => {
    const newSet = new Set(state.connectedUsers);
    newSet.add(userId);
    return { connectedUsers: newSet };
  }),

  removeConnectedUser: (userId) => set((state) => {
    const newSet = new Set(state.connectedUsers);
    newSet.delete(userId);
    return { connectedUsers: newSet };
  }),

  // ─── Notifications ───
  addNotification: (notification) => set((state) => ({
    notifications: [
      ...state.notifications,
      { ...notification, id: Date.now() + Math.random() },
    ].slice(-5), // Keep last 5
  })),

  removeNotification: (id) => set((state) => ({
    notifications: state.notifications.filter(n => n.id !== id),
  })),

  // ─── Reset ───
  reset: () => set({
    localUser: null,
    remotePlayers: new Map(),
    isConnected: false,
    isJoined: false,
    onlineCount: 0,
    connectedUsers: new Set(),
    notifications: [],
  }),
}));

export default useGameStore;
