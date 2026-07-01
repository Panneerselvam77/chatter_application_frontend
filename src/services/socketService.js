// src/services/socketService.js
import { io } from 'socket.io-client';

const SOCKET_URL = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';

let socket = null;

/**
 * Initializes (or returns existing) authenticated Socket.io connection.
 * The JWT token is sent in the handshake auth payload.
 */
export const initSocket = (token) => {
  if (socket?.connected) return socket;

  socket = io(SOCKET_URL, {
    auth: { token },
    withCredentials: true,
    transports: ['websocket', 'polling'],
    reconnectionAttempts: 5,
    reconnectionDelay: 1500,
  });

  socket.on('connect', () => {
    console.log('[Socket] Connected:', socket.id);
  });

  socket.on('connect_error', (err) => {
    console.error('[Socket] Connection error:', err.message);
  });

  socket.on('disconnect', (reason) => {
    console.log('[Socket] Disconnected:', reason);
  });

  return socket;
};

/** Returns the current socket instance (may be null). */
export const getSocket = () => socket;

/** Cleanly disconnects and nullifies the socket instance. */
export const disconnectSocket = () => {
  if (socket) {
    socket.removeAllListeners();
    socket.disconnect();
    socket = null;
    console.log('[Socket] Disconnected and cleaned up.');
  }
};

/** Emit helpers ─────────────────────────────────────────────────────── */

export const emitJoinRoom = (roomId, callback) => {
  socket?.emit('join_room', { roomId }, callback);
};

export const emitRoomMessage = (roomId, text, callback) => {
  socket?.emit('send_room_message', { roomId, text }, callback);
};

export const emitPrivateMessage = (receiverId, text, callback) => {
  socket?.emit('send_private_message', { receiverId, text }, callback);
};

export const emitTypingStart = (payload) => {
  socket?.emit('typing:start', payload);
};

export const emitTypingStop = (payload) => {
  socket?.emit('typing:stop', payload);
};
