import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,  
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`; 
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

api.interceptors.response.use(
  response => response, 
  error => {
    if (error.response) {
      if (error.response.status === 401) {
        console.warn("Unauthorized! Redirecting to login...");

        // Option 1: Clear token and redirect
        localStorage.clear();
        window.location.href = "/";

        // Option 2 (optional): Trigger a refresh token flow here instead
      } else if (error.response.status === 403) {
        console.warn("Forbidden! You don’t have access.");
      }
    }
    return Promise.reject(error); // still let caller handle it
  }
);


export default api;