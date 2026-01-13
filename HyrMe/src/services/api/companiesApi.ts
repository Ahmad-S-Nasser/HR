
import { apiClient } from './apiClient';
import { BaseCommandResult, BaseQueryResult, CompanyDto, BasePaginatedList } from './types';

export interface CreateCompanyRequest {
    // Company Information
    name: string;
    domain: string;
    logoFile?: File;
    industry: string;
    size: string;
    address: string;
    website: string;
    description: string;
    // User Information
    userName: string;
    userEmail: string;
    userPassword: string;
    userPhoneNumber: string;
}

export interface UpdateCompanyRequest {
    id?: string;
    name: string;
    domain: string;
    logoFile?: File;
    industry: string;
    size: string;
    address: string;
    website: string;
    description: string;
}

export interface CreateCompanyCommandResult extends BaseCommandResult {
    id?: string;
    userId?: string;
}

export const companiesApi = {
    createCompany: async (data: CreateCompanyRequest): Promise<CreateCompanyCommandResult> => {
        const formData = new FormData();
        formData.append('name', data.name || '');
        formData.append('domain', data.domain || '');
        formData.append('industry', data.industry || '');
        formData.append('size', data.size || '');
        formData.append('address', data.address || '');
        formData.append('website', data.website || '');
        formData.append('description', data.description || '');
        formData.append('userName', data.userName || '');
        formData.append('userEmail', data.userEmail);
        formData.append('userPassword', data.userPassword);
        formData.append('userPhoneNumber', data.userPhoneNumber || '');
        if (data.logoFile) {
            formData.append('logoFile', data.logoFile);
        }

        const response = await apiClient.post<CreateCompanyCommandResult>('api/Companies/CreateCompany', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },

    getCompanyUsers: async (role?: string): Promise<BaseQueryResult<any>> => {
        const url = role ? `api/Companies/users?role=${role}` : 'api/Companies/users';
        const response = await apiClient.get<BaseQueryResult<any>>(url);
        return response.data;
    },

    inviteUser: async (data: { email: string, name: string, role: string }): Promise<any> => {
        const response = await apiClient.post('api/Companies/users/invite', data);
        return response.data;
    },

    getCompany: async (id?: string): Promise<BaseQueryResult<CompanyDto>> => {
        const url = id ? `api/Companies/GetCompany?id=${id}` : 'api/Companies/GetCompany';
        const response = await apiClient.get<BaseQueryResult<CompanyDto>>(url);
        return response.data;
    },

    // Public API for Landing Page
    getPublicCompany: async (id: string): Promise<BaseQueryResult<CompanyDto>> => {
        const response = await apiClient.get<BaseQueryResult<CompanyDto>>(`api/Companies/${id}`);
        return response.data;
    },

    updateCompany: async (data: UpdateCompanyRequest): Promise<BaseCommandResult> => {
        const formData = new FormData();
        if (data.id) formData.append('id', data.id);
        formData.append('name', data.name || '');
        formData.append('domain', data.domain || '');
        formData.append('industry', data.industry || '');
        formData.append('size', data.size || '');
        formData.append('address', data.address || '');
        formData.append('website', data.website || '');
        formData.append('description', data.description || '');
        if (data.logoFile) {
            formData.append('logoFile', data.logoFile);
        }

        const response = await apiClient.put<BaseCommandResult>('api/Companies/UpdateCompany', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
        return response.data;
    },

    // Admin List
    getCompanies: async (pageNumber: number, pageSize: number): Promise<any> => {
        const response = await apiClient.get(`api/Companies/GetAll?PageNumber=${pageNumber}&PageSize=${pageSize}`);
        return response.data;
    },

    // Public List for Landing Page
    getPublicCompanies: async (pageNumber: number, pageSize: number): Promise<BaseQueryResult<BasePaginatedList<CompanyDto>>> => {
        const response = await apiClient.get<BaseQueryResult<BasePaginatedList<CompanyDto>>>(`api/Companies?PageNumber=${pageNumber}&PageSize=${pageSize}`);
        return response.data;
    },

    deleteCompany: async (id: string): Promise<any> => {
        const response = await apiClient.delete(`api/Companies/${id}`);
        return response.data;
    }
};

export default companiesApi;
