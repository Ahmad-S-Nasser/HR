import axios from 'axios';
import {
    CreateInterviewRequest,
    CreateInterviewCommandResult,
    GetInterviewsRequest,
    GenerateInterviewQuestionsRequest,
    GenerateInterviewQuestionsCommandResult,
    UpdateInterviewRequest,
    UpdateInterviewCommandResult,
    BaseQueryResult,
    BasePaginatedList,
    InterviewListVM,
    InterviewVM
} from './types';

// API Base URL
const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://localhost:7022';

// Create axios instance for interviews
const apiClient = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Add auth token interceptor
apiClient.interceptors.request.use((config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
        config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
});

export const interviewsApi = {
    createInterview: async (request: CreateInterviewRequest | FormData): Promise<CreateInterviewCommandResult> => {
        const response = await apiClient.post('/api/Interviews/CreateInterview', request, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },

    scheduleInterview: async (request: any): Promise<any> => {
        const response = await apiClient.post('/api/Interviews/ScheduleInterview', request);
        return response.data;
    },

    updateInterview: async (request: UpdateInterviewRequest | FormData): Promise<UpdateInterviewCommandResult> => {
        const response = await apiClient.put('/api/Interviews/UpdateInterview', request, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },

    getInterviews: async (request: GetInterviewsRequest): Promise<BaseQueryResult<BasePaginatedList<InterviewListVM>>> => {
        const response = await apiClient.get<BaseQueryResult<BasePaginatedList<InterviewListVM>>>('/api/Interviews/GetInterviews', { params: request });
        return response.data;
    },

    getInterview: async (id: string): Promise<BaseQueryResult<InterviewVM>> => {
        const response = await apiClient.get<BaseQueryResult<InterviewVM>>('/api/Interviews/GetInterview', { params: { id } });
        return response.data;
    },

    generateQuestions: async (request: GenerateInterviewQuestionsRequest): Promise<GenerateInterviewQuestionsCommandResult> => {
        const response = await apiClient.post('/api/Interviews/GenerateInterviewQuestions', request);
        return response.data;
    },

    // ============ Candidate-Specific Methods ============

    getMyInterviews: async (params?: { status?: string, round?: string, pageNumber?: number, pageSize?: number }): Promise<BaseQueryResult<BasePaginatedList<InterviewListVM>>> => {
        const response = await apiClient.get<BaseQueryResult<BasePaginatedList<InterviewListVM>>>('/api/Interviews/GetMyInterviews', { params });
        return response.data;
    },

    respondToInvitation: async (interviewId: string, response: 'Accept' | 'Decline' | 'Reschedule', rescheduleDate?: string, rescheduleReason?: string): Promise<BaseQueryResult<any>> => {
        const res = await apiClient.post('/api/Interviews/RespondToInvitation', {
            interviewId,
            response,
            rescheduleDate,
            rescheduleReason
        });
        return res.data;
    },

    startInterview: async (interviewId: string): Promise<BaseQueryResult<any>> => {
        const response = await apiClient.post('/api/Interviews/StartInterview', { interviewId });
        return response.data;
    },

    completeInterview: async (interviewId: string): Promise<BaseQueryResult<any>> => {
        const response = await apiClient.post('/api/Interviews/CompleteInterview', { interviewId });
        return response.data;
    }
};

