// src/components/chat/MessageInputBar.jsx
import React, { useState, useRef } from 'react';
import { useSelector } from 'react-redux';
import { selectActiveChatType, selectActiveRoomId, selectActivePartnerId } from '../../store/slices/chatSlice.js';
import { emitRoomMessage, emitPrivateMessage } from '../../services/socketService.js';
import { useTyping } from '../../hooks/useTyping.js';

const SendIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    <line x1="22" y1="2" x2="11" y2="13" />
    <polygon points="22 2 15 22 11 13 2 9 22 2" />
  </svg>
);

const MessageInputBar = () => {
  const chatType    = useSelector(selectActiveChatType);
  const roomId      = useSelector(selectActiveRoomId);
  const partnerId   = useSelector(selectActivePartnerId);

  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const inputRef = useRef(null);

  const typingPayload = chatType === 'room' ? { roomId } : { receiverId: partnerId };
  const { onKeyDown: onTypingKeyDown, stopTyping } = useTyping(typingPayload);

  const handleSend = () => {
    const trimmed = text.trim();
    if (!trimmed || sending) return;

    setSending(true);
    stopTyping();

    const onAck = (ack) => {
      setSending(false);
      if (ack?.status !== 'ok') console.error('[Socket] message nack:', ack?.message);
    };

    if (chatType === 'room' && roomId) {
      emitRoomMessage(roomId, trimmed, onAck);
    } else if (chatType === 'dm' && partnerId) {
      emitPrivateMessage(partnerId, trimmed, onAck);
    }

    setText('');
    inputRef.current?.focus();
  };

  const handleKeyDown = (e) => {
    onTypingKeyDown();
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="cb-input-bar">
      <div className="cb-input-wrap">
        <textarea
          ref={inputRef}
          className="cb-msg-input"
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={chatType === 'room' ? 'Message the room…' : 'Send a message…'}
          rows={1}
          style={{ maxHeight: 120, overflowY: 'auto' }}
        />
        <button
          className="cb-send-btn"
          onClick={handleSend}
          disabled={!text.trim() || sending}
          title="Send message (Enter)"
        >
          <SendIcon />
        </button>
      </div>
    </div>
  );
};

export default MessageInputBar;
