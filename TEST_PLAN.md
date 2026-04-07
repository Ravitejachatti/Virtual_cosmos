# Virtual Cosmos Test Plan

## Purpose
This document defines how to validate Virtual Cosmos before submission. It is focused on:

- core assignment behavior
- regression checks after recent fixes
- multiplayer flow validation
- demo readiness

## Test Environment

Recommended local setup:

- Node.js 18+
- npm
- Two browser windows or two different browsers
- Optional MongoDB instance running locally

Recommended app startup:

```bash
npm install
npm run install:all
npm run dev
```

Expected URLs:

- Client: `http://localhost:5173`
- Server: `http://localhost:3001`

## Pre-Test Checklist

Before running manual tests, confirm:

- `npm run lint` passes in `client`
- `npm run build` passes at repo root
- the server starts without crashing
- the landing screen shows the correct server connection state

## Core Acceptance Tests

### Test 1: App Launch
Goal: Confirm the app loads correctly

Steps:
1. Start the app with `npm run dev`
2. Open the client in a browser
3. Wait for the landing screen to render

Expected result:
- landing page is visible
- username input is visible
- join button is visible
- server connection indicator is shown

### Test 2: Join the Cosmos
Goal: Confirm a user can enter the world

Steps:
1. Enter a valid username
2. Click `Enter the Cosmos`

Expected result:
- landing view disappears
- cosmos workspace appears
- local player is rendered
- top status bar shows username and coordinates
- no blank screen appears

### Test 3: Movement
Goal: Confirm local movement works without breaking the workspace

Steps:
1. Press `W`
2. Press `A`
3. Press `S`
4. Press `D`
5. Repeat with arrow keys

Expected result:
- player moves smoothly in all directions
- coordinates update in the status bar
- no white screen or blank screen appears
- browser console stays free of runtime errors

### Test 4: World Bounds
Goal: Confirm player cannot move outside the map

Steps:
1. Move continuously toward each edge of the map
2. Attempt to move beyond the visible world limits

Expected result:
- player stops at the boundary
- camera remains stable
- no clipping or crash occurs

## Multiplayer Tests

### Test 5: Two Users Join
Goal: Confirm real-time multiplayer presence works

Steps:
1. Open a second browser window
2. Join with a different username

Expected result:
- each user sees the other user in the world
- online count updates correctly
- user list updates correctly
- minimap shows both users

### Test 6: Remote Movement Sync
Goal: Confirm one user sees the other moving in real time

Steps:
1. Move user A around the map
2. Observe user A from user B's browser
3. Repeat with user B moving

Expected result:
- movement is reflected in near real time
- remote player interpolation looks smooth
- no duplicated avatars appear

### Test 7: Leave / Disconnect
Goal: Confirm user removal is handled correctly

Steps:
1. Close one browser tab or refresh it
2. Observe the remaining user's browser

Expected result:
- disconnected user disappears
- online count decreases
- notification appears for the remaining user
- no stale chat connection remains

## Proximity and Chat Tests

### Test 8: Proximity Connect
Goal: Confirm chat activates when users move close

Steps:
1. With two users connected, move them close together
2. Watch the UI as they enter chat range

Expected result:
- active link count increases
- connected status appears in the user list
- chat panel appears automatically
- notification confirms connection

### Test 9: Chat Messaging
Goal: Confirm proximity chat works end to end

Steps:
1. While connected, send a message from user A
2. Send a reply from user B

Expected result:
- both users receive messages
- sender names and colors are correct
- timestamps render correctly
- no duplicate message appears

### Test 10: Proximity Disconnect
Goal: Confirm chat is removed when users move apart

Steps:
1. Move one user away until they leave the radius

Expected result:
- active link count decreases
- chat panel disappears
- disconnect notification appears
- messaging is no longer possible

### Test 11: Boundary Flicker Check
Goal: Confirm hysteresis prevents connect/disconnect flicker

Steps:
1. Move a user slowly near the edge of chat range
2. Hover around the radius boundary

Expected result:
- chat state does not rapidly flicker on and off
- connection changes only when clearly entering or leaving range

## Validation and Error Handling Tests

### Test 12: Invalid Username
Goal: Confirm form validation is correct

Steps:
1. Try a username shorter than 2 characters
2. Try a username longer than 15 characters
3. Try a username with invalid symbols

Expected result:
- appropriate validation error appears
- user is not allowed to join

### Test 13: Duplicate Username
Goal: Confirm duplicate usernames are blocked

Steps:
1. Join as user A
2. In another tab, try the same username

Expected result:
- join is rejected
- error message explains that username is already taken

### Test 14: Backend Unavailable
Goal: Confirm the UI communicates connection problems

Steps:
1. Stop the backend server
2. Refresh the client

Expected result:
- landing page shows offline or unavailable state
- join should not succeed
- app should fail gracefully without crashing the browser

## Persistence Tests

### Test 15: MongoDB Optional Mode
Goal: Confirm the app still runs without MongoDB

Steps:
1. Start the app without MongoDB running
2. Join and test the core flow

Expected result:
- server logs memory-only mode
- app still works for movement, multiplayer, proximity, and chat

### Test 16: MongoDB Connected Mode
Goal: Confirm optional persistence path does not break the app

Steps:
1. Start local MongoDB
2. Start the app
3. Use chat between two users

Expected result:
- server reports MongoDB connected
- chat still works normally
- no runtime regressions appear

## UI / UX Tests

### Test 17: Status Indicators
Goal: Confirm evaluator-facing status signals are accurate

Steps:
1. Join the cosmos
2. Watch the top-right status cards
3. Trigger a proximity connection

Expected result:
- realtime connection state is visible
- online count is accurate
- active link count is accurate
- chat room count updates correctly

### Test 18: User List
Goal: Confirm user list reflects proximity state clearly

Steps:
1. Join with multiple users
2. Move one into proximity and leave another far away

Expected result:
- connected users are easy to identify
- nearby users are sorted meaningfully
- local user is clearly labeled

### Test 19: Mini-map
Goal: Confirm the minimap reflects the world state

Steps:
1. Move across the map
2. Observe the viewport rectangle
3. Observe remote player dots

Expected result:
- local player dot updates correctly
- viewport rectangle tracks camera
- remote players appear in the correct relative positions

## Regression Focus Areas

These were previously risky and should be rechecked after every major change:

- joining the cosmos no longer results in a blank screen
- pressing movement keys does not remount or break the workspace
- moving does not disconnect the user unexpectedly
- socket events do not duplicate after repeated joins
- chat panel only appears when a valid proximity room exists

## Browser Console Checklist

During all tests, check the browser console for:

- uncaught runtime errors
- Pixi initialization errors
- repeated socket listener warnings
- unexpected disconnect or reconnect loops

Expected result:
- no uncaught errors during normal flow

## Demo Readiness Checklist

Before recording the final video, confirm all of the following:

- app launches cleanly
- two users can join reliably
- movement is smooth
- no blank/white screen occurs
- users can enter chat range
- users can exchange messages
- moving apart removes the chat panel
- UI indicators update correctly
- README matches the actual implementation

## Recommended Test Order

Run tests in this order:

1. App launch
2. Join flow
3. Movement
4. Two-user sync
5. Proximity connect
6. Chat send/receive
7. Proximity disconnect
8. Leave / refresh handling
9. Invalid input checks
10. Mongo optional / connected checks

## Test Log Template

Use this structure while validating:

```text
Date:
Tester:
Environment:

Test:
Result: Pass / Fail
Notes:
Console errors:
```

## Exit Criteria

The project is ready for submission when:

- all core acceptance tests pass
- all multiplayer and proximity tests pass
- no blocking runtime errors remain
- demo flow can be completed in one smooth recording
