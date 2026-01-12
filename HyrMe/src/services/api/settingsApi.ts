import { apiClient } from './apiClient';
import { SystemSetting, GetSystemSettingsResult, BaseCommandResult } from './types';

export const settingsApi = {
    // Get global system settings
    getSystemSettings: async (): Promise<GetSystemSettingsResult> => {
        const response = await apiClient.get('api/Settings/GetSystemSettings');
        return response.data;
    },

    // Update global system settings
    updateSystemSettings: async (data: SystemSetting): Promise<BaseCommandResult> => {
        const response = await apiClient.put('api/Settings/UpdateSystemSettings', data);
        return response.data;
    }
};

export default settingsApi;
