import axios from 'axios';

const API_URL = '/api';

const api = axios.create({
  baseURL: API_URL,
});

// Add token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getSupervisors: () => api.get('/auth/supervisors'),
};

export const formService = {
  submitForm: (data) => api.post('/forms', data),
  getMyForms: () => api.get('/forms/my-forms'),
  getPendingForms: () => api.get('/forms/pending'),
  getSupervisedForms: (status) => api.get('/forms/supervised', { params: { status } }),
  getFormDetails: (id) => api.get(`/forms/${id}`),
  approveForm: (id) => api.post(`/forms/${id}/approve`),
  rejectForm: (id, reason) => api.post(`/forms/${id}/reject`, { reason }),
};

export default api;
