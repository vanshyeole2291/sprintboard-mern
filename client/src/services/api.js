import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export function getErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  return error?.response?.data?.message || error?.message || fallback;
}

export const dashboardApi = {
  get: () => api.get('/dashboard').then((res) => res.data),
};

export const projectsApi = {
  list: () => api.get('/projects').then((res) => res.data),
  get: (id) => api.get(`/projects/${id}`).then((res) => res.data),
  create: (data) => api.post('/projects', data).then((res) => res.data),
  update: (id, data) => api.patch(`/projects/${id}`, data).then((res) => res.data),
  remove: (id) => api.delete(`/projects/${id}`).then((res) => res.data),
};

export const tasksApi = {
  list: (params = {}) => api.get('/tasks', { params }).then((res) => res.data),
  get: (id) => api.get(`/tasks/${id}`).then((res) => res.data),
  create: (data) => api.post('/tasks', data).then((res) => res.data),
  update: (id, data) => api.patch(`/tasks/${id}`, data).then((res) => res.data),
  remove: (id) => api.delete(`/tasks/${id}`).then((res) => res.data),
};

export default api;
