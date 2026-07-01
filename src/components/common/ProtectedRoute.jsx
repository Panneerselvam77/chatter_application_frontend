// src/components/common/ProtectedRoute.jsx
import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { selectIsAuthenticated, selectIsInitializing } from '../../store/slices/authSlice.js';

/**
 * Blocks unauthenticated users from accessing protected pages.
 * Preserves the intended destination in location state for post-login redirect.
 */
const ProtectedRoute = ({ children }) => {
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isInitializing  = useSelector(selectIsInitializing);
  const location = useLocation();

  if (isInitializing) {
    return (
      <div className="cb-spinner-wrap" style={{ height: '100vh' }}>
        <div className="spinner-border" style={{ color: 'var(--cb-violet)' }} role="status">
          <span className="visually-hidden">Loading…</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};

export default ProtectedRoute;
