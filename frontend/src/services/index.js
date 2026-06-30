import api from './api';

export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  verify2FA: (data) => api.post('/auth/verify-2fa', data),
  forgotPassword: (email) => api.post('/auth/forgot-password', { email }),
  resetPassword: (token, password) => api.put(`/auth/reset-password/${token}`, { password }),
  verifyEmail: (token) => api.get(`/auth/verify-email/${token}`),
  resendVerification: () => api.post('/auth/resend-verification'),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
};

export const userAPI = {
  updateProfile: (data) => api.put('/users/profile', data),
  uploadAvatar: (formData) => api.post('/users/avatar', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  changePassword: (data) => api.put('/users/change-password', data),
  enable2FA: () => api.post('/users/2fa/enable'),
  confirm2FA: (data) => api.post('/users/2fa/confirm', data),
  toggleFavorite: (vehicleId) => api.post(`/users/favorites/${vehicleId}`),
};

export const vehicleAPI = {
  create: (formData) => api.post('/vehicles', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  getAll: (params) => api.get('/vehicles', { params }),
  getOne: (id) => api.get(`/vehicles/${id}`),
  getBySmartTag: (smartTagId) => api.get(`/vehicles/public/${smartTagId}`),
  update: (id, formData) => api.put(`/vehicles/${id}`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  }),
  delete: (id) => api.delete(`/vehicles/${id}`),
  updateParking: (id, data) => api.put(`/vehicles/${id}/parking`, data),
  getParkingHistory: (id) => api.get(`/vehicles/${id}/parking-history`),
  downloadQR: (id) => api.get(`/vehicles/${id}/qr-download`, { responseType: 'blob' }),
  downloadCard: (id) => api.get(`/vehicles/${id}/card-download`, { responseType: 'blob' }),
  regenerateQR: (id) => api.post(`/vehicles/${id}/regenerate-qr`),
};

export const messageAPI = {
  sendAnonymous: (data) => api.post('/messages/anonymous', data),
  getAll: (params) => api.get('/messages', { params }),
  getOne: (id) => api.get(`/messages/${id}`),
  reply: (id, content) => api.post(`/messages/${id}/reply`, { content }),
  toggleFavorite: (id) => api.put(`/messages/${id}/favorite`),
  delete: (id) => api.delete(`/messages/${id}`),
  markAllRead: () => api.put('/messages/mark-all-read'),
  sendSOS: (data) => api.post('/messages/sos', data),
  sendBreakdown: (data) => api.post('/messages/breakdown', data),
};

export const notificationAPI = {
  getAll: (params) => api.get('/notifications', { params }),
  getUnreadCount: () => api.get('/notifications/unread-count'),
  markAsRead: (id) => api.put(`/notifications/${id}/read`),
  markAllRead: () => api.put('/notifications/mark-all-read'),
  delete: (id) => api.delete(`/notifications/${id}`),
};

export const aiAPI = {
  getSuggestions: (data) => api.post('/ai/suggestions', data),
  rewrite: (message) => api.post('/ai/rewrite', { message }),
  translate: (message, language) => api.post('/ai/translate', { message, language }),
  replySuggestions: (data) => api.post('/ai/reply-suggestions', data),
  checkSpam: (message) => api.post('/ai/check-spam', { message }),
  checkEmergency: (message, category) => api.post('/ai/check-emergency', { message, category }),
  summarize: (message) => api.post('/ai/summarize', { message }),
};

export const dashboardAPI = {
  getStats: () => api.get('/dashboard/stats'),
  getVehicleDashboard: (id) => api.get(`/dashboard/vehicle/${id}`),
  adminStats: () => api.get('/dashboard/admin/stats'),
  adminUsers: (params) => api.get('/dashboard/admin/users', { params }),
  blockUser: (id) => api.put(`/dashboard/admin/users/${id}/block`),
  deleteUser: (id) => api.delete(`/dashboard/admin/users/${id}`),
  adminVehicles: (params) => api.get('/dashboard/admin/vehicles', { params }),
  adminMessages: (params) => api.get('/dashboard/admin/messages', { params }),
  deleteSpam: (id) => api.delete(`/dashboard/admin/messages/${id}`),
  exportUsers: () => api.get('/dashboard/admin/export/users', { responseType: 'blob' }),
  exportMessages: () => api.get('/dashboard/admin/export/messages', { responseType: 'blob' }),
  activityLogs: (params) => api.get('/dashboard/admin/activity', { params }),
};
