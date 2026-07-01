// src/components/layout/Sidebar.jsx
import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import {
  selectCurrentUser,
  logoutUser,
} from '../../store/slices/authSlice.js';
import {
  selectRooms,
  selectRecentDMs,
  selectActiveRoomId,
  selectActivePartnerId,
  setActiveRoom,
  setActiveDM,
  fetchRoomMessages,
  fetchDirectMessages,
} from '../../store/slices/chatSlice.js';
import { resetChatState } from '../../store/slices/chatSlice.js';
import { emitJoinRoom } from '../../services/socketService.js';
import { disconnectSocket } from '../../services/socketService.js';
import Avatar from '../common/Avatar.jsx';
import CreateRoomModal from '../chat/CreateRoomModal.jsx';

const Sidebar = () => {
  const dispatch         = useDispatch();
  const navigate         = useNavigate();
  const user             = useSelector(selectCurrentUser);
  const rooms            = useSelector(selectRooms);
  const recentDMs        = useSelector(selectRecentDMs);
  const activeRoomId     = useSelector(selectActiveRoomId);
  const activePartnerId  = useSelector(selectActivePartnerId);

  const [showCreateRoom, setShowCreateRoom] = useState(false);

  const handleSelectRoom = (roomId) => {
    if (activeRoomId === roomId) return;
    dispatch(setActiveRoom(roomId));
    dispatch(fetchRoomMessages(roomId));

    emitJoinRoom(roomId, (ack) => {
      if (ack?.status !== 'ok') console.warn('[Socket] join_room nack:', ack);
    });
  };

  const handleSelectDM = (partnerId) => {
    if (activePartnerId === partnerId) return;
    dispatch(setActiveDM(partnerId));
    dispatch(fetchDirectMessages(partnerId));
  };

  const handleLogout = async () => {
    disconnectSocket();
    dispatch(resetChatState());
    await dispatch(logoutUser());
    navigate('/login', { replace: true });
  };

  return (
    <>
      <aside className="cb-sidebar">
        {/* Brand */}
        <div className="cb-sidebar-header">
          <div className="cb-brand">Chatter<span>Box</span></div>
        </div>

        {/* User card */}
        <div className="cb-user-card">
          <Avatar src={user?.profilePicture} username={user?.username} />
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <div className="cb-user-name">{user?.username}</div>
            <div className="cb-user-status">
              <span className="cb-status-dot" /> Online
            </div>
          </div>
        </div>

        {/* Scrollable list */}
        <div className="cb-sidebar-scroll">
          {/* Rooms section */}
          <div className="cb-section-label">
            <span>Rooms</span>
            <button
              className="cb-section-btn"
              onClick={() => setShowCreateRoom(true)}
              title="Create room"
            >
              +
            </button>
          </div>

          {rooms.length === 0 && (
            <div style={{ padding: '8px 18px', fontSize: '0.8rem', color: 'var(--cb-text-faint)' }}>
              No rooms yet. Create one!
            </div>
          )}

          {rooms.map((room) => (
            <div
              key={room._id}
              className={`cb-list-item ${activeRoomId === room._id ? 'active' : ''}`}
              onClick={() => handleSelectRoom(room._id)}
            >
              <span className="cb-room-hash">#</span>
              <span className="cb-list-item-name">{room.name}</span>
              {room.participants?.length > 0 && (
                <span className="cb-list-item-meta">{room.participants.length}</span>
              )}
            </div>
          ))}

          <div className="cb-divider" style={{ margin: '8px 0' }} />

          {/* Direct Messages section */}
          <div className="cb-section-label">
            <span>Direct Messages</span>
          </div>

          {recentDMs.length === 0 && (
            <div style={{ padding: '8px 18px', fontSize: '0.8rem', color: 'var(--cb-text-faint)' }}>
              No recent messages.
            </div>
          )}

          {recentDMs.map((dm) => {
            const partner = dm.partner;
            if (!partner) return null;
            return (
              <div
                key={partner._id}
                className={`cb-list-item ${activePartnerId === partner._id ? 'active' : ''}`}
                onClick={() => handleSelectDM(partner._id)}
              >
                <Avatar src={partner.profilePicture} username={partner.username} size="sm" />
                <span className="cb-list-item-name">{partner.username}</span>
                {partner.isOnline && (
                  <span className="cb-status-dot" style={{ flexShrink: 0 }} />
                )}
                {dm.unreadCount > 0 && (
                  <span className="cb-badge-unread">{dm.unreadCount}</span>
                )}
              </div>
            );
          })}
        </div>

        {/* Logout */}
        <div className="cb-logout-btn">
          <button
            onClick={handleLogout}
            style={{
              width: '100%',
              background: 'none',
              border: '1px solid var(--cb-border)',
              color: 'var(--cb-text-muted)',
              borderRadius: 'var(--radius-md)',
              padding: '8px',
              cursor: 'pointer',
              fontSize: '0.82rem',
              transition: 'border-color 0.15s, color 0.15s',
            }}
            onMouseEnter={(e) => { e.target.style.borderColor = 'var(--cb-danger)'; e.target.style.color = 'var(--cb-danger)'; }}
            onMouseLeave={(e) => { e.target.style.borderColor = 'var(--cb-border)'; e.target.style.color = 'var(--cb-text-muted)'; }}
          >
            Sign out
          </button>
        </div>
      </aside>

      <CreateRoomModal show={showCreateRoom} onHide={() => setShowCreateRoom(false)} />
    </>
  );
};

export default Sidebar;
