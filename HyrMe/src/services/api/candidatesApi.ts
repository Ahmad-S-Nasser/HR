import { apiClient } from './apiClient';
import {
    CandidateDto,
    GetCandidatesRequest,
    BaseQueryResult,
    BasePaginatedList,
    MyCandidateAnalysisDto,
    GetMyAnalysisRequest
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
    getCandidateDetails: async (id: string): Promise<BaseQueryResult<any>> => {
        const response = await apiClient.get<BaseQueryResult<any>>(`/api/Candidates/${id}/details`);
        return response.data;
    },
};
