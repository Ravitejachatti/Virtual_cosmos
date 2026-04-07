import { Router } from 'express';
import gameState from '../services/GameStateManager.js';

const router = Router();

// Health check
router.get('/health', (req, res) => {
  res.json({
    status: 'ok',
    uptime: process.uptime(),
    timestamp: Date.now(),
  });
});

// Get online stats
router.get('/stats', (req, res) => {
  res.json({
    onlineCount: gameState.getOnlineCount(),
    users: gameState.getAllUsers().map(u => ({
      id: u.id,
      username: u.username,
    })),
  });
});

export default router;
