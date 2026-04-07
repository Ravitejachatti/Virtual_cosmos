import dotenv from 'dotenv';
dotenv.config();

export default {
  PORT: process.env.PORT || 3001,
  MONGODB_URI: process.env.MONGODB_URI || 'mongodb://localhost:27017/virtual-cosmos',
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
};
