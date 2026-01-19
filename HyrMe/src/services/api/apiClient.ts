import axios from 'axios';

// API Base URL
const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://localhost:7022';

// Export base URL for image paths
export const API_BASE_URL_EXPORT = API_BASE_URL;

export const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor for auth token
apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

// Response interceptor for handling 401s
apiClient.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            // Clear token and redirect to login if 401 occurs
            localStorage.removeItem('authToken');

            // Check if we're already on the login page to avoid redirect loops
            if (!window.location.pathname.includes('/login')) {
                // To support "Back to Home", we replace the current history entry with Home
                // and then push Login. This way the history stack becomes [..., Home, Login]
                // instead of [..., ProtectedPage, Login].
                // However, directly manipulating history during a redirect is tricky.

                // Strategy:
                // 1. Save current location as 'from' if needed (though on 401 usually start over).
                // 2. Use history API to push home, then replace with login? No.

                // Requirement: "if user click back he must be back to home page".
                // Simplest: Redirect to home, then redirect to login.
                // Better: 
                window.history.replaceState(null, '', '/');
                window.location.href = '/login?expired=true';
            }
        }
        return Promise.reject(error);
    }
);
