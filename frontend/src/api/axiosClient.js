import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'https://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, // needed if backend sends cookies (e.g., auth cookies)
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor: add Bearer token if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor: handle errors globally
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status } = error.response;

      if (status === 401) {
        // Unauthorized: clear token and redirect to login
        localStorage.removeItem('token');
        window.location.href = '/login';
      }

      if (status === 403) {
        alert('Access denied. You do not have permission to perform this action.');
      }

      // Add more custom global error handling as needed
    }
    return Promise.reject(error);
  }
);

export default api;
