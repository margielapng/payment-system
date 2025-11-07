import axios from 'axios';

const API_URL = process.env.REACT_APP_API_URL || 'https://localhost:5000/api';

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true, // for cookies and sessions
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add Bearer token if present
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

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      // Clear sensitive data and force redirect on Unauthorized
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    // Optionally: handle global messages for 403, 500 etc here
    return Promise.reject(error);
  }
);

export const authAPI = {
  login: (credentials) => api.post('/auth/login', credentials),
  logout: () => api.post('/auth/logout'),
  getMe: () => api.get('/auth/me'),
};

export const paymentAPI = {
  create: (paymentData) => api.post('/payments', paymentData),
  getMyPayments: () => api.get('/payments/my-payments'),
  getAllPayments: (status) => api.get('/payments/all', { params: { status } }),
  verifyPayment: (id) => api.put(`/payments/${id}/verify`),
  submitToSwift: (paymentIds) => api.post('/payments/submit-swift', { paymentIds }),
};

export default api;
