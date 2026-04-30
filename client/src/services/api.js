import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL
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
  signup: (data) => api.post('/auth/signup', data),
  login: (data) => api.post('/auth/login', data),
  getProfile: () => api.get('/auth/profile'),
  updateProfile: (data) => api.put('/auth/profile', data)
};

export const projectService = {
  getAll: () => api.get('/projects'),
  getById: (id) => api.get(`/projects/${id}`),
  create: (data) => api.post('/projects', data),
  update: (id, data) => api.put(`/projects/${id}`, data),
  delete: (id) => api.delete(`/projects/${id}`),
  addMember: (id, email) => api.post(`/projects/${id}/members`, { email }),
  removeMember: (id, memberId) => api.delete(`/projects/${id}/members`, { data: { memberId } })
};

export const taskService = {
  getByProject: (projectId) => api.get(`/tasks/${projectId}/tasks`),
  getById: (taskId) => api.get(`/tasks/task/${taskId}`),
  create: (projectId, data) => api.post(`/tasks/${projectId}/tasks`, data),
  update: (taskId, data) => api.put(`/tasks/task/${taskId}`, data),
  updateStatus: (taskId, status) => api.patch(`/tasks/task/${taskId}/status`, { status }),
  delete: (taskId) => api.delete(`/tasks/task/${taskId}`),
  getDashboardStats: () => api.get('/tasks/dashboard/stats')
};

export default api;
