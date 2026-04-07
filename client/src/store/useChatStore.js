import { create } from 'zustand';
import { MAX_CHAT_HISTORY } from '../utils/constants.js';

const useChatStore = create((set) => ({
  // Map<roomId, { partnerId, partnerName, partnerColor, messages[], unread }>
  rooms: new Map(),
  activeRoomId: null,

  // ─── Actions ───
  addRoom: (roomId, partnerInfo, initialMessages = []) => set((state) => {
    const newRooms = new Map(state.rooms);
    if (!newRooms.has(roomId)) {
      newRooms.set(roomId, {
        partnerId: partnerInfo.id,
        partnerName: partnerInfo.username,
        partnerColor: partnerInfo.color,
        partnerAvatar: partnerInfo.avatar || null,
        messages: initialMessages,
        unread: 0,
      });
    } else {
      const existingRoom = newRooms.get(roomId);
      newRooms.set(roomId, {
        ...existingRoom,
        partnerId: partnerInfo.id,
        partnerName: partnerInfo.username,
        partnerColor: partnerInfo.color,
        partnerAvatar: partnerInfo.avatar || null,
        messages: initialMessages.length > 0 ? initialMessages : existingRoom.messages,
      });
    }
    // Auto-activate the first room
    const newActiveId = state.activeRoomId || roomId;
    return { rooms: newRooms, activeRoomId: newActiveId };
  }),

  removeRoom: (roomId) => set((state) => {
    const newRooms = new Map(state.rooms);
    newRooms.delete(roomId);
    
    let newActiveId = state.activeRoomId;
    if (newActiveId === roomId) {
      // Switch to another room or null
      const remaining = Array.from(newRooms.keys());
      newActiveId = remaining.length > 0 ? remaining[0] : null;
    }
    return { rooms: newRooms, activeRoomId: newActiveId };
  }),

  addMessage: (roomId, message) => set((state) => {
    const newRooms = new Map(state.rooms);
    const room = newRooms.get(roomId);
    if (room) {
      const newMessages = [...room.messages, message].slice(-MAX_CHAT_HISTORY);
      const isActive = state.activeRoomId === roomId;
      newRooms.set(roomId, {
        ...room,
        messages: newMessages,
        unread: isActive ? 0 : room.unread + 1,
      });
    }
    return { rooms: newRooms };
  }),

  setActiveRoom: (roomId) => set((state) => {
    const newRooms = new Map(state.rooms);
    const room = newRooms.get(roomId);
    if (room) {
      newRooms.set(roomId, { ...room, unread: 0 });
    }
    return { activeRoomId: roomId, rooms: newRooms };
  }),

  clearUnread: (roomId) => set((state) => {
    const newRooms = new Map(state.rooms);
    const room = newRooms.get(roomId);
    if (room) {
      newRooms.set(roomId, { ...room, unread: 0 });
    }
    return { rooms: newRooms };
  }),

  // ─── Reset ───
  reset: () => set({
    rooms: new Map(),
    activeRoomId: null,
  }),
}));

export default useChatStore;
