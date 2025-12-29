import { apiClient } from './api/apiClient';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'https://localhost:7022/api';

export interface AIAnalysisResult {
    faceDetected: boolean;
    emotion: string;
    attentionScore: number;
    eyeContact: boolean;
    headPose: string;
    frameWidth: number;
    frameHeight: number;
    confidence: number;
    timestamp: string;
}

export const videoAnalysisApi = {
    /**
     * Upload a video frame for AI analysis
     */
    uploadFrame: async (interviewId: string, frameBlob: Blob): Promise<void> => {
        const formData = new FormData();
        formData.append('file', frameBlob, 'frame.jpg');

        await apiClient.post(`/videoanalysis/process-frame?interviewId=${interviewId}`, formData, {
            headers: {
                'Content-Type': 'multipart/form-data',
            },
        });
    },

    /**
     * Get analysis history for an interview
     */
    getInterviewAnalysisHistory: async (
        interviewId: string,
        limit: number = 50
    ): Promise<AIAnalysisResult[]> => {
        const response = await apiClient.get<{ analyses: AIAnalysisResult[] }>(
            `/videoanalysis/interview/${interviewId}/history?limit=${limit}`
        );
        return response.data.analyses;
    },

    /**
     * Get aggregated analytics for an interview
     */
    getInterviewAnalytics: async (interviewId: string) => {
        const response = await apiClient.get(`/videoanalysis/interview/${interviewId}/analytics`);
        return response.data;
    },
};
