// src/components/chat/ChatWindow.jsx
import React, { useMemo } from 'react';
import { useSelector } from 'react-redux';
import {
  selectActiveChatType,
  selectActiveRoomId,
  selectActivePartnerId,
  selectActiveRoom,
  selectRoomMessages,
  selectDMMessages,
  selectTypingStatus,
  selectIsLoadingMsgs,
  selectRecentDMs,
} from '../../store/slices/chatSlice.js';
import { selectCurrentUser } from '../../store/slices/authSlice.js';
import MessageBubble from './MessageBubble.jsx';
import MessageInputBar from './MessageInputBar.jsx';
import { useAutoScroll } from '../../hooks/useAutoScroll.js';

// ── Typing Indicator ──────────────────────────────────────────────────────────
const TypingIndicator = ({ status }) => {
  if (!status) return <div className="cb-typing-indicator" />;
  return (
    <div className="cb-typing-indicator">
      <div className="cb-typing-dots">
        <span /><span /><span />
      </div>
      <span>{status.username} is typing…</span>
    </div>
  );
};

// ── Message list with group detection ────────────────────────────────────────
const MessageList = ({ messages, currentUserId, bottomRef }) => {
  if (!messages.length) {
    return (
      <div className="cb-messages-area" style={{ justifyContent: 'center' }}>
        <div style={{ color: 'var(--cb-text-faint)', fontSize: '0.85rem', textAlign: 'center' }}>
          No messages yet. Say hello! 👋
        </div>
      </div>
    );
  }

  return (
    <div className="cb-messages-area">
      {messages.map((msg, i) => {
        const isOwn = msg.sender?._id === currentUserId || msg.sender === currentUserId;
        const prevMsg = messages[i - 1];
        const prevSenderId = prevMsg?.sender?._id || prevMsg?.sender;
        const currSenderId = msg.sender?._id || msg.sender;
        // Show meta (avatar + name + time) on the first message of each group
        const showMeta = !prevMsg || prevSenderId !== currSenderId;

        return (
          <MessageBubble
            key={msg._id || i}
            message={msg}
            isOwn={isOwn}
            showMeta={showMeta}
          />
        );
      })}
      <div ref={bottomRef} />
    </div>
  );
};

// ── Main Component ────────────────────────────────────────────────────────────
const ChatWindow = () => {
  const chatType        = useSelector(selectActiveChatType);
  const roomId          = useSelector(selectActiveRoomId);
  const partnerId       = useSelector(selectActivePartnerId);
  const activeRoom      = useSelector(selectActiveRoom);
  const recentDMs       = useSelector(selectRecentDMs);
  const currentUser     = useSelector(selectCurrentUser);
  const isLoadingMsgs   = useSelector(selectIsLoadingMsgs);

  // Memoised selectors to avoid creating new functions on every render
  const roomMessages    = useSelector(useMemo(() => selectRoomMessages(roomId), [roomId]));
  const dmMessages      = useSelector(useMemo(() => selectDMMessages(partnerId), [partnerId]));
  const typingKey       = chatType === 'room' ? roomId : partnerId;
  const typingStatus    = useSelector(useMemo(() => selectTypingStatus(typingKey), [typingKey]));

  const messages = chatType === 'room' ? roomMessages : dmMessages;
  const bottomRef = useAutoScroll([messages.length]);

  // Resolve DM partner info from recent DMs list
  const dmPartner = useMemo(() => {
    if (chatType !== 'dm' || !partnerId) return null;
    const found = recentDMs.find((d) => d.partner?._id === partnerId);
    return found?.partner || null;
  }, [chatType, partnerId, recentDMs]);

  // ── No chat selected ──────────────────────────────────────────────────────
  if (!chatType) {
    return (
      <div className="cb-chat-window">
        <div className="cb-empty-state">
          <div className="cb-empty-icon">💬</div>
          <div className="cb-empty-title">Pick a conversation</div>
          <p style={{ color: 'var(--cb-text-faint)', fontSize: '0.85rem' }}>
            Select a room or direct message from the sidebar to get started.
          </p>
        </div>
      </div>
    );
  }

  // ── Header info ───────────────────────────────────────────────────────────
  const headerTitle = chatType === 'room'
    ? `# ${activeRoom?.name || 'Room'}`
    : dmPartner?.username || 'Direct Message';

  const headerSub = chatType === 'room'
    ? activeRoom?.description || `${activeRoom?.participants?.length || 0} members`
    : dmPartner?.isOnline ? 'Online' : 'Offline';

  return (
    <div className="cb-chat-window">
      {/* Header */}
      <div className="cb-chat-header">
        <div style={{ flex: 1 }}>
          <div className="cb-chat-header-title">{headerTitle}</div>
          <div className="cb-chat-header-sub">{headerSub}</div>
        </div>
        {chatType === 'room' && (
          <span className="cb-header-badge">Room</span>
        )}
        {chatType === 'dm' && dmPartner?.isOnline && (
          <span className="cb-header-badge" style={{ background: 'rgba(34,197,94,0.15)', color: '#4ade80' }}>
            Active
          </span>
        )}
      </div>

      {/* Messages */}
      {isLoadingMsgs ? (
        <div className="cb-spinner-wrap" style={{ flex: 1 }}>
          <div className="spinner-border spinner-border-sm" style={{ color: 'var(--cb-violet)' }} role="status">
            <span className="visually-hidden">Loading…</span>
          </div>
        </div>
      ) : (
        <MessageList
          messages={messages}
          currentUserId={currentUser?._id}
          bottomRef={bottomRef}
        />
      )}

      <TypingIndicator status={typingStatus} />
      <MessageInputBar />
    </div>
  );
};

export default ChatWindow;
