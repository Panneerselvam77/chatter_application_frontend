// src/services/authApi.js
import axiosInstance from './axiosInstance.js';

export const authApi = {
  register: (data) => axiosInstance.post('/api/auth/register', data),
  login:    (data) => axiosInstance.post('/api/auth/login', data),
  logout:   ()     => axiosInstance.post('/api/auth/logout'),
  getMe:    ()     => axiosInstance.get('/api/auth/me'),
};
