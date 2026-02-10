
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
    email?: string;
    phone?: string;
    foundedYear?: string;
    openRoles?: number;
    hiredCount?: number;
    rating?: number;
    isActive: boolean;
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
    benefits?: JobBenefits;
    emailSubject?: string;
    jobType?: JobType;
    location?: string;
    isApplied?: boolean;
    isBookmarked?: boolean;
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
    isBookmarked?: boolean;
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
    benefits?: JobBenefits;
    jobType?: JobType;
    location?: string;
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
    benefits?: JobBenefits;
    jobType?: JobType;
    location?: string;
    isActive?: boolean;
}

export interface JobBenefits {
    healthWellness: string[];
    workLifeBalance: string[];
    professionalGrowth: string[];
    financial: string[];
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

export interface ForgotPasswordRequest {
    email: string;
}

export interface ForgotPasswordConfirmationRequest {
    email: string;
    token: string;
    password: string;
}

export interface ForgotPasswordCommandResult extends BaseCommandResult {
    token?: string; // For development/testing if needed
}

export type ForgotPasswordConfirmationCommandResult = BaseCommandResult;

export interface GetDashboardQueryResult extends BaseCommandResult {
    dashboard: GetDashboardVM;
}

export interface GetDashboardVM {
    totals: TotalChartVM[];
    topCandidates: BasePaginatedList<TopCandidatesVM>;
    jobTitles: JobTitleChartVM[];
    vacancies: VacancyStatsVM;
    cvs: CvStatsVM;
    pendingActions: PendingActionVM[];
}

export interface TotalChartVM {
    verGood: number;
    good: number;
    medium: number;
    low: number;
}

export interface TopCandidatesVM {
    id: string;
    name: string;
    jobTitle: string;
    score: string;
    status: string;
}

export interface JobTitleChartVM {
    jobTitle: string;
    percentage: number;
    count: number;
}

export interface VacancyStatsVM {
    total: number;
    active: number;
    pending: number;
}

export interface CvStatsVM {
    newToday: number;
    monitoring: boolean;
}

export interface PendingActionVM {
    type: string;
    count: number;
    label: string;
}

export interface UserInfo {
    id: string;
    sub: string; // username
    jti: string; // user id
    email: string;
    name: string;
    phoneNumber?: string;
    companyId?: string;
    companyName?: string;
    roles: string[];
    assessmentsNotificationsEnabled?: boolean;
    interviewsNotificationsEnabled?: boolean;
    jobSuggestionsNotificationsEnabled?: boolean;
    applicationUpdatesNotificationsEnabled?: boolean;
    emailNotificationsEnabled?: boolean;
    smsNotificationsEnabled?: boolean;
    inAppNotificationsEnabled?: boolean;
    profileVisible?: boolean;
    shareWithThirdParty?: boolean;
    allowRecruiterContact?: boolean;
    language?: string;
    timezone?: string;
    preferredJobTypes?: string;
    preferredDepartments?: string;
    minSalary?: number;
    maxSalary?: number;
    exp: number;
    iss: string;
    aud: string;
}

export interface GetUserInfoQueryResult extends BaseCommandResult {
    userInfo: UserInfo;
}

export interface UpdateUserRequest {
    id: string;
    name: string;
    email?: string;
    phoneNumber?: string;
    roles?: string[];
    assessmentsNotificationsEnabled?: boolean;
    interviewsNotificationsEnabled?: boolean;
    jobSuggestionsNotificationsEnabled?: boolean;
    applicationUpdatesNotificationsEnabled?: boolean;
    emailNotificationsEnabled?: boolean;
    smsNotificationsEnabled?: boolean;
    inAppNotificationsEnabled?: boolean;
    profileVisible?: boolean;
    shareWithThirdParty?: boolean;
    allowRecruiterContact?: boolean;
    language?: string;
    timezone?: string;
    preferredJobTypes?: string;
    preferredDepartments?: string;
    minSalary?: number;
    maxSalary?: number;
}

export interface SystemSetting {
    id?: string;
    primaryColor: string;
    secondaryColor: string;
    logoUrl: string;
    companyName: string;
    emailNotificationsEnabled: boolean;
    smsNotificationsEnabled: boolean;
    inAppNotificationsEnabled: boolean;
    weeklyReportsEnabled: boolean;
    applicationAlertsEnabled: boolean;
    systemUpdatesEnabled: boolean;
    autoPublishVacancies: boolean;
    defaultVacancyDuration: number;
    maxApplicationsPerJob: number;
    requireAssessment: boolean;
    allowRemoteWork: boolean;
    autoArchiveExpired: boolean;
    dataRetentionPeriod: number;
    anonymizeData: boolean;
    shareAnalytics: boolean;
    allowDataExport: boolean;
    gdprCompliance: boolean;
    auditLogging: boolean;
}

export interface GetSystemSettingsResult extends BaseCommandResult {
    data?: SystemSetting;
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

export type UnassignCandidateCommandResult = BaseCommandResult;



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

export type DeleteQuestionCommandResult = BaseCommandResult;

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
    job?: JobSummaryDto;
    experience: CandidateExperienceDto[];
    education: CandidateEducationDto[];
}

export interface JobSummaryDto {
    id: string;
    title: string;
    department: string;
}

export interface InterviewSummaryDto {
    id: string;
    title: string;
    scheduledDate: string;
    status: string;
    type: string;
}

export interface CandidateCvDetailDto {
    fileName: string;
    jobTitle: string;
    strengths: string[];
    weaknesses: string[];
    response: string;
    parsedAnalysis?: Record<string, unknown>; // Replaced any with Record<string, unknown>
}

export interface CandidateDetailDto {
    id: string;
    name: string;
    email?: string;
    rating: number;
    match: string;
    cvStatus: string;
    appliedDate: string;
    isTopThree: boolean;
    cv: CandidateCvDetailDto;
    interviews: InterviewSummaryDto[];
    job: JobSummaryDto;
}


export interface GetCandidatesRequest extends BasePaginatedQuery {
    id?: string;
    jobId?: string;
    // pageNumber/pageSize/searchTerm inherited from BasePaginatedQuery
    minRating?: number;
    maxRating?: number;
}

// Candidate Analysis Types

export interface MyCandidateAnalysisDto {
    id: string;
    jobTitle: string;
    jobId: string;
    jobEmailSubject: string;
    companyName?: string;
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

// Applications Types
export interface MyApplicationVM {
    id: string;
    jobId: string;
    jobTitle: string;
    companyName: string;
    appliedDate: string;
    status: string;
    nextStep?: string;
    location: string;
    type: string;
    salary: string;
    progress?: number; // UI only property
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

// Notification Types
export enum NotificationType {
    AssessmentAssigned = 'AssessmentAssigned',
    InterviewScheduled = 'InterviewScheduled',
    ApplicationReceived = 'ApplicationReceived',
    StatusUpdate = 'StatusUpdate',
    General = 'General'
}

export enum NotificationPriority {
    Low = 'Low',
    Medium = 'Medium',
    High = 'High'
}

export interface NotificationDto {
    id: string;
    type: NotificationType;
    title: string;
    message: string;
    timestamp: string;
    isRead: boolean;
    priority: NotificationPriority;
    actionUrl?: string;
}

// Candidate Profile Types based on usage in Profile.tsx

export interface CandidateExperienceDto {
    id?: string;
    company: string;
    position: string;
    startDate: string;
    endDate: string;
    location?: string;
    description?: string;
    skills?: string[];
}

export interface CandidateEducationDto {
    id?: string;
    institution: string;
    degree: string;
    startDate: string;
    endDate: string;
    location?: string;
    gpa?: string;
}

export interface CandidateSkillDto {
    id?: string;
    name: string;
    level: number;
    category: string;
}

export interface CandidateCertificateDto {
    id?: string;
    name: string;
    issuer: string;
    date: string;
    credentialId?: string;
    url?: string;
}

export interface CandidateProfileDto {
    id?: string;
    name: string;
    email: string;
    phone: string;
    location: string;
    title: string;
    summary: string;
    imageUrl?: string;
    experience: CandidateExperienceDto[];
    education: CandidateEducationDto[];
    skills: CandidateSkillDto[];
    certificates: CandidateCertificateDto[];
    hasCv: boolean;
    applicationCount: number;
}
