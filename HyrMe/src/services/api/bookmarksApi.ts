import { apiClient } from './apiClient';
import { BaseCommandResult, BasePaginatedList, BaseQueryResult, JobVM } from './types';

export interface BookmarkedJobVM extends JobVM {
    bookmarkedDate: string;
    companyName?: string;
    companyLogoUrl?: string;
}

export const bookmarksApi = {
    createBookmark: async (jobId: string): Promise<BaseCommandResult> => {
        const response = await apiClient.post<BaseCommandResult>(`api/Bookmarks/${jobId}`);
        return response.data;
    },

    deleteBookmark: async (jobId: string): Promise<BaseCommandResult> => {
        const response = await apiClient.delete<BaseCommandResult>(`api/Bookmarks/${jobId}`);
        return response.data;
    },

    getBookmarks: async (pageNumber: number, pageSize: number): Promise<BaseQueryResult<BasePaginatedList<BookmarkedJobVM>>> => {
        const response = await apiClient.get<BaseQueryResult<BasePaginatedList<BookmarkedJobVM>>>(
            `api/Bookmarks?PageNumber=${pageNumber}&PageSize=${pageSize}`
        );
        return response.data;
    }
};
