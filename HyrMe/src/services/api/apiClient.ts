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
                // Determine if we should preserve the current path as specific redirect "from"
                // But for expired session, usually better to just go to login or home.
                // Standard behavior: Redirect to login.
                // We use window.location.href which behaves like a standard link click (pushes to history).
                // This allows the user to click "Back" to return to the page they were on (though it might 401 again if they don't re-login, 
                // but at least navigation is preserved).

                // Do NOT use history.replaceState(null, '', '/') as it destroys the origin.
                window.location.href = '/login?expired=true';
            }
        }
        return Promise.reject(error);
    }
);
