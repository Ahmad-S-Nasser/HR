import { apiClient } from './apiClient';

export interface DashboardInsights {
    totalVacancies: number;
    activeVacancies: number;
    closedVacancies: number;
    totalApplications: number;
    totalInterviews: number;
    totalHires: number;
    fillRate: number;
    monthlyTrends: MonthlyTrend[];
    vacancyStatusDistribution: VacancyStatusDistribution[];
    departmentPerformance: DepartmentPerformance[];
}

export interface MonthlyTrend {
    month: string;
    published: number;
    applications: number;
    hires: number;
}

export interface VacancyStatusDistribution {
    status: string;
    count: number;
}

export interface DepartmentPerformance {
    department: string;
    vacancies: number;
    hires: number;
    avgDaysToHire: number;
}

export interface DashboardInsightsParams {
    startDate?: string;
    endDate?: string;
}

export interface BaseQueryResult<T> {
    isSuccess: boolean;
    data: T;
    errors?: string[];
    errorCode?: string;
}

export const insightsApi = {
    getInsights: async (params?: DashboardInsightsParams) => {
        const response = await apiClient.get<BaseQueryResult<DashboardInsights>>('/api/Insights', { params });
        return response.data;
    }
};
