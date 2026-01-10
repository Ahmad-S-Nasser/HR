using Application.Common.Interfaces;
using Application.Notifications;
using Application.Services.SignalR;
using Domain.Common;
using Domain.Identity;
using Infrastructure;
using Microsoft.EntityFrameworkCore;
using System;
using System.Linq;
using System.Threading.Tasks;

namespace Application.Services.Notification;

public class NotificationService : INotificationService
{
    private readonly ApplicationDbContext _context;
    private readonly ISignalRBroadcastService _signalRService;

    public NotificationService(ApplicationDbContext context, ISignalRBroadcastService signalRService)
    {
        _context = context;
        _signalRService = signalRService;
    }

    public async Task SendNotificationAsync(string userId, NotificationDto notificationDto)
    {
        var user = await _context.Users.FindAsync(userId);
        if (user == null) return;

        // Check if the specific notification type is enabled for this user
        bool isEnabled = notificationDto.Type switch
        {
            NotificationType.AssessmentAssigned => user.AssessmentsNotificationsEnabled,
            NotificationType.InterviewScheduled => user.InterviewsNotificationsEnabled,
            NotificationType.ApplicationReceived => user.ApplicationUpdatesNotificationsEnabled,
            NotificationType.StatusUpdate => user.ApplicationUpdatesNotificationsEnabled,
            NotificationType.General => true,
            _ => true
        };

        if (!isEnabled) return;

        var notification = new Domain.Models.Notification
        {
            Id = Guid.NewGuid(),
            UserId = userId,
            Type = notificationDto.Type,
            Title = notificationDto.Title,
            Message = notificationDto.Message,
            Timestamp = DateTime.UtcNow,
            IsRead = false,
            Priority = notificationDto.Priority,
            ActionUrl = notificationDto.ActionUrl
        };

        _context.Notifications.Add(notification);
        await _context.SaveChangesAsync();

        // Only broadcast via SignalR if In-App notifications are enabled
        if (user.InAppNotificationsEnabled)
        {
            notificationDto.Id = notification.Id;
            notificationDto.Timestamp = notification.Timestamp;

            await _signalRService.BroadcastToUserAsync("NotificationHub", userId, "ReceiveNotification", notificationDto);
        }
    }

    public async Task MarkAsReadAsync(Guid notificationId)
    {
        var notification = await _context.Notifications.FindAsync(notificationId);
        if (notification != null)
        {
            notification.IsRead = true;
            await _context.SaveChangesAsync();
        }
    }

    public async Task MarkAllAsReadAsync(string userId)
    {
        var notifications = await _context.Notifications
            .Where(n => n.UserId == userId && !n.IsRead)
            .ToListAsync();

        foreach (var notification in notifications)
        {
            notification.IsRead = true;
        }

        await _context.SaveChangesAsync();
    }

    public async Task<int> GetUnreadCountAsync(string userId)
    {
        return await _context.Notifications.CountAsync(n => n.UserId == userId && !n.IsRead);
    }
}
