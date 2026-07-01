# ChatterBox — Frontend

Production-ready real-time chat frontend built with **React 19, Redux Toolkit, Axios, React Bootstrap, and Socket.io-client**.

---

## Folder Structure

```
src/
├── assets/
│   └── styles/
│       └── global.css          # Design tokens, component styles (no CSS-in-JS)
├── components/
│   ├── chat/
│   │   ├── ChatWindow.jsx      # Main chat area: header + messages + input
│   │   ├── CreateRoomModal.jsx # React Bootstrap modal for room creation
│   │   ├── MessageBubble.jsx   # Individual message (own vs other, grouped)
│   │   └── MessageInputBar.jsx # Textarea + send button + typing emit
│   ├── common/
│   │   ├── Avatar.jsx          # Handles image + initial-letter fallback
│   │   ├── ErrorBoundary.jsx   # React error boundary (class component)
│   │   └── ProtectedRoute.jsx  # Blocks unauthenticated access, preserves intended route
│   └── layout/
│       └── Sidebar.jsx         # Rooms list, DM list, user card, logout
├── hooks/
│   ├── useAutoScroll.js        # Scrolls message area to bottom on new messages
│   ├── useSocket.js            # Socket lifecycle + Redux event wiring (one place)
│   └── useTyping.js            # Debounced typing:start / typing:stop emitter
├── pages/
│   ├── ChatPage.jsx            # Authenticated shell: mounts socket + dashboard
│   ├── LoginPage.jsx           # Login form with client-side validation
│   └── RegisterPage.jsx        # Register form (username, email, pw, avatar URL)
├── services/
│   ├── authApi.js              # Auth API endpoints (register, login, logout, me)
│   ├── axiosInstance.js        # Axios with request (JWT) + response (401) interceptors
│   ├── messageApi.js           # DM history endpoint
│   ├── roomApi.js              # Rooms CRUD + dashboard
│   └── socketService.js        # Socket singleton: init, disconnect, emit helpers
├── store/
│   ├── slices/
│   │   ├── authSlice.js        # User, token, isAuthenticated, isInitializing
│   │   └── chatSlice.js        # Rooms, DMs, messages per conversation, typing
│   └── store.js                # configureStore
├── App.jsx                     # Routes + session rehydration on load
└── main.jsx                    # ReactDOM.createRoot, Provider, BrowserRouter
```

---

## Quick Start

```bash
# Install
npm install

# Configure
cp .env.example .env
# Edit VITE_API_URL and VITE_SOCKET_URL to point at your backend

# Run dev server (port 3000)
npm run dev

# Production build
npm run build
```

---

## Environment Variables

| Variable           | Default                   | Purpose                        |
|--------------------|---------------------------|--------------------------------|
| `VITE_API_URL`     | `http://localhost:5000`   | Backend REST base URL          |
| `VITE_SOCKET_URL`  | `http://localhost:5000`   | Socket.io server URL           |

---

## Architecture Decisions

### State Shape

```
Redux store
├── auth
│   ├── user            — { _id, username, email, profilePicture, ... }
│   ├── token           — JWT string (also in HttpOnly cookie for SSR-safe transport)
│   ├── isAuthenticated — boolean
│   ├── isInitializing  — true during /auth/me session rehydration on first load
│   ├── isLoading       — true during login/register requests
│   └── error           — string | null
└── chat
    ├── rooms           — Room[] from dashboard
    ├── recentDMs       — DM[] with partner info and unread counts
    ├── activeRoomId    — string | null
    ├── activePartnerId — string | null
    ├── activeChatType  — 'room' | 'dm' | null
    ├── messagesByRoom  — { [roomId]: Message[] }
    ├── messagesByDM    — { [partnerId]: Message[] }
    └── typingStatuses  — { [key]: { username, timestamp } }
```

### Axios Interceptors (`axiosInstance.js`)

**Request:** Reads `state.auth.token` from the Redux store and attaches it as `Authorization: Bearer <token>`. The HttpOnly cookie is sent automatically via `withCredentials: true` for browsers.

**Response:** On any `401` (excluding auth routes), dispatches `clearCredentials()` which sets `isAuthenticated = false` → React Router redirects to `/login`.

### Socket Lifecycle (`useSocket.js` + `socketService.js`)

- `socketService.js` is a **singleton module** — only one `io()` connection is ever created.
- `useSocket()` is called once inside `ChatPage`. It initialises the socket on login and calls `disconnectSocket()` (which does `socket.removeAllListeners(); socket.disconnect()`) on logout — preventing memory leaks.
- All real-time events (`room:new_message`, `dm:new_message`, `typing:start`, `typing:stop`) are wired directly to `dispatch()` inside `useSocket`, keeping components fully decoupled from the socket.

### Message Grouping

`ChatWindow` compares each message's `sender._id` against the previous message's sender to decide whether to render the avatar, name, and timestamp — reducing visual clutter in rapid conversation.

### Typing Indicator

`useTyping` emits `typing:start` on the first keydown and debounces `typing:stop` 1.5 s after the last keystroke. The server auto-clears typing after 3 s. The Redux `typingStatuses` map is keyed by `roomId` or `partnerId`.

### Session Rehydration

On app load, `App.jsx` dispatches `fetchCurrentUser()` which hits `GET /api/auth/me`. The backend reads the HttpOnly cookie and returns the user — so a page refresh doesn't log the user out. `isInitializing` prevents any redirect flicker while this request is in-flight.
