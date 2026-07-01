// src/services/roomApi.js
import axiosInstance from './axiosInstance.js';

export const roomApi = {
  getAllRooms:     (page = 1)  => axiosInstance.get(`/api/rooms?page=${page}`),
  getDashboard:   ()          => axiosInstance.get('/api/users/dashboard'),
  createRoom:     (data)      => axiosInstance.post('/api/rooms', data),
  joinRoom:       (roomId)    => axiosInstance.post(`/api/rooms/${roomId}/join`),
  leaveRoom:      (roomId)    => axiosInstance.post(`/api/rooms/${roomId}/leave`),
  getRoomMessages:(roomId, page = 1) => axiosInstance.get(`/api/rooms/${roomId}/messages?page=${page}`),
};
