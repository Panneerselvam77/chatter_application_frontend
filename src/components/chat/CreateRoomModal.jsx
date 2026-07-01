// src/components/chat/CreateRoomModal.jsx
import React, { useState } from 'react';
import { Modal, Button } from 'react-bootstrap';
import { useDispatch, useSelector } from 'react-redux';
import { createRoom, selectIsCreatingRoom, selectCreateRoomError } from '../../store/slices/chatSlice.js';

const CreateRoomModal = ({ show, onHide }) => {
  const dispatch     = useDispatch();
  const isCreating   = useSelector(selectIsCreatingRoom);
  const serverError  = useSelector(selectCreateRoomError);

  const [form, setForm] = useState({ name: '', description: '', isPrivate: false });
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || form.name.trim().length < 2) {
      setError('Room name must be at least 2 characters.');
      return;
    }

    const result = await dispatch(createRoom({
      name: form.name.trim(),
      description: form.description.trim(),
      isPrivate: form.isPrivate,
    }));

    if (!result.error) {
      setForm({ name: '', description: '', isPrivate: false });
      onHide();
    }
  };

  return (
    <Modal show={show} onHide={onHide} centered className="cb-modal">
      <Modal.Header closeButton>
        <Modal.Title>Create a room</Modal.Title>
      </Modal.Header>
      <Modal.Body>
        {(error || serverError) && (
          <div className="cb-alert">{error || serverError}</div>
        )}
        <form onSubmit={handleSubmit} id="create-room-form">
          <div className="cb-form-group">
            <label className="cb-label" htmlFor="room-name">Room name</label>
            <input
              id="room-name"
              name="name"
              className="cb-input"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g. general"
              maxLength={50}
            />
          </div>
          <div className="cb-form-group">
            <label className="cb-label" htmlFor="room-desc">Description (optional)</label>
            <input
              id="room-desc"
              name="description"
              className="cb-input"
              value={form.description}
              onChange={handleChange}
              placeholder="What's this room about?"
              maxLength={300}
            />
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
            <input
              type="checkbox"
              id="room-private"
              name="isPrivate"
              checked={form.isPrivate}
              onChange={handleChange}
              style={{ accentColor: 'var(--cb-violet)', width: 16, height: 16 }}
            />
            <label htmlFor="room-private" className="cb-label" style={{ marginBottom: 0 }}>
              Private room
            </label>
          </div>
        </form>
      </Modal.Body>
      <Modal.Footer>
        <button
          onClick={onHide}
          style={{
            background: 'none', border: '1px solid var(--cb-border)',
            color: 'var(--cb-text-muted)', borderRadius: 'var(--radius-md)',
            padding: '8px 16px', cursor: 'pointer', fontSize: '0.875rem',
          }}
        >
          Cancel
        </button>
        <button
          type="submit"
          form="create-room-form"
          className="cb-btn-primary"
          style={{ width: 'auto', padding: '8px 20px' }}
          disabled={isCreating}
        >
          {isCreating ? 'Creating…' : 'Create room'}
        </button>
      </Modal.Footer>
    </Modal>
  );
};

export default CreateRoomModal;
