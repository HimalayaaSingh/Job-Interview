import axios from 'axios';

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  headers: { 'Content-Type': 'application/json' }
});

let unauthorizedHandler = () => {};
export const setUnauthorizedHandler = (handler) => { unauthorizedHandler = handler; };
let sessionToast = () => {};
export const setSessionToast = (handler) => { sessionToast = handler; };

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('jobportal_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      unauthorizedHandler();
      sessionToast('Your session has expired. Please sign in again.', 'error');
    }
    return Promise.reject(error);
  }
);
