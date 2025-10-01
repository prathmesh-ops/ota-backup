import axios, { AxiosInstance } from 'axios';

const httpClient: AxiosInstance = axios.create({
    baseURL: process.env.NEXT_PUBLIC_BACKEND_URL, // Replace with your API base URL
    timeout: 10000, // Request timeout in milliseconds
    headers: {
        'Content-Type': 'application/json',
        // Add other default headers here
    },
});

// Add a request interceptor
httpClient.interceptors.request.use(
    (config: import('axios').InternalAxiosRequestConfig): import('axios').InternalAxiosRequestConfig => {
        // Modify request config before sending the request
        // For example, add an authorization token
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error: any): Promise<any> => {
        // Handle request error
        return Promise.reject(error);
    }
);

// Add a response interceptor
httpClient.interceptors.response.use(
    response => {
        // Handle response data
        return response;
    },
    error => {
        // Handle response error
        if (error.response && error.response.status === 401) {
            // Handle unauthorized error
            // For example, redirect to login page
        }
        return Promise.reject(error);
    }
);

export default httpClient;