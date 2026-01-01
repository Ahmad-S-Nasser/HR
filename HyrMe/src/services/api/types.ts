
// API Types matching backend DTOs

export interface BaseCommandResult {
    isSuccess: boolean;
    errorCode?: string;
    errors?: string[];
}

export interface BaseQueryResult<T> extends BaseCommandResult {
    data?: T;
}

export interface CompanyDto {
    id: string;
    name: string;
    domain: string;
    industry: string;
    size: string;
    logoUrl?: string; // Optional since nullable in C#? Usually strings are nullable in C#.
    address: string;
    website: string;
    description: string;
}

// Job Status enum matching backend
export enum JobStatus {
    Pending = "Pending",
    Published = "Published",
    Created = "Created",
    Closed = "Closed",
    Archived = "Archived"
}

export enum JobType {
    FullTime = 1,
    PartTime = 2,
    Contract = 3,
    Internship = 4,
    Freelance = 5
}

// Job DTO from GetJobQuery
export interface JobVM {
    id: string;
    title: string;
    startExperienceRange: number;
    endExperienceRange: number;
    experienceRange: string;
    email?: string;
    director?: string;
    department?: string;
    additionalInfo?: string;
    price?: number;
    status: JobStatus;
    statusChangedDate?: string;
    createdDate?: string;
    aboutThisJob?: string;
    responsibilities?: string[];
    qualifications?: string[];
    emailSubject?: string;
    jobType?: JobType;
    location?: string;
    isApplied?: boolean;
}

// Job List DTO from GetJobsQuery
export interface JobListVM {
    id: string;
    title: string;
    startExperienceRange: number;
    endExperienceRange: number;
    experienceRange: string;
    email?: string;
    director?: string;
    department?: string;
    additionalInfo?: string;
    price?: number;
    status: JobStatus;
    statusChangedDate?: string;
    createdDate?: string;
    aboutThisJob?: string;
    responsibilities?: string[];
    qualifications?: string[];
    jobType?: JobType;
    location?: string;
    isApplied?: boolean;
    applicationStatus?: string;
}

// Paginated Query
export interface BasePaginatedQuery {
    pageNumber?: number;
    pageSize?: number;
    filters?: FilteredQuery[];
    sorts?: SortedQuery[];
    searchTerm?: string;
}

export interface FilteredQuery {
    propertyName?: string;
    values: string[];
    type: FilterType;
    operator: FilterOperator;
}

export interface SortedQuery {
    propertyName: string;
    direction: SortDirection;
}

export enum FilterType {
    Equals = 1,
    NotEquals,
    Range,
    Contains,
    LessThan,
    LessThanOrEqual,
    GreaterThan,
    GreaterThanOrEqual
}

export enum FilterOperator {
    And = 1,
    Or
}

export enum SortDirection {
    ASC = 1,
    DESC = 2
}

// Paginated List
export interface BasePaginatedList<T> {
    items: T[];
    pageNumber: number;
    totalPages: number;
    totalCount: number;
    hasPreviousPage: boolean;
    hasNextPage: boolean;
}

// Query Results


export interface CreateJobCommandResult extends BaseCommandResult {
    id?: string;
    generatedDescription?: {
        aboutThisJob?: string;
        responsibilities?: string[];
        qualifications?: string[];
    };
}

export interface UpdateJobCommandResult extends BaseCommandResult {
    id?: string;
}

export interface ChangeJobStatusCommandResult extends BaseCommandResult {
    id?: string;
}

export interface DeleteJobCommandResult extends BaseCommandResult {
    id?: string;
}

// Request DTOs
export interface CreateJobRequest {
    title: string;
    experienceRange?: string;
    startExperienceRange?: number;
    endExperienceRange?: number;
    startDate?: string;
    endDate?: string;
    email?: string;
    director?: string;
    department?: string;
    additionalInfo?: string;
    price?: number;
    aboutThisJob?: string;
    responsibilities?: string[];
    qualifications?: string[];
    jobType?: JobType;
}

export interface UpdateJobRequest {
    id: string;
    title: string;
    experienceRange?: string;
    startExperienceRange?: number;
    endExperienceRange?: number;
    email?: string;
    director?: string;
    department?: string;
    additionalInfo?: string;
    price?: number;
    aboutThisJob?: string;
    responsibilities?: string[];
    qualifications?: string[];
    jobType?: JobType;
}

export interface ChangeJobStatusRequest {
    id: string;
    status: JobStatus;
}

export interface GetJobsRequest extends BasePaginatedQuery {
    publishedOnly?: boolean;
    excludeApplied?: boolean;
}

// Auth Types
export interface LoginRequest {
    userName: string;
    password: string;
    deviceId?: string;
}

export interface RegisterRequest {
    email: string;
    password: string;
    name?: string;
    phoneNumber?: string;
    roles?: string[];
}

export interface LoginCommandResult extends BaseCommandResult {
    token?: string;
    need2FA?: boolean;
    isLockout?: boolean;
    isNotAllowed?: boolean;
}

export interface RegisterCommandResult extends BaseCommandResult {
    token?: string;
}

export interface UserInfo {
    sub: string; // username
    jti: string; // user id
    email: string;
    name: string;
    roles: string | string[];
    exp: number;
    iss: string;
    aud: string;
}

// AI Generation Types
export interface JobDescriptionInput {
    job_title: string;
    years_of_experience_from: string;
    years_of_experience_to: string;
    job_application_start_date?: string;
    job_application_end_date?: string;
    department?: string;
    email?: string;
    reporting_line?: string;
    language: string;
    extra_information?: string;
    email_subject?: string;
}

export interface GenerateJobDescriptionCommand {
    jdInput: JobDescriptionInput;
}

export interface GenerateJobDescriptionResult extends BaseCommandResult {
    result?: {
        job: {
            "About this Job": string;
            Responsibilities: string[];
            Qualifications: string[];
        }
    };
}

// Assessment Types
export enum AssessmentType {
    Technical = 'Technical',
    Behavioral = 'Behavioral',
    Creative = 'Creative'
}

export enum AssessmentStatus {
    Draft = 'Draft',
    Active = 'Active',
    Archived = 'Archived'
}

export enum QuestionType {
    Text = 'Text',
    Coding = 'Coding',
    MultiChoice = 'MultiChoice',
    ScenarioBased = 'ScenarioBased'
}

export interface QuestionVM {
    id: string;
    type: string;
    questionText: string;
    order: number;
    points: number;
    isAIGenerated: boolean;
    configurationJson: string;
}

export interface AssessmentVM {
    id: string;
    title: string;
    jobId: string;
    jobTitle: string;
    type: string;
    status: string;
    createdBy: string;
    createdDate: string;
    duration: number;
    totalQuestions: number;
    candidatesAssigned: number;
    questions: QuestionVM[];
}

export interface AssessmentListVM {
    id: string;
    title: string;
    jobId: string;
    jobTitle: string;
    type: string;
    status: string;
    createdBy: string;
    createdDate: string;
    duration: number;
    totalQuestions: number;
    candidatesAssigned: number;
}

export interface CreateAssessmentRequest {
    title: string;
    jobId: string;
    type: AssessmentType;
    duration: number;
}

export interface CreateAssessmentCommandResult extends BaseCommandResult {
    id?: string;
}

export interface UpdateAssessmentRequest {
    id: string;
    title: string;
    type: AssessmentType;
    duration: number;
}

export interface UpdateAssessmentCommandResult extends BaseCommandResult {
    id?: string;
}

export interface ChangeAssessmentStatusRequest {
    id: string;
    status: AssessmentStatus;
}

export interface ChangeAssessmentStatusCommandResult extends BaseCommandResult {
    id?: string;
}

export interface DeleteAssessmentCommandResult extends BaseCommandResult {
    id?: string;
}

export interface GetAssessmentsRequest {
    pageNumber?: number;
    pageSize?: number;
    jobId?: string;
    type?: AssessmentType;
    status?: AssessmentStatus;
    searchTerm?: string;
}



export interface AddQuestionRequest {
    assessmentId: string;
    type: QuestionType;
    questionText: string;
    points: number;
    configurationJson: string;
    order?: number;
}

export interface AddQuestionCommandResult extends BaseCommandResult {
    id?: string;
}

export interface GenerateAIQuestionsRequest {
    assessmentId?: string;
    jobId: string;
    assessmentType: string;
    numberOfQuestions: number;
    additionalContext?: string;
}

export interface QuestionDto {
    id: string;
    type: string;
    questionText: string;
    points: number;
    order?: number;
    isAIGenerated?: boolean;
    configurationJson?: string;
    section?: string;
}

export interface GenerateAIQuestionsCommandResult extends BaseCommandResult {
    generatedQuestions?: QuestionDto[];
}

// Candidate Assignment Types

export interface CandidateAssignmentVM {
    candidateId: string;
    candidateName: string;
    assignedDate: string;
    completedDate?: string;
    status: string;
    score?: number;
}

export interface AssignCandidatesRequest {
    assessmentId: string;
    candidateIds: string[];
}

export interface AssignCandidatesCommandResult extends BaseCommandResult {
    assignedCount?: number;
}

export interface UnassignCandidateCommandResult extends BaseCommandResult {
}



// Question Management Types

export interface UpdateQuestionRequest {
    id: string;
    questionText: string;
    type: QuestionType;
    points: number;
    configurationJson: string;
}

export interface UpdateQuestionCommandResult extends BaseCommandResult {
    id?: string;
}

export interface DeleteQuestionCommandResult extends BaseCommandResult {
}

// Candidates Types

export interface CandidateCvAnalysisDto {
    fileName: string;
    jobTitle: string;
    cvStatus?: string;
    date?: string;
    strengths: string[];
    weaknesses: string[];
    response: string;
}

export interface TopCandidateAnalysisDto {
    strengths: string[];
    weaknesses: string[];
}

export interface CandidateDto {
    id: string;
    name: string;
    rating: number;
    match: string;
    isTopThree: boolean;
    cv?: CandidateCvAnalysisDto;
}



export interface GetCandidatesRequest {
    id?: string;
    jobId?: string;
    pageNumber?: number;
    pageSize?: number;
}

// Candidate Analysis Types

export interface MyCandidateAnalysisDto {
    id: string;
    jobTitle: string;
    jobId: string;
    jobEmailSubject: string;
    rating: number;
    match: string;
    matchStatus: string;
    isTopCandidate: boolean;
    analysisDate: string;
    cvAnalysis?: CandidateCvAnalysisDto;
    topCandidateAnalysis?: TopCandidateAnalysisDto;
}

export interface GetMyAnalysisRequest extends BasePaginatedQuery {
    jobId?: string;
    excludeApplied?: boolean;
}

// Interview Types

export enum InterviewType {
    Online = 'Online',
    InPerson = 'InPerson',
    Phone = 'Phone'
}

export enum InterviewRound {
    HR = 'HR',
    Technical = 'Technical',
    Managerial = 'Managerial',
    Final = 'Final'
}

export enum InterviewStatus {
    Scheduled = 'Scheduled',
    InProgress = 'InProgress',
    Completed = 'Completed',
    Cancelled = 'Cancelled'
}

export enum InterviewQuestionType {
    MultipleChoice = 'MultipleChoice',
    OpenEnded = 'OpenEnded',
    TechnicalCoding = 'TechnicalCoding',
    Behavioral = 'Behavioral'
}

export enum QuestionDifficulty {
    Easy = 'Easy',
    Medium = 'Medium',
    Hard = 'Hard'
}

export interface InterviewerDto {
    name: string;
    role: string;
    email: string;
}

export interface InterviewQuestionDto {
    questionText: string;
    questionType: InterviewQuestionType;
    difficultyLevel: QuestionDifficulty;
    configurationJson: string;
    isAIGenerated?: boolean;
    order?: number;
}

export interface CreateInterviewRequest {
    title: string;
    jobId: string;
    candidateId: string;
    type: InterviewType;
    round: InterviewRound;
    scheduledDate: string;
    duration: number;
    preparationNotes?: string;
    interviewGuideUrl?: string;
    enableWebcamMonitoring: boolean;
    requireIdVerification: boolean;
    interviewers: InterviewerDto[];
}

export interface CreateInterviewCommandResult extends BaseCommandResult {
    id?: string;
}

export interface UpdateInterviewRequest {
    id: string;
    title: string;
    jobId: string;
    candidateId: string;
    type: InterviewType;
    round: InterviewRound;
    scheduledDate: string;
    duration: number;
    preparationNotes?: string;
    interviewGuideUrl?: string;
    enableWebcamMonitoring: boolean;
    requireIdVerification: boolean;
    interviewers: InterviewerDto[];
}

export interface UpdateInterviewCommandResult extends BaseCommandResult {
    id?: string;
}

export interface InterviewListVM {
    id: string;
    title: string;
    jobTitle: string;
    candidateName: string;
    type: string;
    round: string;
    scheduledDate: string;
    duration: number;
    status: string;
    questionCount: number;
    interviewerCount: number;
}



export interface GetInterviewsRequest extends BasePaginatedQuery {
    jobId?: string;
    candidateId?: string;
    status?: InterviewStatus;
    round?: InterviewRound;
}

export interface InterviewVM {
    id: string;
    title: string;
    jobId: string;
    jobTitle: string;
    candidateId: string;
    candidateName: string;
    type: string;
    round: string;
    scheduledDate: string;
    duration: number;
    status: string;
    preparationNotes: string;
    interviewGuideUrl: string;
    enableWebcamMonitoring: boolean;
    requireIdVerification: boolean;
    createdBy: string;
    createdDate: string;
    questions: InterviewQuestionDto[];
    interviewers: InterviewerDto[];
}



export interface GenerateInterviewQuestionsRequest {
    jobId: string;
    round: InterviewRound;
    difficultyLevel: QuestionDifficulty;
    numberOfQuestions: number;
}

export interface GenerateInterviewQuestionsCommandResult extends BaseCommandResult {
    questions?: InterviewQuestionDto[];
}

// Job Application Types
export interface CreateApplicationRequest {
    jobId: string;
    coverLetter?: string;
}

export interface CreateApplicationResult extends BaseCommandResult {
    id?: string;
}

export interface MyApplicationVM {
    id: string;
    jobId: string;
    jobTitle: string;
    companyName: string;
    appliedDate: string;
    status: string;
    nextStep?: string;
}

