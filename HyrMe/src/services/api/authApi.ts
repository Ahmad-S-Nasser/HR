import { apiClient } from './apiClient';
import {
    LoginRequest,
    RegisterRequest,
    LoginCommandResult,
    RegisterCommandResult,
    BaseCommandResult,
    BaseQueryResult
} from './types';

export const authApi = {
    // Login
    login: async (data: LoginRequest): Promise<LoginCommandResult> => {
        const response = await apiClient.post('api/Users/Login', data);
        return response.data;
    },

    // Register
    register: async (data: RegisterRequest): Promise<RegisterCommandResult> => {
        const response = await apiClient.post('api/Users/CreateUser', data);
        return response.data;
    },

    // Register Candidate (Applicant)
    registerCandidate: async (data: RegisterRequest): Promise<RegisterCommandResult> => {
        const response = await apiClient.post('api/Authentication/RegisterCandidate', data);
        return response.data;
    },

    // Register Company Admin
    registerCompanyAdmin: async (data: RegisterRequest): Promise<RegisterCommandResult> => {
        const response = await apiClient.post('api/Authentication/RegisterCompanyAdmin', data);
        return response.data;
    },

    // Logout
    logout: async (): Promise<void> => {
        await apiClient.post('api/Users/Logout', {});
    },

    // Get current user info/profile
    getUserInfo: async (id?: string): Promise<{ isSuccess: boolean; userInfo?: any; errors?: string[]; errorCode?: string }> => {
        const response = await apiClient.get('api/Users/GetUserInfo', { params: { id } });
        return response.data;
    },

    // Update user profile/settings
    updateProfile: async (data: any): Promise<BaseCommandResult> => {
        const response = await apiClient.put('api/Users/UpdateUser', data);
        return response.data;
    },

    // Logout from all devices
    logoutAllDevices: async (userId: string): Promise<BaseCommandResult> => {
        const response = await apiClient.post('api/Users/LogoutAllDevices', { id: userId });
        return response.data;
    },

    // Deactivate account
    deactivateAccount: async (): Promise<BaseCommandResult> => {
        const response = await apiClient.post('api/Users/DeactivateUser', {});
        return response.data;
    },

    // Delete account
    deleteAccount: async (userId: string): Promise<BaseCommandResult> => {
        const response = await apiClient.delete(`api/Users/DeleteUser`, { params: { userId } });
        return response.data;
    },

    // Export user data
    exportUserData: async (format: 'Pdf' | 'Docx' = 'Pdf'): Promise<any> => {
        const response = await apiClient.get('api/Users/ExportUserData', {
            params: { format },
            responseType: 'blob'
        });
        return response.data;
    },

    // Change Password
    changePassword: async (data: any): Promise<BaseCommandResult> => {
        const response = await apiClient.post('api/Users/ChangePassword', data);
        return response.data;
    },

    // Forgot Password - Send Code
    forgotPassword: async (data: { email: string }): Promise<any> => {
        const response = await apiClient.post('api/Users/ForgotPassword', data);
        return response.data;
    },

    // Confirm Forgot Password - Reset
    confirmForgotPassword: async (data: any): Promise<BaseCommandResult> => {
        const response = await apiClient.post('api/Users/ConfirmForgotPassword', data);
        return response.data;
    },

    // Upload Profile Image
    uploadProfileImage: async (file: File): Promise<{ isSuccess: boolean; imageUrl?: string; errors?: string[] }> => {
        const formData = new FormData();
        formData.append('Image', file);
        const response = await apiClient.post('api/Users/UploadProfileImage', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    }
};

export default authApi;
