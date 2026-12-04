import axios from 'axios';

export const API_ORIGIN =
  import.meta.env.VITE_API_ORIGIN || 'http://localhost:5000';

export const AUTH_TOKEN_KEY = 'closetcue_token';

const api = axios.create({
  baseURL: `${API_ORIGIN}/api`,
});

// Attach JWT token to every outgoing request
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(AUTH_TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

let onUnauthorizedCallback = null;
export const setUnauthorizedHandler = (handler) => {
  onUnauthorizedCallback = handler;
};

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const requestUrl = error?.config?.url || '';
    const isAuthAttempt =
      requestUrl.includes('/auth/login') ||
      requestUrl.includes('/auth/register') ||
      requestUrl.includes('/auth/google');

    if (error?.response?.status === 401 && !isAuthAttempt) {
      localStorage.removeItem(AUTH_TOKEN_KEY);
      if (onUnauthorizedCallback) {
        onUnauthorizedCallback();
      }
    }
    return Promise.reject(error);
  }
);

export const getImageUrl = (imagePath) => {
  if (!imagePath) return '';
  if (imagePath.startsWith('http://') || imagePath.startsWith('https://')) {
    return imagePath;
  }
  return `${API_ORIGIN}${imagePath}`;
};

export const extractErrorMessage = (error, fallback = 'Something went wrong') => {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (!error?.response && error?.message === 'Network Error') {
    return `Cannot reach the backend server at ${API_ORIGIN}. Make sure you started the backend in a separate terminal (cd server && npm run dev).`;
  }
  if (error?.message) {
    return error.message;
  }
  return fallback;
};

// Auth APIs
export const fetchAuthConfig = async () => {
  const response = await api.get('/auth/config');
  return response.data;
};

export const registerUser = async (payload) => {
  const response = await api.post('/auth/register', payload);
  return response.data;
};

export const loginUser = async (payload) => {
  const response = await api.post('/auth/login', payload);
  return response.data;
};

export const googleLoginUser = async (credential) => {
  const response = await api.post('/auth/google', { credential });
  return response.data;
};

export const fetchCurrentUser = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};

// Dashboard API
export const fetchDashboardStats = async () => {
  const response = await api.get('/dashboard');
  return response.data;
};

// Clothing APIs
export const fetchClothes = async (params = {}) => {
  const response = await api.get('/clothes', { params });
  return response.data;
};

export const fetchClothingById = async (id) => {
  const response = await api.get(`/clothes/${id}`);
  return response.data;
};

export const createClothingItem = async (formData) => {
  const response = await api.post('/clothes', formData);
  return response.data;
};

export const updateClothingItem = async (id, formData) => {
  const response = await api.put(`/clothes/${id}`, formData);
  return response.data;
};

export const deleteClothingItem = async (id) => {
  const response = await api.delete(`/clothes/${id}`);
  return response.data;
};

// Outfit APIs
export const fetchOutfits = async () => {
  const response = await api.get('/outfits');
  return response.data;
};

export const fetchOutfitById = async (id) => {
  const response = await api.get(`/outfits/${id}`);
  return response.data;
};

export const createOutfit = async (payload) => {
  const response = await api.post('/outfits', payload);
  return response.data;
};

export const deleteOutfit = async (id) => {
  const response = await api.delete(`/outfits/${id}`);
  return response.data;
};

export default api;
