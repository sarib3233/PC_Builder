import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:5000/api';

const api = axios.create({ baseURL: API_BASE });

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(err);
  }
);

export const auth = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
};

export const components = {
  getAll: (params) => api.get('/components', { params }),
  getCategories: () => api.get('/components/categories'),
  getById: (id) => api.get(`/components/${id}`),
};

export const builds = {
  getAll: () => api.get('/builds'),
  getById: (id) => api.get(`/builds/${id}`),
  create: (data) => api.post('/builds', data),
  update: (id, data) => api.put(`/builds/${id}`, data),
  delete: (id) => api.delete(`/builds/${id}`),
  compare: (buildIds) => api.post('/builds/compare', { buildIds }),
  analyze: (componentIds) => api.post('/builds/analyze', { components: componentIds }),
};

export default api;
