import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  username: {
    type: String,
    required: true,
    trim: true,
    minlength: 2,
    maxlength: 15,
  },
  normalizedUsername: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  color: {
    type: String,
    required: true,
  },
  avatar: {
    initials: { type: String, required: true },
    suitColor: { type: String, required: true },
    skinColor: { type: String, required: true },
    visorColor: { type: String, required: true },
    accentColor: { type: String, required: true },
  },
  position: {
    x: { type: Number, default: 0 },
    y: { type: Number, default: 0 },
  },
  socketId: {
    type: String,
    default: null,
  },
  isOnline: {
    type: Boolean,
    default: false,
  },
  lastSeen: {
    type: Date,
    default: Date.now,
  },
}, {
  timestamps: true,
});

userSchema.index({ isOnline: 1 });
userSchema.index({ socketId: 1 });
userSchema.index({ normalizedUsername: 1 }, { unique: true });

const User = mongoose.model('User', userSchema);
export default User;
