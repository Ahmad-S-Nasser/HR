import { apiClient } from './apiClient';

export interface ActivityLog {
    id: string;
    action: string;
    actionType: string;
    userId: string;
    userName: string;
    details: string;
    ipAddress: string;
    severity: string;
    timestamp: string;
    timeAgo: string;
}

export interface ActivityLogStats {
    totalLogs: number;
    todayLogs: number;
    highSeverityLogs: number;
    uniqueUsers: number;
}

export interface ActivityLogParams {
    searchTerm?: string;
    userId?: string;
    actionType?: string;
    startDate?: string;
    endDate?: string;
    pageNumber?: number;
    pageSize?: number;
}

export interface DateRangeParams {
    startDate?: string;
    endDate?: string;
}

export interface BasePaginatedList<T> {
    items: T[];
    pageNumber: number;
    totalPages: number;
    totalCount: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
}

export interface BaseQueryResult<T> {
    isSuccess: boolean;
    data: T;
    errors?: string[];
    errorCode?: string;
}

export const activityLogsApi = {
    getLogs: async (params: ActivityLogParams) => {
        const response = await apiClient.get<BaseQueryResult<BasePaginatedList<ActivityLog>>>('/api/ActivityLogs', { params });
        return response.data;
    },

    getStats: async (params?: DateRangeParams) => {
        const response = await apiClient.get<BaseQueryResult<ActivityLogStats>>('/api/ActivityLogs/stats', { params });
        return response.data;
    },

    exportLogs: async (params: ActivityLogParams) => {
        const response = await apiClient.get('/api/ActivityLogs/export', {
            params,
            responseType: 'blob'
        });
        return response.data;
    }
};
