import { apiClient } from './apiClient';

export const aiApi = {
    /**
     * Process emails and analyze CVs
     * This triggers the Python AI to fetch emails from inbox and analyze all CVs
     */
    processEmails: async (): Promise<{ isSuccess: boolean; jobsProcessed?: number; candidatesAdded?: number; message?: string; errors?: string[] }> => {
        const response = await apiClient.post('api/AI/ProcessEmails', {});
        return response.data;
    },

    /**
     * Start the CV ranking process (legacy method - kept for backward compatibility)
     * This triggers the Python AI to fetch emails and analyze CVs
     */
    startRankProcess: async (): Promise<{ isSuccess: boolean; result?: any; errors?: string[] }> => {
        const response = await apiClient.post('api/AI/StartRankProcess', {});
        return response.data;
    },

    /**
     * Get the status of a rank process by job ID
     */
    getRankStatus: async (jobId: string): Promise<{ isSuccess: boolean; result?: any }> => {
        const response = await apiClient.get(`api/AI/GetRankStatus/${jobId}`);
        return response.data;
    },

    /**
     * Get Admin Dashboard data
     */
    getDashboard: async (): Promise<{ isSuccess: boolean; dashboard?: any; errors?: string[] }> => {
        const response = await apiClient.get('api/Dashboard/GetDashboard');
        return response.data;
    },

    /**
     * Get Applicant Dashboard data
     */
    getApplicantDashboard: async (): Promise<{ isSuccess: boolean; dashboard?: any; errors?: string[] }> => {
        const response = await apiClient.get('api/Dashboard/GetApplicantDashboard');
        return response.data;
    },
};
