import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Bell, TestTube, Video, FileText, Settings, Clock, CheckCircle, AlertCircle, ChevronLeft } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

interface Notification {
  id: string;
  type: 'assessment' | 'interview' | 'application' | 'general';
  title: string;
  description: string;
  timestamp: string;
  isRead: boolean;
  priority: 'high' | 'medium' | 'low';
  actionUrl?: string;
}

const NotificationCenter: React.FC = () => {
  const navigate = useNavigate();
  const { hasRole } = useAuth();
  const [notifications] = useState<Notification[]>([
    {
      id: '1',
      type: 'assessment',
      title: 'Assessment Invitation - Frontend Developer',
      description: 'Complete the technical assessment before March 15, 2024',
      timestamp: '2 hours ago',
      isRead: false,
      priority: 'high',
      actionUrl: '/assessment/tech-001'
    },
    {
      id: '2',
      type: 'interview',
      title: 'Interview Scheduled - TechCorp Solutions',
      description: 'Your interview is confirmed for tomorrow at 2:00 PM',
      timestamp: '4 hours ago',
      isRead: false,
      priority: 'high',
      actionUrl: '/interview/int-456'
    },
    {
      id: '3',
      type: 'application',
      title: 'Application Status Update',
      description: 'Your application for Senior Developer role has been reviewed',
      timestamp: '1 day ago',
      isRead: true,
      priority: 'medium',
      actionUrl: '/jobs/job-789'
    },
    {
      id: '4',
      type: 'general',
      title: 'Profile Completion Reminder',
      description: 'Complete your profile to get better job recommendations',
      timestamp: '2 days ago',
      isRead: true,
      priority: 'low',
      actionUrl: '/profile'
    }
  ]);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case 'assessment':
        return <TestTube className="w-5 h-5" />;
      case 'interview':
        return <Video className="w-5 h-5" />;
      case 'application':
        return <FileText className="w-5 h-5" />;
      default:
        return <Bell className="w-5 h-5" />;
    }
  };

  const getNotificationColor = (type: string) => {
    switch (type) {
      case 'assessment':
        return 'text-primary bg-primary/20';
      case 'interview':
        return 'text-secondary bg-secondary/20';
      case 'application':
        return 'text-accent bg-accent/20';
      default:
        return 'text-muted-foreground bg-muted/50';
    }
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'high':
        return 'destructive';
      case 'medium':
        return 'secondary';
      default:
        return 'outline';
    }
  };

  const filterNotifications = (filter: string) => {
    if (filter === 'all') return notifications;
    return notifications.filter(notification => notification.type === filter);
  };

  const unreadCount = notifications.filter(n => !n.isRead).length;

  return (
    <div className="min-h-screen bg-background">
      {/* SEO Meta Tags */}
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
                  // Fallback to appropriate dashboard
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

            <Button variant="outline" size="sm">
              <Settings className="w-4 h-4 mr-2" />
              Notification Settings
            </Button>
          </div>

          <TabsContent value="all" className="space-y-4">
            {notifications.length === 0 ? (
              <Card className="text-center py-12">
                <CardContent>
                  <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
                    <Bell className="w-8 h-8 text-muted-foreground" />
                  </div>
                  <h3 className="text-lg font-semibold text-foreground mb-2">No notifications yet</h3>
                  <p className="text-muted-foreground">We'll keep you posted on your applications and opportunities!</p>
                </CardContent>
              </Card>
            ) : (
              filterNotifications('all').map((notification) => (
                <Card
                  key={notification.id}
                  className={`cursor-pointer transition-all hover:shadow-md ${!notification.isRead ? 'border-l-4 border-l-primary bg-primary/5' : ''
                    }`}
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
                          {notification.description}
                        </p>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2 text-sm text-muted-foreground">
                            <Clock className="w-4 h-4" />
                            <span>{notification.timestamp}</span>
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

          {/* Individual tab contents for filtered views */}
          {['assessment', 'interview', 'application', 'general'].map((type) => (
            <TabsContent key={type} value={type} className="space-y-4">
              {filterNotifications(type).length === 0 ? (
                <Card className="text-center py-12">
                  <CardContent>
                    <div className="w-16 h-16 rounded-2xl bg-muted/50 flex items-center justify-center mx-auto mb-4">
                      {getNotificationIcon(type)}
                    </div>
                    <h3 className="text-lg font-semibold text-foreground mb-2">
                      No {type} notifications
                    </h3>
                    <p className="text-muted-foreground">
                      You'll see {type}-related updates here when they arrive.
                    </p>
                  </CardContent>
                </Card>
              ) : (
                filterNotifications(type).map((notification) => (
                  <Card
                    key={notification.id}
                    className={`cursor-pointer transition-all hover:shadow-md ${!notification.isRead ? 'border-l-4 border-l-primary bg-primary/5' : ''
                      }`}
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
                            {notification.description}
                          </p>

                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2 text-sm text-muted-foreground">
                              <Clock className="w-4 h-4" />
                              <span>{notification.timestamp}</span>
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
          ))}
        </Tabs>

        {/* Mark All as Read */}
        {unreadCount > 0 && (
          <div className="mt-8 text-center">
            <Button variant="outline">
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