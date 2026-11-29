import axios from 'axios';

const api = axios.create({
  baseURL: '/api', // proxied to backend via Vite config
});

// Interceptor to add Authorization header if token present
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) {
    config.headers = {
      ...config.headers,
      Authorization: `Bearer ${token}`,
    };
  }
  return config;
});

export default api;
