import mongoose from 'mongoose';

const chatRoomSchema = new mongoose.Schema({
  roomId: {
    type: String,
    required: true,
    unique: true,
  },
  participants: [{
    userId: String,
    username: String,
  }],
  isActive: {
    type: Boolean,
    default: true,
  },
  closedAt: {
    type: Date,
    default: null,
  },
}, {
  timestamps: true,
});

chatRoomSchema.index({ roomId: 1 });
chatRoomSchema.index({ isActive: 1 });

const ChatRoom = mongoose.model('ChatRoom', chatRoomSchema);
export default ChatRoom;
