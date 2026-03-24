import axios from 'axios';

// Create an Axios instance configured to point to our monorepo backend API
export const api = axios.create({
    baseURL: 'http://localhost:5000/api', // Assume API runs on 5000 as seen in the logs
    headers: {
        'Content-Type': 'application/json',
    },
});

// Intercept requests and attach JWT token if present
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token && config.headers) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Intercept responses, e.g., to handle 401s globally
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            // Hard reload or let the AuthContext catch the missing token
        }
        return Promise.reject(error);
    }
);
