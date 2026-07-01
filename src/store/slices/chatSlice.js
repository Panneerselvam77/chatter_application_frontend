// src/store/slices/chatSlice.js
import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { roomApi } from '../../services/roomApi.js';
import { messageApi } from '../../services/messageApi.js';

// ── Async Thunks ──────────────────────────────────────────────────────────────

export const fetchRooms = createAsyncThunk(
  'chat/fetchRooms',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await roomApi.getAllRooms();
      return data.rooms;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to load rooms.');
    }
  }
);

export const fetchDashboard = createAsyncThunk(
  'chat/fetchDashboard',
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await roomApi.getDashboard();
      return data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to load dashboard.');
    }
  }
);

export const createRoom = createAsyncThunk(
  'chat/createRoom',
  async (roomData, { rejectWithValue }) => {
    try {
      const { data } = await roomApi.createRoom(roomData);
      return data.data.room;
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to create room.');
    }
  }
);

export const fetchRoomMessages = createAsyncThunk(
  'chat/fetchRoomMessages',
  async (roomId, { rejectWithValue }) => {
    try {
      const { data } = await roomApi.getRoomMessages(roomId);
      return { roomId, messages: data.data.messages };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to load messages.');
    }
  }
);

export const fetchDirectMessages = createAsyncThunk(
  'chat/fetchDirectMessages',
  async (partnerId, { rejectWithValue }) => {
    try {
      const { data } = await messageApi.getDirectMessages(partnerId);
      return { partnerId, messages: data.data.messages };
    } catch (err) {
      return rejectWithValue(err.response?.data?.message || 'Failed to load messages.');
    }
  }
);

// ── Initial State ─────────────────────────────────────────────────────────────

const initialState = {
  // Sidebar data
  rooms: [],
  recentDMs: [],

  // Active conversation
  activeRoomId: null,
  activePartnerId: null,
  activeChatType: null, // 'room' | 'dm'

  // Message histories keyed by roomId or partnerId
  // { [id]: Message[] }
  messagesByRoom: {},
  messagesByDM: {},

  // Typing status: { [roomId|partnerId]: { username, expiresAt } }
  typingStatuses: {},

  // Loading & error per operation
  isLoadingMessages: false,
  isLoadingRooms: false,
  isCreatingRoom: false,
  createRoomError: null,
  messagesError: null,
  roomsError: null,
};

// ── Slice ─────────────────────────────────────────────────────────────────────

const chatSlice = createSlice({
  name: 'chat',
  initialState,
  reducers: {
    // Set active conversation
    setActiveRoom(state, action) {
      state.activeRoomId = action.payload;
      state.activePartnerId = null;
      state.activeChatType = 'room';
    },
    setActiveDM(state, action) {
      state.activePartnerId = action.payload;
      state.activeRoomId = null;
      state.activeChatType = 'dm';
    },
    clearActiveChat(state) {
      state.activeRoomId = null;
      state.activePartnerId = null;
      state.activeChatType = null;
    },

    // Real-time: incoming room message
    addRoomMessage(state, action) {
      const { roomId } = action.payload;
      if (!state.messagesByRoom[roomId]) state.messagesByRoom[roomId] = [];
      // Prevent duplicate messages (optimistic + server echo)
      const exists = state.messagesByRoom[roomId].some(
        (m) => m._id === action.payload._id
      );
      if (!exists) state.messagesByRoom[roomId].push(action.payload);
    },

    // Real-time: incoming DM
    addDirectMessage(state, action) {
      const msg = action.payload;
      const key = msg.sender._id === state.activePartnerId
        ? state.activePartnerId
        : msg.receiver === state.activePartnerId
          ? state.activePartnerId
          : msg.sender._id;

      if (!state.messagesByDM[key]) state.messagesByDM[key] = [];
      const exists = state.messagesByDM[key].some((m) => m._id === msg._id);
      if (!exists) state.messagesByDM[key].push(msg);
    },

    // Typing indicators
    setTyping(state, action) {
      const { key, username } = action.payload;
      state.typingStatuses[key] = { username, timestamp: Date.now() };
    },
    clearTyping(state, action) {
      delete state.typingStatuses[action.payload];
    },

    // Clear all chat state on logout
    resetChatState() {
      return initialState;
    },
  },
  extraReducers: (builder) => {
    // Fetch rooms
    builder
      .addCase(fetchRooms.pending, (state) => { state.isLoadingRooms = true; state.roomsError = null; })
      .addCase(fetchRooms.fulfilled, (state, action) => {
        state.isLoadingRooms = false;
        state.rooms = action.payload;
      })
      .addCase(fetchRooms.rejected, (state, action) => {
        state.isLoadingRooms = false;
        state.roomsError = action.payload;
      });

    // Dashboard
    builder.addCase(fetchDashboard.fulfilled, (state, action) => {
      state.rooms = action.payload.rooms || [];
      state.recentDMs = action.payload.recentDMs || [];
    });

    // Create room
    builder
      .addCase(createRoom.pending, (state) => { state.isCreatingRoom = true; state.createRoomError = null; })
      .addCase(createRoom.fulfilled, (state, action) => {
        state.isCreatingRoom = false;
        state.rooms.unshift(action.payload);
      })
      .addCase(createRoom.rejected, (state, action) => {
        state.isCreatingRoom = false;
        state.createRoomError = action.payload;
      });

    // Fetch room messages
    builder
      .addCase(fetchRoomMessages.pending, (state) => { state.isLoadingMessages = true; state.messagesError = null; })
      .addCase(fetchRoomMessages.fulfilled, (state, action) => {
        state.isLoadingMessages = false;
        state.messagesByRoom[action.payload.roomId] = action.payload.messages;
      })
      .addCase(fetchRoomMessages.rejected, (state, action) => {
        state.isLoadingMessages = false;
        state.messagesError = action.payload;
      });

    // Fetch DMs
    builder
      .addCase(fetchDirectMessages.pending, (state) => { state.isLoadingMessages = true; state.messagesError = null; })
      .addCase(fetchDirectMessages.fulfilled, (state, action) => {
        state.isLoadingMessages = false;
        state.messagesByDM[action.payload.partnerId] = action.payload.messages;
      })
      .addCase(fetchDirectMessages.rejected, (state, action) => {
        state.isLoadingMessages = false;
        state.messagesError = action.payload;
      });
  },
});

export const {
  setActiveRoom,
  setActiveDM,
  clearActiveChat,
  addRoomMessage,
  addDirectMessage,
  setTyping,
  clearTyping,
  resetChatState,
} = chatSlice.actions;

// ── Selectors ─────────────────────────────────────────────────────────────────

export const selectRooms           = (state) => state.chat.rooms;
export const selectRecentDMs       = (state) => state.chat.recentDMs;
export const selectActiveRoomId    = (state) => state.chat.activeRoomId;
export const selectActivePartnerId = (state) => state.chat.activePartnerId;
export const selectActiveChatType  = (state) => state.chat.activeChatType;
export const selectIsLoadingMsgs   = (state) => state.chat.isLoadingMessages;
export const selectIsLoadingRooms  = (state) => state.chat.isLoadingRooms;
export const selectIsCreatingRoom  = (state) => state.chat.isCreatingRoom;
export const selectCreateRoomError = (state) => state.chat.createRoomError;

export const selectRoomMessages = (roomId) => (state) =>
  state.chat.messagesByRoom[roomId] || [];

export const selectDMMessages = (partnerId) => (state) =>
  state.chat.messagesByDM[partnerId] || [];

export const selectTypingStatus = (key) => (state) =>
  state.chat.typingStatuses[key] || null;

export const selectActiveRoom = (state) => {
  const id = state.chat.activeRoomId;
  return id ? state.chat.rooms.find((r) => r._id === id) || null : null;
};

export default chatSlice.reducer;
