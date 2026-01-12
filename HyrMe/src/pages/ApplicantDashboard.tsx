import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  User,
  Briefcase,
  FileText,
  Clock,
  CheckCircle,
  AlertCircle,
  TrendingUp,
  Eye,
  Calendar,
  Star,
  Target
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import { candidatesApi, interviewsApi, jobsApi, applicationsApi, aiApi } from '@/services/api';
import { useAuth } from '@/context/AuthContext';

const ApplicantDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [isLoading, setIsLoading] = React.useState(true);
  const [dashboardData, setDashboardData] = React.useState<any>(null);
  const [recommendations, setRecommendations] = React.useState<any[]>([]);
  const [recentApplications, setRecentApplications] = React.useState<any[]>([]);

  // Fetch real recommendations and applications
  React.useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);

        // Fetch Real Dashboard Data (Stats & Completeness)
        const dashboardResult = await aiApi.getApplicantDashboard();
        if (dashboardResult.isSuccess && dashboardResult.dashboard) {
          setDashboardData(dashboardResult.dashboard);
          // Set recent applications from dashboard if available
          if (dashboardResult.dashboard.recentApplications?.length > 0) {
            setRecentApplications(dashboardResult.dashboard.recentApplications);
          }
        }

        // Fetch Recommendations (Analysis > 50%)
        const analysisResult = await candidatesApi.getMyAnalysis({
          pageSize: 10,
          excludeApplied: true
        });
        if (analysisResult.isSuccess && analysisResult.data) {
          const highMatchJobs = analysisResult.data.items
            .filter(item => item.rating > 50)
            .map(item => ({
              id: `analysis-${item.id}`,
              title: item.jobTitle,
              company: 'Hyrme Company',
              match: item.rating,
              salary: 'Compatible',
              location: 'Remote',
              jobId: item.jobId
            }));
          setRecommendations(highMatchJobs);
        }

        // If dashboard didn't have applications, try falling back to specific calls
        if (!dashboardResult.dashboard?.recentApplications?.length) {
          const applicationsResult = await applicationsApi.getMyApplications({ pageSize: 5 });
          if (applicationsResult.isSuccess && applicationsResult.data) {
            const apps = applicationsResult.data.items.map(app => ({
              id: `app-${app.id}`,
              jobId: app.jobId,
              jobTitle: app.jobTitle,
              company: app.companyName,
              status: app.status,
              appliedDate: app.appliedDate,
              nextStep: app.nextStep || 'Awaiting Update'
            }));
            setRecentApplications(apps);
          }
        }

      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Interview Scheduled': return 'bg-primary text-primary-foreground';
      case 'Assessment Pending':
      case 'Pending': return 'bg-warning text-warning-foreground';
      case 'Under Review':
      case 'In Review': return 'bg-secondary text-secondary-foreground';
      case 'Applied': return 'bg-blue-500 text-white';
      case 'Rejected': return 'bg-destructive text-destructive-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getMatchColor = (match: number) => {
    if (match >= 90) return 'text-success';
    if (match >= 75) return 'text-primary';
    if (match >= 60) return 'text-warning';
    return 'text-muted-foreground';
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <title>Dashboard | Hyrme Job Portal</title>
      <meta name="description" content="Track your job applications, view recommendations, and manage your career journey." />

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <header className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Welcome back, {user?.name || 'Applicant'}!</h1>
              <p className="text-muted-foreground mt-2">Here's an overview of your job search progress</p>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={() => navigate('/cv-analysis')}
                variant="outline"
                className="border-primary text-primary hover:bg-primary/10"
              >
                <Target className="h-4 w-4 mr-2" />
                View CV Analysis
              </Button>
              <Button
                onClick={() => navigate('/jobs')}
                className="bg-gradient-primary"
              >
                <Briefcase className="h-4 w-4 mr-2" />
                Find New Jobs
              </Button>
            </div>
          </div>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">

            {/* Application Status Overview */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Briefcase className="h-5 w-5" />
                  Application Overview
                </CardTitle>
                <CardDescription>Track the status of your job applications</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-primary">{dashboardData?.applications?.total || 0}</div>
                    <div className="text-sm text-muted-foreground">Total Applications</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-warning">{dashboardData?.applications?.pending || 0}</div>
                    <div className="text-sm text-muted-foreground">Pending</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-secondary">{dashboardData?.applications?.inReview || 0}</div>
                    <div className="text-sm text-muted-foreground">In Review</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-success">{dashboardData?.applications?.interviews || 0}</div>
                    <div className="text-sm text-muted-foreground">Interviews</div>
                  </div>
                </div>

                <Button
                  variant="outline"
                  className="w-full"
                  onClick={() => navigate('/applications')}
                >
                  View All Applications
                </Button>
              </CardContent>
            </Card>

            {/* Recent Applications */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Applications</CardTitle>
                <CardDescription>Latest updates on your job applications</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">

                  {recentApplications.map((app) => (
                    <div key={app.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                      <div className="flex-1">
                        <h4 className="font-semibold text-foreground">{app.jobTitle}</h4>
                        <p className="text-sm text-muted-foreground">{app.company}</p>
                        <p className="text-xs text-muted-foreground mt-1">Activity: {new Date(app.appliedDate).toLocaleDateString()}</p>
                        <p className="text-sm text-primary mt-1">{app.nextStep}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <Badge className={getStatusColor(app.status)}>
                          {app.status}
                        </Badge>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            if (app.type === 'interview') {
                              navigate(`/interview/${app.originalId}`);
                            } else if (app.jobId) {
                              navigate(`/job/${app.jobId}`);
                            }
                          }}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          View
                        </Button>
                      </div>
                    </div>
                  ))}

                </div>
              </CardContent>
            </Card>

            {/* Job Recommendations */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Target className="h-5 w-5" />
                  Recommended for You
                </CardTitle>
                <CardDescription>Jobs that match your profile and preferences</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recommendations.length > 0 ? (
                    recommendations.map((job) => (
                      <div key={job.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold text-foreground">{job.title}</h4>
                            <div className="flex items-center gap-1">
                              <Star className={`h-4 w-4 ${getMatchColor(job.match)}`} />
                              <span className={`text-sm font-medium ${getMatchColor(job.match)}`}>
                                {job.match}% match
                              </span>
                            </div>
                          </div>
                          <p className="text-sm text-muted-foreground">{job.company}</p>
                          <p className="text-sm text-primary">{job.salary}</p>
                          <p className="text-xs text-muted-foreground">{job.location}</p>
                        </div>
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate(`/job/${job.jobId}`)}
                          >
                            <Eye className="h-4 w-4 mr-1" />
                            View
                          </Button>
                          <Button
                            size="sm"
                            className="bg-gradient-primary"
                            onClick={() => navigate(`/job/${job.jobId}`)}
                          >
                            Apply
                          </Button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-6 text-muted-foreground">
                      No high-match jobs found (&gt;50%).
                    </div>
                  )}
                </div>
                <Button
                  variant="outline"
                  className="w-full mt-4"
                  onClick={() => navigate('/jobs')}
                >
                  View More Recommendations
                </Button>
              </CardContent>
            </Card>

          </div>

          {/* Right Column */}
          <div className="space-y-6">

            {/* Profile Completion */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Profile Completion
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-2">
                      <span className="text-sm text-muted-foreground">Profile Strength</span>
                      <span className="text-sm font-semibold">{dashboardData?.profile?.completeness || 0}%</span>
                    </div>
                    <Progress value={dashboardData?.profile?.completeness || 0} className="h-2" />
                  </div>

                  <div className="text-sm text-muted-foreground">
                    <p className="mb-2">Complete your profile to get better job matches:</p>
                    <ul className="space-y-1">
                      {dashboardData?.profile?.checklist?.map((item: any, index: number) => (
                        <li key={index} className="flex items-center gap-2">
                          {item.isCompleted ? (
                            <CheckCircle className="h-3 w-3 text-success" />
                          ) : (
                            <AlertCircle className={`h-3 w-3 text-${item.severity || 'warning'}`} />
                          )}
                          <span>{item.label} {item.isCompleted ? '✓' : ''}</span>
                        </li>
                      )) || (
                          <p>Loading checklist...</p>
                        )}
                    </ul>
                  </div>

                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => navigate('/profile')}
                  >
                    Complete Profile
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* Upcoming Events */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Calendar className="h-5 w-5" />
                  Upcoming Events
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="text-center py-4">
                    <p className="text-sm text-muted-foreground">Feature coming soon: Sync with your calendar</p>
                  </div>
                </div>

                <Button
                  variant="outline"
                  className="w-full mt-4"
                  onClick={() => navigate('/notifications')}
                >
                  View All Notifications
                </Button>
              </CardContent>
            </Card>

            {/* Performance Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5" />
                  Your Stats
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Profile Views</span>
                    <span className="font-semibold text-primary">0</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Application Rate</span>
                    <span className="font-semibold">0%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Response Rate</span>
                    <span className="font-semibold">0%</span>
                  </div>
                </div>

                <Button
                  variant="outline"
                  className="w-full mt-4"
                  onClick={() => navigate('/analytics')}
                >
                  View Detailed Analytics
                </Button>
              </CardContent>
            </Card>

          </div>
        </div>
      </main>
    </div>
  );
};

export default ApplicantDashboard;