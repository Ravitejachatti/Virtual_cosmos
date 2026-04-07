# 🌌 Virtual Cosmos

A 2D virtual environment where users move around and interact in real time based on proximity. When users come close → chat connects. When users move away → chat disconnects.

![Tech Stack](https://img.shields.io/badge/React-18-blue) ![Tech Stack](https://img.shields.io/badge/PixiJS-8-green) ![Tech Stack](https://img.shields.io/badge/Socket.IO-4-black) ![Tech Stack](https://img.shields.io/badge/Node.js-Express-brightgreen) ![Tech Stack](https://img.shields.io/badge/MongoDB-Mongoose-darkgreen)

## ✨ Features

- **2D Space Navigation** — Move around a cosmic environment using WASD or Arrow keys
- **Real-Time Multiplayer** — See other users moving in real time via WebSockets
- **Proximity Detection** — Automatic connection when users are within radius (with hysteresis)
- **Chat System** — Text messaging with users in proximity; auto-connect/disconnect
- **Beautiful UI** — Dark cosmic theme with glassmorphism, animations, and glow effects
- **Mini-Map** — Overview of the entire cosmos with all player positions

## 🏗️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18 + Vite |
| 2D Rendering | PixiJS v8 |
| Styling | Tailwind CSS v4 |
| State Management | Zustand |
| Backend | Node.js + Express |
| Real-time | Socket.IO v4 |
| Database | MongoDB + Mongoose |

## 🚀 Setup & Run

### Prerequisites

- Node.js 18+
- MongoDB (optional — falls back to in-memory mode)

### Installation

```bash
# Clone the repo
git clone <repo-url>
cd virtual-cosmos

# Install root dependencies
npm install

# Install all project dependencies
npm run install:all
```

### Running

```bash
# Start both server and client
npm run dev
```

- **Client**: http://localhost:5173
- **Server**: http://localhost:3001

### Environment Variables

Create `server/.env`:

```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/virtual-cosmos
CLIENT_URL=http://localhost:5173
```

## 🎮 How to Use

1. Open the app and enter a username
2. You spawn in the cosmos — use **WASD** or **Arrow Keys** to move
3. See other users as colored circles in real time
4. Move close to another user (within the proximity radius)
5. A **chat panel** automatically appears — start messaging!
6. Move away and the chat disconnects

## 📐 Architecture

```
virtual-cosmos/
├── client/                    # React + Vite + PixiJS frontend
│   └── src/
│       ├── components/        # React UI components
│       ├── game/              # PixiJS game engine
│       ├── store/             # Zustand state management
│       ├── services/          # Socket.IO client
│       └── utils/             # Constants & helpers
├── server/                    # Node.js + Express backend
│   └── src/
│       ├── config/            # DB & env config
│       ├── models/            # Mongoose schemas
│       ├── sockets/           # Socket event handlers
│       ├── services/          # Game state & chat room managers
│       └── routes/            # REST API endpoints
└── package.json               # Root: concurrently scripts
```

### Key Design Decisions

- **Proximity Hysteresis**: Different enter (150px) and exit (170px) radii to prevent connection flickering at boundary
- **In-Memory State**: Game state is kept in-memory for sub-16ms responses; periodic MongoDB sync for persistence
- **Position Interpolation**: Remote players use linear interpolation (lerp) to smooth 20Hz updates to 60fps rendering
- **Server-Side Verification**: Proximity claims are verified server-side to prevent spoofing
- **Deterministic Room IDs**: Chat rooms between two users always use the same ID regardless of who connects first

## 📝 License

MIT
