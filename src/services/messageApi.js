// src/services/messageApi.js
import axiosInstance from './axiosInstance.js';

export const messageApi = {
  getDirectMessages: (partnerId, page = 1) =>
    axiosInstance.get(`/api/messages/direct/${partnerId}?page=${page}`),
};
