// src/components/chat/MessageBubble.jsx
import React from 'react';
import Avatar from '../common/Avatar.jsx';

const formatTime = (ts) => {
  const d = new Date(ts);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
};

const MessageBubble = ({ message, isOwn, showMeta = true }) => {
  const sender = message.sender;
  const senderName = sender?.username || 'Unknown';

  return (
    <div className={`cb-message-row ${isOwn ? 'own' : ''} ${showMeta ? 'cb-msg-group-gap' : ''}`}>
      {/* Avatar — only show on first of a group */}
      <div className="cb-msg-avatar-wrap">
        {showMeta && !isOwn && (
          <Avatar src={sender?.profilePicture} username={senderName} size="sm" />
        )}
      </div>

      <div className="cb-msg-content-wrap">
        {/* Sender + time — only on first of group */}
        {showMeta && (
          <div className="cb-msg-meta">
            {!isOwn && <span className="cb-msg-sender">{senderName}</span>}
            <span className="cb-msg-time">{formatTime(message.createdAt)}</span>
          </div>
        )}

        <div className="cb-bubble">{message.text}</div>
      </div>
    </div>
  );
};

export default MessageBubble;
