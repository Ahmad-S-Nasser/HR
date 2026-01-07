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
    },

    // Get current user info/profile
    getUserInfo: async (id?: string): Promise<{ isSuccess: boolean; userInfo?: any; errors?: string[] }> => {
        const response = await apiClient.get('api/Users/GetUserInfo', { params: { id } });
        return response.data;
    },

    // Update user profile/settings
    updateProfile: async (data: any): Promise<{ isSuccess: boolean; errors?: string[] }> => {
        const response = await apiClient.put('api/Users/UpdateUser', data);
        return response.data;
    },

    // Logout from all devices
    logoutAllDevices: async (userId: string): Promise<{ isSuccess: boolean; errors?: string[] }> => {
        const response = await apiClient.post('api/Users/LogoutAllDevices', { id: userId });
        return response.data;
    },

    // Deactivate account
    deactivateAccount: async (): Promise<{ isSuccess: boolean; errors?: string[] }> => {
        const response = await apiClient.post('api/Users/DeactivateUser', {});
        return response.data;
    },

    // Delete account
    deleteAccount: async (userId: string): Promise<{ isSuccess: boolean; errors?: string[] }> => {
        const response = await apiClient.delete(`api/Users/DeleteUser`, { params: { userId } });
        return response.data;
    },

    // Export user data
    exportUserData: async (): Promise<{ isSuccess: boolean; jsonData?: string; errors?: string[] }> => {
        const response = await apiClient.get('api/Users/ExportUserData');
        return response.data;
    },

    // Change Password
    changePassword: async (data: any): Promise<{ isSuccess: boolean; errors?: string[] }> => {
        const response = await apiClient.post('api/Users/ChangePassword', data);
        return response.data;
    }
};

export default authApi;
