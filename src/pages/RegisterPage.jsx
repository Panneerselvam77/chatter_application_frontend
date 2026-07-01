// src/pages/RegisterPage.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  registerUser,
  clearAuthError,
  selectAuthLoading,
  selectAuthError,
  selectIsAuthenticated,
} from '../store/slices/authSlice.js';

const INITIAL = { username: '', email: '', password: '', confirmPassword: '', profilePicture: '' };

const RegisterPage = () => {
  const dispatch    = useDispatch();
  const navigate    = useNavigate();
  const isLoading   = useSelector(selectAuthLoading);
  const serverError = useSelector(selectAuthError);
  const isAuth      = useSelector(selectIsAuthenticated);

  const [form, setForm] = useState(INITIAL);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isAuth) navigate('/chat', { replace: true });
    return () => dispatch(clearAuthError());
  }, [isAuth, navigate, dispatch]);

  const validate = () => {
    const e = {};
    if (!form.username.trim() || form.username.length < 3)
      e.username = 'Username must be at least 3 characters.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email))
      e.email = 'Enter a valid email address.';
    if (form.password.length < 8)
      e.password = 'Password must be at least 8 characters.';
    if (form.password !== form.confirmPassword)
      e.confirmPassword = 'Passwords do not match.';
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

    const payload = {
      username: form.username.trim(),
      email: form.email.toLowerCase().trim(),
      password: form.password,
    };
    if (form.profilePicture.trim()) payload.profilePicture = form.profilePicture.trim();

    dispatch(registerUser(payload));
  };

  const Field = ({ name, label, type = 'text', placeholder }) => (
    <div className="cb-form-group">
      <label className="cb-label" htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        value={form[name]}
        onChange={handleChange}
        placeholder={placeholder}
        className={`cb-input ${errors[name] ? 'is-invalid' : ''}`}
        autoComplete={type === 'password' ? 'new-password' : 'off'}
      />
      {errors[name] && <div className="cb-field-error">{errors[name]}</div>}
    </div>
  );

  return (
    <div className="cb-auth-page">
      <div className="cb-auth-card">
        <div className="cb-auth-logo">Chatter<span>Box</span></div>
        <div className="cb-auth-subtitle">Create your account to start chatting.</div>

        {serverError && <div className="cb-alert">{serverError}</div>}

        <form onSubmit={handleSubmit} noValidate>
          <Field name="username"       label="Username"        placeholder="john_doe" />
          <Field name="email"          label="Email"           type="email"    placeholder="john@example.com" />
          <Field name="password"       label="Password"        type="password" placeholder="Min. 8 characters" />
          <Field name="confirmPassword"label="Confirm Password"type="password" placeholder="Repeat password" />
          <Field name="profilePicture" label="Profile Picture URL (optional)" placeholder="https://..." />

          <button type="submit" className="cb-btn-primary" disabled={isLoading}>
            {isLoading ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <div className="cb-auth-link">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
