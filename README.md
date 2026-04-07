# Virtual Cosmos

Virtual Cosmos is a 2D real-time multiplayer space where users move through a shared universe, enter proximity-based conversations, and explore named locations on a live map.

The project was built for a realtime interaction assignment focused on:

- frontend rendering and movement
- multiplayer synchronization
- proximity-driven chat logic
- backend state handling
- clear UI/UX for interaction

## Current Feature Set

- PixiJS-powered 2D world rendering
- Keyboard movement with `WASD` and arrow keys
- Realtime multiplayer presence with Socket.IO
- Persistent MongoDB-backed user identities
- Avatar-based explorers instead of plain dots
- Proximity-based chat connect and disconnect
- Restored previous chat history for the same user pair when MongoDB is available
- Named universe locations such as `Sol Hub`, `Mars Colony`, and `Orion Gate`
- Compact minimap with click-to-open full universe map overlay
- User list, notifications, online counters, active link indicators, and connection status UI

## Tech Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 19 + Vite |
| Rendering | PixiJS 8 |
| Styling | Tailwind CSS 4 + custom CSS |
| State | Zustand |
| Backend | Node.js + Express |
| Real-time | Socket.IO 4 |
| Persistence | MongoDB + Mongoose |

## Why These Choices

- `React + Vite` keeps the client iteration loop fast and simple.
- `PixiJS` is a good fit for a custom 2D realtime world.
- `Socket.IO` handles position sync, proximity events, and chat messages cleanly.
- `Zustand` keeps UI/game state lightweight and predictable.
- `MongoDB` supports persistent users and chat history without complicating the core realtime loop.

## Core Experience

1. A user joins the cosmos with a username.
2. The backend restores or creates a persistent MongoDB user record.
3. The user appears in the shared world as a unique avatar.
4. Movement updates are broadcast in real time.
5. When two explorers move close enough, a private chat room is created automatically.
6. When the same pair reconnects later, previous messages can be restored from MongoDB.
7. Users can open the full universe map to inspect named locations and live explorer positions.

## Main Features In Detail

### 1. Realtime Exploration

- Shared multiplayer canvas world
- Smooth local movement
- Remote player interpolation
- World bounds and camera follow

### 2. Persistent Users

- Each username maps to a persisted MongoDB user record
- User position is stored and updated in MongoDB
- Users rejoin with a stable identity
- Avatar profile data is stored with the user

### 3. Proximity Chat

- Chat activates automatically when users enter each other’s radius
- Chat disconnects automatically when they move apart
- Messages are broadcast only to the active room
- Restored history is loaded for returning user pairs when available

### 4. Map System

- Compact minimap for quick spatial awareness
- Clickable full-screen universe map overlay
- Named places rendered in the world and full map
- Current location name appears in the top status bar when inside a zone

### 5. UI / UX

- Landing screen with server connection state
- Status bar with coordinates and current location
- Realtime connection health
- Online count, active links, and active room counters
- User list and notifications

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
│       ├── sockets/
│       └── utils/
├── ASSIGNMENT_PLAN.md
├── ASSIGNMENT_CHECKLIST_ANALYSIS.md
├── TEST_PLAN.md
└── package.json
```

## Setup

### Prerequisites

- Node.js 18 or later
- npm
- MongoDB running locally is recommended for the full feature set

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

## Data and Persistence Notes

### Persisted in MongoDB

- users
- avatar profiles
- last known positions
- online/offline state
- chat messages

### Runtime / In-Memory State

- currently connected sockets
- live active rooms
- live proximity state
- current in-session UI state

### History Behavior

- If MongoDB is running, previous chat messages for the same user pair can be restored when they reconnect through proximity.
- If MongoDB is unavailable, the app still runs, but history behaves like a temporary session.

## API Endpoints

- `GET /api/health`
- `GET /api/stats`

## Manual Validation

Use the included project docs:

- [TEST_PLAN.md](./TEST_PLAN.md)
- [ASSIGNMENT_PLAN.md](./ASSIGNMENT_PLAN.md)
- [ASSIGNMENT_CHECKLIST_ANALYSIS.md](./ASSIGNMENT_CHECKLIST_ANALYSIS.md)

## Recommended Demo Flow

1. Start server and client
2. Open two browser windows
3. Join with two persistent usernames
4. Show realtime movement and avatars
5. Move users into proximity and open chat
6. Exchange messages
7. Move apart and disconnect chat
8. Reconnect the same users and show restored history
9. Open the full universe map and show named locations

## Known Limitations

- Full live validation still needs to be done locally with MongoDB running
- Large client bundle warning still appears during production build
- Chat history restoration depends on MongoDB availability
- The map is a designed fictional universe map, not a scientific astronomical simulation

## License

MIT
