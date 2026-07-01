// src/pages/LoginPage.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  loginUser,
  clearAuthError,
  selectAuthLoading,
  selectAuthError,
  selectIsAuthenticated,
} from '../store/slices/authSlice.js';

const LoginPage = () => {
  const dispatch    = useDispatch();
  const navigate    = useNavigate();
  const location    = useLocation();
  const isLoading   = useSelector(selectAuthLoading);
  const serverError = useSelector(selectAuthError);
  const isAuth      = useSelector(selectIsAuthenticated);

  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});

  const from = location.state?.from?.pathname || '/chat';

  useEffect(() => {
    if (isAuth) navigate(from, { replace: true });
    return () => dispatch(clearAuthError());
  }, [isAuth, navigate, from, dispatch]);

  const validate = () => {
    const e = {};
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e.email = 'Enter a valid email address.';
    if (!form.password)
      e.password = 'Password is required.';
    return e;
  };

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    setErrors((prev) => ({ ...prev, [e.target.name]: undefined }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) { setErrors(e2); return; }
    dispatch(loginUser({ email: form.email.toLowerCase().trim(), password: form.password }));
  };

  return (
    <div className="cb-auth-page">
      <div className="cb-auth-card">
        <div className="cb-auth-logo">Chatter<span>Box</span></div>
        <div className="cb-auth-subtitle">Welcome back. Sign in to continue.</div>

        {serverError && <div className="cb-alert">{serverError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <div className="cb-form-group">
            <label className="cb-label" htmlFor="email">Email</label>
            <input
              id="email"
              name="email"
              type="email"
              value={form.email}
              onChange={handleChange}
              placeholder="john@example.com"
              className={`cb-input ${errors.email ? 'is-invalid' : ''}`}
              autoComplete="email"
            />
            {errors.email && <div className="cb-field-error">{errors.email}</div>}
          </div>

          <div className="cb-form-group">
            <label className="cb-label" htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Your password"
              className={`cb-input ${errors.password ? 'is-invalid' : ''}`}
              autoComplete="current-password"
            />
            {errors.password && <div className="cb-field-error">{errors.password}</div>}
          </div>

          <button type="submit" className="cb-btn-primary" disabled={isLoading}>
            {isLoading ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className="cb-auth-link">
          No account yet? <Link to="/register">Create one</Link>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
