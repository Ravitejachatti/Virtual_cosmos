import mongoose from 'mongoose';

const messageSchema = new mongoose.Schema({
  roomId: {
    type: String,
    required: true,
    index: true,
  },
  senderId: {
    type: String,
    required: true,
  },
  senderName: {
    type: String,
    required: true,
  },
  senderColor: {
    type: String,
    default: null,
  },
  content: {
    type: String,
    required: true,
    maxlength: 500,
  },
  timestamp: {
    type: Date,
    default: Date.now,
  },
});

messageSchema.index({ roomId: 1, timestamp: 1 });

const Message = mongoose.model('Message', messageSchema);
export default Message;
