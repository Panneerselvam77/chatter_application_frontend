// src/pages/ChatPage.jsx
import React, { useEffect } from 'react';
import { useDispatch } from 'react-redux';
import { fetchDashboard } from '../store/slices/chatSlice.js';
import { useSocket } from '../hooks/useSocket.js';
import Sidebar from '../components/layout/Sidebar.jsx';
import ChatWindow from '../components/chat/ChatWindow.jsx';

const ChatPage = () => {
  const dispatch = useDispatch();

  // Initialize socket connection and bind all real-time listeners
  useSocket();

  // Load sidebar data on mount
  useEffect(() => {
    dispatch(fetchDashboard());
  }, [dispatch]);

  return (
    <div className="cb-app-shell">
      <Sidebar />
      <ChatWindow />
    </div>
  );
};

export default ChatPage;
