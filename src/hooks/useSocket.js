// src/hooks/useSocket.js
import { useEffect, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { selectToken, selectIsAuthenticated } from '../store/slices/authSlice.js';
import {
  addRoomMessage,
  addDirectMessage,
  setTyping,
  clearTyping,
} from '../store/slices/chatSlice.js';
import {
  initSocket,
  disconnectSocket,
  getSocket,
} from '../services/socketService.js';

const TYPING_EXPIRY_MS = 3000;

export const useSocket = () => {
  const dispatch = useDispatch();
  const token = useSelector(selectToken);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const typingTimers = useRef({});

  useEffect(() => {
    if (!isAuthenticated || !token) {
      disconnectSocket();
      return;
    }

    const socket = initSocket(token);

    const onRoomMessage = (message) => {
      dispatch(addRoomMessage(message));
    };

    const onDMMessage = (message) => {
      dispatch(addDirectMessage(message));
    };

    const onTypingStart = ({ userId, username, roomId, receiverId }) => {
      const key = roomId || receiverId || userId;
      dispatch(setTyping({ key, username }));
      clearTimeout(typingTimers.current[key]);
      typingTimers.current[key] = setTimeout(() => {
        dispatch(clearTyping(key));
      }, TYPING_EXPIRY_MS);
    };

    const onTypingStop = ({ userId, roomId, receiverId }) => {
      const key = roomId || receiverId || userId;
      clearTimeout(typingTimers.current[key]);
      dispatch(clearTyping(key));
    };

    socket.on('room:new_message', onRoomMessage);
    socket.on('dm:new_message', onDMMessage);
    socket.on('typing:start', onTypingStart);
    socket.on('typing:stop', onTypingStop);

    return () => {
      const s = getSocket();
      if (s) {
        s.off('room:new_message', onRoomMessage);
        s.off('dm:new_message', onDMMessage);
        s.off('typing:start', onTypingStart);
        s.off('typing:stop', onTypingStop);
      }
      Object.values(typingTimers.current).forEach(clearTimeout);
    };
  }, [isAuthenticated, token, dispatch]);
};
