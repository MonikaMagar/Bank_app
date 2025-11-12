import axios from 'axios';

const API_BASE_URL = 'http://localhost:5001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Menu APIs
export const menuAPI = {
  getAll: (params) => api.get('/menu', { params }),
  getById: (id) => api.get(`/menu/${id}`),
  create: (data) => api.post('/menu', data),
  update: (id, data) => api.put(`/menu/${id}`, data),
  delete: (id) => api.delete(`/menu/${id}`),
  toggleAvailability: (id) => api.patch(`/menu/${id}/toggle`),
};

// Order APIs
export const orderAPI = {
  create: (data) => api.post('/orders', data),
  getAll: (params) => api.get('/orders', { params }),
  getById: (id) => api.get(`/orders/${id}`),
  updateStatus: (id, status) => api.patch(`/orders/${id}/status`, { status }),
  getToday: () => api.get('/orders/today'),
  getReport: (params) => api.get('/orders/report', { params }),
};

// KOT APIs
export const kotAPI = {
  getAll: (params) => api.get('/kot', { params }),
  getActive: () => api.get('/kot/active'),
  getById: (id) => api.get(`/kot/${id}`),
  updateItemStatus: (id, itemId, status) => api.patch(`/kot/${id}/item`, { itemId, status }),
  updateStatus: (id, status) => api.patch(`/kot/${id}/status`, { status }),
};

// Payment APIs
export const paymentAPI = {
  create: (data) => api.post('/payments', data),
  getAll: (params) => api.get('/payments', { params }),
  getById: (id) => api.get(`/payments/${id}`),
  getByOrder: (orderId) => api.get(`/payments/order/${orderId}`),
  getToday: () => api.get('/payments/today'),
};

export default api;
