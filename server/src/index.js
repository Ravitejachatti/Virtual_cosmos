import express from 'express';
import { createServer } from 'http';
import { Server } from 'socket.io';
import cors from 'cors';

import config from './config/env.js';
import { connectDB } from './config/db.js';
import apiRoutes from './routes/api.js';
import { registerSocketHandlers } from './sockets/handler.js';

// ─── Express Setup ───
const app = express();
app.use(cors({ origin: config.CLIENT_URL }));
app.use(express.json());
app.use('/api', apiRoutes);

// ─── HTTP Server ───
const httpServer = createServer(app);

// ─── Socket.IO Setup ───
const io = new Server(httpServer, {
  cors: {
    origin: config.CLIENT_URL,
    methods: ['GET', 'POST'],
  },
  pingInterval: 10000,
  pingTimeout: 5000,
});

// ─── Register Socket Handlers ───
registerSocketHandlers(io);

// ─── Start Server ───
async function start() {
  // Try connecting to MongoDB (graceful fallback to in-memory)
  await connectDB();

  httpServer.listen(config.PORT, () => {
    console.log('');
    console.log('🌌 ═══════════════════════════════════════════');
    console.log('🌌  Virtual Cosmos Server');
    console.log(`🌌  HTTP:   http://localhost:${config.PORT}`);
    console.log(`🌌  Socket: ws://localhost:${config.PORT}`);
    console.log(`🌌  Client: ${config.CLIENT_URL}`);
    console.log('🌌 ═══════════════════════════════════════════');
    console.log('');
  });
}

start().catch(console.error);
