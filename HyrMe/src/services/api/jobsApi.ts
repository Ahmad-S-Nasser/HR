import { apiClient } from './apiClient';
import {
    CreateJobCommandResult,
    UpdateJobCommandResult,
    ChangeJobStatusCommandResult,
    DeleteJobCommandResult,
    CreateJobRequest,
    UpdateJobRequest,
    ChangeJobStatusRequest,
    GetJobsRequest,
    GenerateJobDescriptionCommand,
    GenerateJobDescriptionResult,
    BaseQueryResult,
    BasePaginatedList,
    JobListVM,
    JobVM
} from './types';

export const jobsApi = {
    // Get all jobs with pagination
    getJobs: async (params?: GetJobsRequest): Promise<BaseQueryResult<BasePaginatedList<JobListVM>>> => {
        const response = await apiClient.post<BaseQueryResult<BasePaginatedList<JobListVM>>>('/api/Jobs/GetJobs', params || {
            pageNumber: 1,
            pageSize: 100,
        });
        return response.data;
    },

    // Get single job by ID
    getJob: async (id: string): Promise<BaseQueryResult<JobVM>> => {
        const response = await apiClient.get<BaseQueryResult<JobVM>>('/api/Jobs/GetJob', {
            params: { id },
        });
        return response.data;
    },

    // Create a new job
    createJob: async (data: CreateJobRequest): Promise<CreateJobCommandResult> => {
        const response = await apiClient.post('/api/Jobs/CreateJob', data);
        return response.data;
    },

    // Update an existing job
    updateJob: async (data: UpdateJobRequest): Promise<UpdateJobCommandResult> => {
        const response = await apiClient.put('/api/Jobs/UpdateJob', data);
        return response.data;
    },

    // Change job status
    changeJobStatus: async (data: ChangeJobStatusRequest): Promise<ChangeJobStatusCommandResult> => {
        const response = await apiClient.patch('/api/Jobs/ChangeJobStatus', data);
        return response.data;
    },

    // Delete a job
    deleteJob: async (id: string): Promise<DeleteJobCommandResult> => {
        const response = await apiClient.delete('/api/Jobs/DeleteJob', {
            params: { id },
        });
        return response.data;
    },

    // Generate Job Description
    generateJobDescription: async (data: GenerateJobDescriptionCommand): Promise<GenerateJobDescriptionResult> => {
        const response = await apiClient.post('/api/AI/GenerateJobDescription', data);
        return response.data;
    },
};

export default jobsApi;
