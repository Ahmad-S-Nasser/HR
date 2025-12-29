import { apiClient } from './apiClient';
import {
    AssessmentVM,
    AssessmentListVM,
    CreateAssessmentRequest,
    CreateAssessmentCommandResult,
    UpdateAssessmentRequest,
    UpdateAssessmentCommandResult,
    ChangeAssessmentStatusRequest,
    ChangeAssessmentStatusCommandResult,
    DeleteAssessmentCommandResult,
    GetAssessmentsRequest,
    AddQuestionRequest,
    AddQuestionCommandResult,
    UpdateQuestionRequest,
    UpdateQuestionCommandResult,
    DeleteQuestionCommandResult,
    GenerateAIQuestionsRequest,
    GenerateAIQuestionsCommandResult,
    AssignCandidatesRequest,
    AssignCandidatesCommandResult,
    UnassignCandidateCommandResult,
    BaseQueryResult,
    BasePaginatedList,
    CandidateAssignmentVM,
} from './types';

const assessmentsApi = {
    // Get all assessments with filters and pagination
    getAssessments: async (params?: GetAssessmentsRequest): Promise<BaseQueryResult<BasePaginatedList<AssessmentListVM>>> => {
        const response = await apiClient.get<BaseQueryResult<BasePaginatedList<AssessmentListVM>>>('/api/Assessments/GetAssessments', { params });
        return response.data;
    },

    // Get single assessment by ID
    getAssessment: async (id: string): Promise<BaseQueryResult<AssessmentVM>> => {
        const response = await apiClient.get<BaseQueryResult<AssessmentVM>>('/api/Assessments/GetAssessment', {
            params: { id },
        });
        return response.data;
    },

    // Create new assessment
    createAssessment: async (data: CreateAssessmentRequest): Promise<CreateAssessmentCommandResult> => {
        const response = await apiClient.post('/api/Assessments/CreateAssessment', data);
        return response.data;
    },

    // Update assessment
    updateAssessment: async (data: UpdateAssessmentRequest): Promise<UpdateAssessmentCommandResult> => {
        const response = await apiClient.put('/api/Assessments/UpdateAssessment', data);
        return response.data;
    },

    // Change assessment status
    changeAssessmentStatus: async (data: ChangeAssessmentStatusRequest): Promise<ChangeAssessmentStatusCommandResult> => {
        const response = await apiClient.put('/api/Assessments/ChangeAssessmentStatus', data);
        return response.data;
    },

    // Delete assessment
    deleteAssessment: async (id: string): Promise<DeleteAssessmentCommandResult> => {
        const response = await apiClient.delete('/api/Assessments/DeleteAssessment', {
            params: { id },
        });
        return response.data;
    },

    // Add question to assessment
    addQuestion: async (data: AddQuestionRequest): Promise<AddQuestionCommandResult> => {
        const response = await apiClient.post('/api/Assessments/AddQuestion', data);
        return response.data;
    },

    // Update question
    updateQuestion: async (data: UpdateQuestionRequest): Promise<UpdateQuestionCommandResult> => {
        const response = await apiClient.put('/api/Assessments/UpdateQuestion', data);
        return response.data;
    },

    // Delete question
    deleteQuestion: async (id: string): Promise<DeleteQuestionCommandResult> => {
        const response = await apiClient.delete('/api/Assessments/DeleteQuestion', {
            params: { id }
        });
        return response.data;
    },

    // Generate AI questions
    generateAIQuestions: async (data: GenerateAIQuestionsRequest): Promise<GenerateAIQuestionsCommandResult> => {
        const response = await apiClient.post('/api/Assessments/GenerateAIQuestions', data);
        return response.data;
    },

    // Candidate assignment
    assignCandidates: async (data: AssignCandidatesRequest): Promise<AssignCandidatesCommandResult> => {
        const response = await apiClient.post('/api/Assessments/AssignCandidates', data);
        return response.data;
    },

    unassignCandidate: async (assessmentId: string, candidateId: string): Promise<UnassignCandidateCommandResult> => {
        const response = await apiClient.delete('/api/Assessments/UnassignCandidate', {
            params: { assessmentId, candidateId }
        });
        return response.data;
    },

    getAssignedCandidates: async (assessmentId: string): Promise<BaseQueryResult<CandidateAssignmentVM[]>> => {
        const response = await apiClient.get<BaseQueryResult<CandidateAssignmentVM[]>>('/api/Assessments/GetAssignedCandidates', {
            params: { assessmentId }
        });
        return response.data;
    },
};

export default assessmentsApi;
