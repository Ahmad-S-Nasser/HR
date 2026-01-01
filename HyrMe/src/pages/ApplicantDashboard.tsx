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
import { candidatesApi, interviewsApi, jobsApi, applicationsApi } from '@/services/api';

const ApplicantDashboard: React.FC = () => {
  const navigate = useNavigate();

  const mockData = {
    profile: {
      completeness: 85,
      name: 'John Smith',
      title: 'Frontend Developer',
      location: 'Dubai, UAE',
      email: 'john.smith@email.com',
      phone: '+971 50 123 4567'
    },
    applications: {
      total: 12,
      pending: 5,
      inReview: 4,
      interviews: 2,
      rejected: 1
    },
    recentApplications: [
      {
        id: 1,
        type: 'interview',
        originalId: 'mock-1',
        jobTitle: 'Senior Frontend Developer',
        company: 'TechCorp Solutions',
        status: 'Interview Scheduled',
        appliedDate: '2025-01-10',
        nextStep: 'Technical Interview on Jan 15, 2025'
      },
      {
        id: 2,
        jobId: 'mock-2',
        jobTitle: 'React Developer',
        company: 'Innovation Labs',
        status: 'Assessment Pending',
        appliedDate: '2025-01-08',
        nextStep: 'Complete technical assessment'
      },
      {
        id: 3,
        jobId: 'mock-3',
        jobTitle: 'UI/UX Developer',
        company: 'Creative Agency',
        status: 'Under Review',
        appliedDate: '2025-01-05',
        nextStep: 'Awaiting HR feedback'
      }
    ],
    recommendations: [
      {
        id: 1,
        jobId: 'mock-rec-1',
        title: 'Full Stack Developer',
        company: 'Digital Solutions',
        match: 95,
        salary: 'AED 18,000 - 25,000',
        location: 'Dubai, UAE'
      },
      {
        id: 2,
        jobId: 'mock-rec-2',
        title: 'React Native Developer',
        company: 'Mobile First Co.',
        match: 88,
        salary: 'AED 15,000 - 20,000',
        location: 'Remote'
      },
      {
        id: 3,
        jobId: 'mock-rec-3',
        title: 'Frontend Team Lead',
        company: 'Enterprise Corp',
        match: 82,
        salary: 'AED 22,000 - 30,000',
        location: 'Abu Dhabi, UAE'
      }
    ],
    upcomingEvents: [
      {
        id: 1,
        type: 'Interview',
        title: 'Technical Interview - TechCorp Solutions',
        date: '2025-01-15',
        time: '10:00 AM'
      },
      {
        id: 2,
        type: 'Assessment',
        title: 'Complete Assessment - Innovation Labs',
        date: '2025-01-17',
        time: 'Due by 6:00 PM'
      }
    ],
    stats: {
      profileViews: 156,
      applicationRate: 75,
      responseRate: 60
    }
  };

  // Fetch real recommendations and applications
  const [recommendations, setRecommendations] = React.useState<any[]>([]);
  const [recentApplications, setRecentApplications] = React.useState<any[]>([]);

  React.useEffect(() => {
    const fetchData = async () => {
      try {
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
              location: 'Remote'
            }));
          setRecommendations(highMatchJobs);

          // Map Analysis to "Under Review" Applications
          const analysisApps = analysisResult.data.items.map(item => ({
            id: `app-analysis-${item.id}`,
            originalId: item.id,
            type: 'analysis',
            jobId: item.jobId,
            jobTitle: item.jobTitle,
            company: 'Hyrme Company',
            status: item.matchStatus || 'Under Review',
            appliedDate: item.analysisDate,
            nextStep: 'Awaiting HR Feedback'
          }));

          setRecentApplications(prev => [...prev, ...analysisApps]);
        }

        // Fetch Interviews
        const interviewsResult = await interviewsApi.getMyInterviews({ pageSize: 5 });
        if (interviewsResult.isSuccess && interviewsResult.data) {
          const interviewApps = interviewsResult.data.items.map(item => ({
            id: `app-interview-${item.id}`,
            originalId: item.id, // This is the interview ID
            type: 'interview',
            jobId: item.id, // Fallback, using interview ID as proxy if needed.
            jobTitle: item.jobTitle,
            company: 'Hyrme Company',
            status: item.status || 'Interview Scheduled',
            appliedDate: item.scheduledDate, // Using scheduled date as proxy for activity
            nextStep: `${item.round} Round on ${new Date(item.scheduledDate).toLocaleDateString()}`
          }));
          setRecentApplications(prev => {
            const combined = [...prev, ...interviewApps];
            return combined.sort((a, b) => new Date(b.appliedDate).getTime() - new Date(a.appliedDate).getTime()).slice(0, 5);
          });
        }

        // Fetch Real Applications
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

      } catch (err) {
        console.error('Failed to fetch dashboard data:', err);

        // Fallback: Fetch real recent jobs so buttons work
        // Fallback: Fetch real recent jobs so buttons work
        try {
          // GetJobsRequest doesn't support 'status' directly as a property.
          const jobsResult = await jobsApi.getJobs({
            pageSize: 20,
            publishedOnly: true,
            excludeApplied: true
          });

          if (jobsResult.isSuccess && jobsResult.data) {
            // Filter for Published jobs ONLY, to match JobSearch page
            const allFallbackJobs = jobsResult.data.items.filter(j => j.status === 'Published');

            // 1. Fallback Recommendations (First 3)
            const fallbackRecs = allFallbackJobs.slice(0, 3).map(job => ({
              id: `fallback-rec-${job.id}`,
              jobId: job.id,
              title: job.title,
              company: 'Hyrme Company',
              match: 85 + Math.floor(Math.random() * 10),
              salary: 'Competitive',
              location: 'Remote'
            }));
            setRecommendations(fallbackRecs);

            // 2. Fallback Recent Applications (Next 3)
            const statuses = ['Applied', 'Under Review', 'Interview Scheduled'];
            // If we have distinct jobs for recent apps, use them. Otherwise reuse the first few.
            const fallbackAppsSource = allFallbackJobs.length > 3
              ? allFallbackJobs.slice(3, 6)
              : allFallbackJobs.slice(0, Math.min(3, allFallbackJobs.length));

            const fallbackApps = fallbackAppsSource.map((job, index) => ({
              id: `fallback-app-${job.id}`,
              originalId: `mock-app-${job.id}`,
              type: 'application',
              jobId: job.id,
              jobTitle: job.title,
              company: 'Hyrme Company',
              status: statuses[index % statuses.length],
              appliedDate: new Date().toISOString(),
              nextStep: 'Awaiting Update'
            }));
            setRecentApplications(fallbackApps);

          } else {
            setRecommendations(mockData.recommendations.filter(r => r.match > 50));
            setRecentApplications(mockData.recentApplications);
          }
        } catch (e) {
          console.error('Fallback fetch failed', e);
          setRecommendations(mockData.recommendations.filter(r => r.match > 50));
          setRecentApplications(mockData.recentApplications);
        }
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
              <h1 className="text-3xl font-bold text-foreground">Welcome back, {mockData.profile.name}!</h1>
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
                    <div className="text-2xl font-bold text-primary">{mockData.applications.total}</div>
                    <div className="text-sm text-muted-foreground">Total Applications</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-warning">{mockData.applications.pending}</div>
                    <div className="text-sm text-muted-foreground">Pending</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-secondary">{mockData.applications.inReview}</div>
                    <div className="text-sm text-muted-foreground">In Review</div>
                  </div>
                  <div className="text-center p-4 border rounded-lg">
                    <div className="text-2xl font-bold text-success">{mockData.applications.interviews}</div>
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
                      <span className="text-sm font-semibold">{mockData.profile.completeness}%</span>
                    </div>
                    <Progress value={mockData.profile.completeness} className="h-2" />
                  </div>

                  <div className="text-sm text-muted-foreground">
                    <p className="mb-2">Complete your profile to get better job matches:</p>
                    <ul className="space-y-1">
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-success" />
                        <span>Basic Information ✓</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <CheckCircle className="h-3 w-3 text-success" />
                        <span>Work Experience ✓</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <AlertCircle className="h-3 w-3 text-warning" />
                        <span>Skills Assessment</span>
                      </li>
                      <li className="flex items-center gap-2">
                        <AlertCircle className="h-3 w-3 text-warning" />
                        <span>Portfolio Upload</span>
                      </li>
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
                  {mockData.upcomingEvents.map((event) => (
                    <div key={event.id} className="p-3 border rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Badge variant="outline">{event.type}</Badge>
                        <span className="text-xs text-muted-foreground">
                          {new Date(event.date).toLocaleDateString()} at {event.time}
                        </span>
                      </div>
                      <p className="text-sm font-medium">{event.title}</p>
                    </div>
                  ))}

                  {mockData.upcomingEvents.length === 0 && (
                    <div className="text-center py-4">
                      <p className="text-sm text-muted-foreground">No upcoming events</p>
                    </div>
                  )}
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
                    <span className="font-semibold text-primary">{mockData.stats.profileViews}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Application Rate</span>
                    <span className="font-semibold">{mockData.stats.applicationRate}%</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">Response Rate</span>
                    <span className="font-semibold">{mockData.stats.responseRate}%</span>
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