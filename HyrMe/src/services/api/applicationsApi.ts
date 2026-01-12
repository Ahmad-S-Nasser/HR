import { apiClient } from './apiClient';
import {
    CreateApplicationRequest,
    CreateApplicationResult,
    BaseQueryResult,
    BasePaginatedList,
    MyApplicationVM,
    BasePaginatedQuery
} from './types';

export const applicationsApi = {
    // Apply for a job
    applyJob: async (data: CreateApplicationRequest): Promise<CreateApplicationResult> => {
        const response = await apiClient.post<CreateApplicationResult>('/api/Applications/Apply', data);
        return response.data;
    },

    // Get current candidate's applications
    getMyApplications: async (params?: BasePaginatedQuery): Promise<BaseQueryResult<BasePaginatedList<MyApplicationVM>>> => {
        const response = await apiClient.get<BaseQueryResult<BasePaginatedList<MyApplicationVM>>>('/api/Applications/MyApplications', { params });
        return response.data;
    },
};

export default applicationsApi;
