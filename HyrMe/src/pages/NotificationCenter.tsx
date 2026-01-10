import React, { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Bell, TestTube, Video, FileText, Settings, Clock, CheckCircle, ChevronLeft, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useNotifications } from '@/hooks/useNotifications';
import { NotificationType, NotificationPriority, NotificationDto } from '@/services/api/types';
import { formatDistanceToNow, parseISO } from 'date-fns';

const NotificationCenter: React.FC = () => {
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const { notifications, unreadCount, loading, markAsRead, markAllAsRead } = useNotifications();

  const getNotificationIcon = (type: NotificationType) => {
    switch (type) {
      case NotificationType.AssessmentAssigned:
        return <TestTube className="w-5 h-5" />;
      case NotificationType.InterviewScheduled:
        return <Video className="w-5 h-5" />;
      case NotificationType.ApplicationReceived:
      case NotificationType.StatusUpdate:
        return <FileText className="w-5 h-5" />;
      default:
        return <Bell className="w-5 h-5" />;
    }
  };

  const getNotificationColor = (type: NotificationType) => {
    switch (type) {
      case NotificationType.AssessmentAssigned:
        return 'text-primary bg-primary/20';
      case NotificationType.InterviewScheduled:
        return 'text-secondary bg-secondary/20';
      case NotificationType.ApplicationReceived:
      case NotificationType.StatusUpdate:
        return 'text-accent bg-accent/20';
      default:
        return 'text-muted-foreground bg-muted/50';
    }
  };

  const getPriorityColor = (priority: NotificationPriority) => {
    switch (priority) {
      case NotificationPriority.High:
        return 'destructive';
      case NotificationPriority.Medium:
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const filteredNotifications = useMemo(() => {
    const categories: Record<string, NotificationDto[]> = {
      all: notifications,
      assessment: notifications.filter(n => n.type === NotificationType.AssessmentAssigned),
      interview: notifications.filter(n => n.type === NotificationType.InterviewScheduled),
      application: notifications.filter(n => n.type === NotificationType.ApplicationReceived || n.type === NotificationType.StatusUpdate),
      general: notifications.filter(n => n.type === NotificationType.General),
    };
    return categories;
  }, [notifications]);

  const handleNotificationClick = (notification: NotificationDto) => {
    if (!notification.isRead) {
      markAsRead(notification.id);
    }
    if (notification.actionUrl) {
      navigate(notification.actionUrl);
    }
  };

  const formatTimestamp = (timestamp: string) => {
    try {
      return formatDistanceToNow(parseISO(timestamp), { addSuffix: true });
    } catch (e) {
      return timestamp;
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <title>Notification Center | Stay Updated on Your Applications</title>
      <meta
        name="description"
        content="Keep track of your job applications, interview invitations, and assessment notifications in one place."
      />

      {/* Header */}
      <header className="bg-gradient-hero border-b border-border/50">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="flex flex-col gap-6">
            <Button
              variant="ghost"
              className="w-fit text-white hover:bg-white/10 h-10 px-4 -ml-4 font-medium transition-all"
              onClick={() => {
                if (window.history.length > 1) {
                  navigate(-1);
                } else {
                  navigate(hasRole('Admin') || hasRole('HR') ? '/admin' : '/dashboard');
                }
              }}
            >
              <ChevronLeft className="w-5 h-5 mr-2" />
              Back to Dashboard
            </Button>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-primary-foreground/20 flex items-center justify-center">
                  <Bell className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-primary-foreground">Notifications</h1>
                  <p className="text-lg text-primary-foreground/80">Stay updated with your application journey</p>
                </div>
              </div>

              {unreadCount > 0 && (
                <Badge variant="destructive" className="text-sm">
                  {unreadCount} unread
                </Badge>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Notification Content */}
      <section className="max-w-7xl mx-auto px-6 py-8">
        <Tabs defaultValue="all" className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <TabsList className="grid w-full sm:w-auto grid-cols-5">
              <TabsTrigger value="all">All</TabsTrigger>
              <TabsTrigger value="assessment">Assessments</TabsTrigger>
              <TabsTrigger value="interview">Interviews</TabsTrigger>
              <TabsTrigger value="application">Applications</TabsTrigger>
              <TabsTrigger value="general">General</TabsTrigger>
            </TabsList>

            <Button variant="outline" size="sm" onClick={() => navigate('/settings')}>
              <Settings className="w-4 h-4 mr-2" />
              Notification Settings
            </Button>
          </div>

          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="w-8 h-8 animate-spin text-primary" />
              <p className="text-muted-foreground">Loading notifications...</p>
            </div>
          ) : (
            Object.entries(filteredNotifications).map(([category, items]) => (
              <TabsContent key={category} value={category} className="space-y-4">
                {items.length === 0 ? (
                  <Card className="text-center py-12">
                    <CardContent className="pt-6">
                      <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
                        <Bell className="w-8 h-8 text-muted-foreground" />
                      </div>
                      <h3 className="text-lg font-semibold text-foreground mb-2">
                        {category === 'all' ? 'No notifications yet' : `No ${category} notifications`}
                      </h3>
                      <p className="text-muted-foreground">
                        {category === 'all'
                          ? "We'll keep you posted on your applications and opportunities!"
                          : `You'll see ${category}-related updates here when they arrive.`}
                      </p>
                    </CardContent>
                  </Card>
                ) : (
                  items.map((notification) => (
                    <Card
                      key={notification.id}
                      className={`cursor-pointer transition-all hover:shadow-md ${!notification.isRead ? 'border-l-4 border-l-primary bg-primary/5' : ''
                        }`}
                      onClick={() => handleNotificationClick(notification)}
                    >
                      <CardContent className="p-6">
                        <div className="flex items-start gap-4">
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0 ${getNotificationColor(notification.type)}`}>
                            {getNotificationIcon(notification.type)}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-4 mb-2">
                              <h3 className={`font-semibold ${!notification.isRead ? 'text-foreground' : 'text-muted-foreground'}`}>
                                {notification.title}
                              </h3>
                              <div className="flex items-center gap-2 flex-shrink-0">
                                <Badge variant={getPriorityColor(notification.priority) as any} className="text-xs">
                                  {notification.priority}
                                </Badge>
                                {!notification.isRead && (
                                  <div className="w-2 h-2 rounded-full bg-primary" />
                                )}
                              </div>
                            </div>

                            <p className="text-muted-foreground mb-3 line-clamp-2">
                              {notification.message}
                            </p>

                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                <Clock className="w-4 h-4" />
                                <span>{formatTimestamp(notification.timestamp)}</span>
                              </div>

                              {notification.actionUrl && (
                                <Button size="sm" variant="outline">
                                  View Details
                                </Button>
                              )}
                            </div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))
                )}
              </TabsContent>
            ))
          )}
        </Tabs>

        {/* Mark All as Read */}
        {!loading && unreadCount > 0 && (
          <div className="mt-8 text-center">
            <Button variant="outline" onClick={markAllAsRead}>
              <CheckCircle className="w-4 h-4 mr-2" />
              Mark All as Read
            </Button>
          </div>
        )}
      </section>
    </div>
  );
};

export default NotificationCenter;