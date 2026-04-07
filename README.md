# Virtual Cosmos

Virtual Cosmos is a 2D real-time multiplayer environment where users move through a shared space and automatically connect to chat when they enter one another's proximity radius.

This project was built for a proximity-based interaction assignment focused on frontend rendering, real-time multiplayer logic, backend state handling, and UI/UX clarity.

## Features

- Real-time 2D world rendered with PixiJS
- Keyboard movement with `WASD` and arrow keys
- Live multiplayer presence using Socket.IO
- Proximity-based auto connect and disconnect
- Chat panel that only appears when a connection is active
- Mini-map, notifications, user list, and system status indicators
- Graceful MongoDB fallback to in-memory mode when no database is available

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19 + Vite |
| Rendering | PixiJS 8 |
| Styling | Tailwind CSS 4 + custom CSS |
| State | Zustand |
| Backend | Node.js + Express |
| Real-time | Socket.IO 4 |
| Persistence | MongoDB + Mongoose (optional) |

## Why These Choices

- `React + Vite` keeps the UI iteration loop fast and simple.
- `PixiJS` is a strong fit for a lightweight 2D multiplayer canvas experience.
- `Socket.IO` simplifies real-time position sync, room events, and chat messaging.
- `Zustand` keeps client-side game state small and predictable.
- `MongoDB` is optional here because the runtime-critical game state is intentionally kept in memory for responsiveness.

## Project Structure

```text
virtual-cosmos/
├── client/
│   ├── public/
│   └── src/
│       ├── components/
│       ├── game/
│       ├── services/
│       ├── store/
│       └── utils/
├── server/
│   └── src/
│       ├── config/
│       ├── models/
│       ├── routes/
│       ├── services/
│       └── sockets/
├── ASSIGNMENT_PLAN.md
└── package.json
```

## Setup

### Prerequisites

- Node.js 18 or later
- npm
- MongoDB is optional

### Install

```bash
npm install
npm run install:all
```

### Environment

Create `server/.env`:

```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/virtual-cosmos
CLIENT_URL=http://localhost:5173
```

### Run

```bash
npm run dev
```

App URLs:

- Client: `http://localhost:5173`
- Server: `http://localhost:3001`

## How It Works

1. A user joins with a username.
2. The server registers the user and assigns a spawn position.
3. The client renders the local player and all current remote players.
4. Movement updates are broadcast with Socket.IO.
5. Proximity detection runs on the client, and the server verifies proximity before creating a chat room.
6. When users move apart, the room is torn down and the chat panel disappears.

## Backend Notes

Current backend behavior:

- Online user state is stored in memory for fast real-time updates.
- Message persistence is attempted only when MongoDB is connected.
- If MongoDB is unavailable, the app still runs in memory-only mode.

This means the core assignment flow works without MongoDB, but durable user/session persistence is intentionally limited in the current version.

## API Endpoints

- `GET /api/health` returns health information
- `GET /api/stats` returns current online users

## Demo Checklist

Use this flow for the submission video:

1. Open two browser windows
2. Join with two usernames
3. Show both users visible in the cosmos
4. Move one user toward the other
5. Show the active connection and chat panel appearing
6. Exchange messages
7. Move apart
8. Show chat disconnect and active connection count dropping

## Known Limitations

- Core runtime state is in memory, not fully persisted to MongoDB
- Chat history is not reloaded from MongoDB into the UI
- The project should be manually tested with multiple browser windows before recording the demo

## Assignment Planning

Detailed implementation and gap analysis is available in [ASSIGNMENT_PLAN.md](./ASSIGNMENT_PLAN.md).

## License

MIT
