import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:8000/api', // Hardcoding for now, standard Laravel API url
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Interceptor to add token to every request if it exists
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      // optionally trigger a redirect here, but we handle it via AuthContext or components
    }
    return Promise.reject(error);
  }
);

export default api;
