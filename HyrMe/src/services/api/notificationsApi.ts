import { apiClient } from './apiClient';
import { BaseQueryResult, BaseCommandResult, NotificationDto } from './types';

export const notificationsApi = {
    getNotifications: (count: number = 20) =>
        apiClient.get<BaseQueryResult<NotificationDto[]>>(`api/Notifications?count=${count}`),

    getUnreadCount: () =>
        apiClient.get<BaseQueryResult<number>>('api/Notifications/unread-count'),

    markAsRead: (id: string) =>
        apiClient.put<BaseCommandResult>(`api/Notifications/${id}/read`),

    markAllAsRead: () =>
        apiClient.put<BaseCommandResult>('api/Notifications/read-all'),
};

export default notificationsApi;
