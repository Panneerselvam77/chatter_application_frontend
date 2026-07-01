// src/App.jsx
import React, { useEffect } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchCurrentUser,
  selectIsAuthenticated,
  selectIsInitializing,
} from './store/slices/authSlice.js';

import ProtectedRoute from './components/common/ProtectedRoute.jsx';
import ErrorBoundary from './components/common/ErrorBoundary.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ChatPage from './pages/ChatPage.jsx';

const App = () => {
  const dispatch       = useDispatch();
  const isInitializing = useSelector(selectIsInitializing);
  const isAuth         = useSelector(selectIsAuthenticated);

  // On app load, attempt to rehydrate the session from the HttpOnly cookie
  useEffect(() => {
    dispatch(fetchCurrentUser());
  }, [dispatch]);

  if (isInitializing) {
    return (
      <div className="cb-spinner-wrap" style={{ height: '100vh' }}>
        <div className="spinner-border" style={{ color: 'var(--cb-violet)' }} role="status">
          <span className="visually-hidden">Loading…</span>
        </div>
      </div>
    );
  }

  return (
    <ErrorBoundary>
      <Routes>
        <Route
          path="/"
          element={<Navigate to={isAuth ? '/chat' : '/login'} replace />}
        />
        <Route path="/login"    element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route
          path="/chat"
          element={
            <ProtectedRoute>
              <ChatPage />
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </ErrorBoundary>
  );
};

export default App;
