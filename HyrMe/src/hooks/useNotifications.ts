import { useState, useEffect, useCallback } from 'react';
import * as signalR from '@microsoft/signalr';
import { notificationsApi } from '../services/api/notificationsApi';
import { NotificationDto } from '../services/api/types';
import { useAuth } from '../context/AuthContext';

export const useNotifications = () => {
    const { user } = useAuth();
    const [notifications, setNotifications] = useState<NotificationDto[]>([]);
    const [unreadCount, setUnreadCount] = useState<number>(0);
    const [loading, setLoading] = useState<boolean>(true);
    const [connection, setConnection] = useState<signalR.HubConnection | null>(null);

    const fetchNotifications = useCallback(async () => {
        try {
            setLoading(true);
            const [notifsResponse, countResponse] = await Promise.all([
                notificationsApi.getNotifications(50),
                notificationsApi.getUnreadCount()
            ]);

            if (notifsResponse.data.isSuccess && notifsResponse.data.data) {
                setNotifications(notifsResponse.data.data);
            }
            if (countResponse.data.isSuccess && countResponse.data.data !== undefined) {
                setUnreadCount(countResponse.data.data);
            }
        } catch (error) {
            console.error('Failed to fetch notifications:', error);
        } finally {
            setLoading(false);
        }
    }, []);

    const markAsRead = async (id: string) => {
        try {
            const response = await notificationsApi.markAsRead(id);
            if (response.data.isSuccess) {
                setNotifications(prev =>
                    prev.map(n => n.id === id ? { ...n, isRead: true } : n)
                );
                setUnreadCount(prev => Math.max(0, prev - 1));
            }
            return response.data;
        } catch (error) {
            console.error('Failed to mark notification as read:', error);
            return { isSuccess: false };
        }
    };

    const markAllAsRead = async () => {
        try {
            const response = await notificationsApi.markAllAsRead();
            if (response.data.isSuccess) {
                setNotifications(prev => prev.map(n => ({ ...n, isRead: true })));
                setUnreadCount(0);
            }
            return response.data;
        } catch (error) {
            console.error('Failed to mark all notifications as read:', error);
            return { isSuccess: false };
        }
    };

    useEffect(() => {
        if (!user) {
            setNotifications([]);
            setUnreadCount(0);
            return;
        }

        fetchNotifications();

        const token = localStorage.getItem('authToken');
        const apiUrl = import.meta.env.VITE_API_URL || 'https://localhost:7022';

        const newConnection = new signalR.HubConnectionBuilder()
            .withUrl(`${apiUrl}/notificationHub`, {
                accessTokenFactory: () => token || '',
            })
            .withAutomaticReconnect()
            .configureLogging(signalR.LogLevel.Information)
            .build();

        setConnection(newConnection);

        newConnection.on('ReceiveNotification', (notification: NotificationDto) => {
            setNotifications(prev => [notification, ...prev]);
            setUnreadCount(prev => prev + 1);
        });

        const startConnection = async () => {
            try {
                await newConnection.start();
                console.log('Connected to NotificationHub');
            } catch (err) {
                console.error('NotificationHub connection failed: ', err);
            }
        };

        startConnection();

        return () => {
            if (newConnection) {
                newConnection.stop();
            }
        };
    }, [user, fetchNotifications]);

    return {
        notifications,
        unreadCount,
        loading,
        markAsRead,
        markAllAsRead,
        refresh: fetchNotifications,
        isConnected: connection?.state === signalR.HubConnectionState.Connected
    };
};
