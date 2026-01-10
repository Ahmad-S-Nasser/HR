import { apiClient } from './apiClient';
import {
    CandidateDto,
    BasePaginatedList,
    GetCandidatesRequest,
    BaseQueryResult,
    GetMyAnalysisRequest,
    CandidateCvAnalysisDto,
    MyCandidateAnalysisDto,
    CandidateDetailDto,
    BaseCommandResult
} from './types';

export const candidatesApi = {
    // Get candidates
    // Get candidates
    getCandidates: async (params?: GetCandidatesRequest): Promise<BaseQueryResult<BasePaginatedList<CandidateDto>>> => {
        const response = await apiClient.get<BaseQueryResult<BasePaginatedList<CandidateDto>>>('/api/Candidates/GetCandidates', { params });
        return response.data;
    },

    // Get my CV analysis
    getMyAnalysis: async (params?: GetMyAnalysisRequest): Promise<BaseQueryResult<BasePaginatedList<MyCandidateAnalysisDto>>> => {
        const response = await apiClient.get<BaseQueryResult<BasePaginatedList<MyCandidateAnalysisDto>>>('/api/Candidates/MyAnalysis', { params });
        return response.data;
    },

    // Get candidate details
    getCandidateDetails: async (id: string): Promise<BaseQueryResult<CandidateDetailDto>> => {
        const response = await apiClient.get<BaseQueryResult<CandidateDetailDto>>(`/api/Candidates/${id}/details`);
        return response.data;
    },

    // Upload CV
    uploadCv: async (file: File): Promise<BaseQueryResult<{ cvUrl: string }>> => {
        const formData = new FormData();
        formData.append('File', file);
        const response = await apiClient.post<BaseQueryResult<{ cvUrl: string }>>('/api/Candidates/UploadCv', formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
        return response.data;
    },

    // Download CV
    downloadCv: async (id?: string): Promise<BaseQueryResult<{ cvUrl: string, fileName: string }>> => {
        const url = id ? `/api/Candidates/${id}/DownloadCv` : '/api/Candidates/DownloadCv';
        const response = await apiClient.get<BaseQueryResult<{ cvUrl: string, fileName: string }>>(url);
        return response.data;
    },

    // --- Profile ---
    getCandidateProfile: async (): Promise<BaseQueryResult<any>> => {
        const response = await apiClient.get('api/Candidates/Profile');
        return response.data;
    },

    updateProfile: async (data: any): Promise<BaseCommandResult> => {
        const response = await apiClient.put('api/Candidates/UpdateProfile', data);
        return response.data;
    },

    // --- Experience ---
    addExperience: async (data: any): Promise<BaseCommandResult> => {
        const response = await apiClient.post('api/Candidates/Experience', data);
        return response.data;
    },
    updateExperience: async (data: any): Promise<BaseCommandResult> => {
        const response = await apiClient.put('api/Candidates/Experience', data);
        return response.data;
    },
    deleteExperience: async (id: string): Promise<BaseCommandResult> => {
        const response = await apiClient.delete(`api/Candidates/Experience/${id}`);
        return response.data;
    },

    // --- Education ---
    addEducation: async (data: any): Promise<BaseCommandResult> => {
        const response = await apiClient.post('api/Candidates/Education', data);
        return response.data;
    },
    updateEducation: async (data: any): Promise<BaseCommandResult> => {
        const response = await apiClient.put('api/Candidates/Education', data);
        return response.data;
    },
    deleteEducation: async (id: string): Promise<BaseCommandResult> => {
        const response = await apiClient.delete(`api/Candidates/Education/${id}`);
        return response.data;
    },

    // --- Skills ---
    addSkill: async (data: any): Promise<BaseCommandResult> => {
        const response = await apiClient.post('api/Candidates/Skill', data);
        return response.data;
    },
    updateSkill: async (data: any): Promise<BaseCommandResult> => {
        const response = await apiClient.put('api/Candidates/Skill', data);
        return response.data;
    },
    deleteSkill: async (id: string): Promise<BaseCommandResult> => {
        const response = await apiClient.delete(`api/Candidates/Skill/${id}`);
        return response.data;
    },

    // --- Certificates ---
    addCertificate: async (data: any): Promise<BaseCommandResult> => {
        const response = await apiClient.post('api/Candidates/Certificate', data);
        return response.data;
    },
    updateCertificate: async (data: any): Promise<BaseCommandResult> => {
        const response = await apiClient.put('api/Candidates/Certificate', data);
        return response.data;
    },
    deleteCertificate: async (id: string): Promise<BaseCommandResult> => {
        const response = await apiClient.delete(`api/Candidates/Certificate/${id}`);
        return response.data;
    },
};
