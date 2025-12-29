import { apiClient } from './apiClient';
import {
    LoginRequest,
    RegisterRequest,
    LoginCommandResult,
    RegisterCommandResult
} from './types';

export const authApi = {
    // Login
    login: async (data: LoginRequest): Promise<LoginCommandResult> => {
        const response = await apiClient.post('api/Users/Login', data);
        return response.data;
    },

    // Register
    register: async (data: RegisterRequest): Promise<RegisterCommandResult> => {
        const response = await apiClient.post('api/Users/Register', data);
        return response.data;
    },

    // Logout
    logout: async (): Promise<void> => {
        await apiClient.post('api/Users/Logout', {});
    }
};

export default authApi;
