import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  User,
  Briefcase,
  Eye,
  Calendar,
  Star,
  Target,
  Book,
  CheckCircle,
  AlertCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import { candidatesApi, applicationsApi, aiApi, bookmarksApi } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { BookmarkedJobVM } from '@/services/api/bookmarksApi';
import { useToast } from '@/components/ui/use-toast';

const ApplicantDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();

  const [isLoading, setIsLoading] = React.useState(true);
  const [dashboardData, setDashboardData] = React.useState<any>(null);
  const [recommendations, setRecommendations] = React.useState<any[]>([]);
  const [recentApplications, setRecentApplications] = React.useState<any[]>([]);
  const [bookmarkedJobs, setBookmarkedJobs] = React.useState<BookmarkedJobVM[]>([]);
  const { toast } = useToast();
  const [applyingJobs, setApplyingJobs] = React.useState<Set<string>>(new Set());

  const handleFastApply = async (jobId: string, e: React.MouseEvent) => {
    e.stopPropagation(); // Prevent card click navigation
    if (!user) {
      navigate('/login');
      return;
    }

    try {
      setApplyingJobs(prev => new Set(prev).add(jobId));
      const result = await applicationsApi.fastApply(jobId);

      if (result.isSuccess) {
        toast({
          title: "Application Submitted",
          description: "You have successfully applied for this position.",
        });
        // Update local state to reflect change
        setBookmarkedJobs(prev => prev.map(job =>
          job.id === jobId ? { ...job, isApplied: true } : job
        ));
      } else {
        toast({
          title: "Application Failed",
          description: result.errors?.[0] || "Failed to apply for this job.",
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error("Apply error:", error);
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive"
      });
    } finally {
      setApplyingJobs(prev => {
        const next = new Set(prev);
        next.delete(jobId);
        return next;
      });
    }
  };

  React.useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);

        // 1. Fetch Dashboard Stats
        const dashboardResult = await aiApi.getApplicantDashboard();
        if (dashboardResult.isSuccess && dashboardResult.dashboard) {
          setDashboardData(dashboardResult.dashboard);
          if (dashboardResult.dashboard.recentApplications?.length > 0) {
            setRecentApplications(dashboardResult.dashboard.recentApplications);
          }
        }

        // 2. Fetch Bookmarks
        const bookmarksResult = await bookmarksApi.getBookmarks(1, 4); // Take top 4
        if (bookmarksResult.isSuccess && bookmarksResult.data) {
          setBookmarkedJobs(bookmarksResult.data.items);
        }

        // 3. Fetch Recommendations if needed
        const analysisResult = await candidatesApi.getMyAnalysis({
          pageSize: 5,
          excludeApplied: true
        });
        if (analysisResult.isSuccess && analysisResult.data) {
          const highMatchJobs = analysisResult.data.items
            .filter(item => item.rating > 50)
            .map(item => ({
              id: `analysis-${item.id}`,
              title: item.jobTitle,
              company: item.companyName || 'Confidential',
              match: item.rating,
              salary: 'Compatible',
              location: 'Remote',
              jobId: item.jobId
            }));
          setRecommendations(highMatchJobs);
        }

        // 4. Fallback for applications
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
      case 'Pending': return 'bg-yellow-500 text-white';
      case 'Under Review':
      case 'In Review': return 'bg-blue-500 text-white';
      case 'Applied': return 'bg-indigo-500 text-white';
      case 'Rejected': return 'bg-destructive text-destructive-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getMatchColor = (match: number) => {
    if (match >= 90) return 'text-green-600';
    if (match >= 75) return 'text-blue-600';
    if (match >= 60) return 'text-yellow-600';
    return 'text-muted-foreground';
  };

  return (
    <div className="min-h-screen bg-background pb-12">
      <Navbar />
      <title>Dashboard | Hyrme Job Portal</title>

      <main className="max-w-7xl mx-auto px-6 py-8">

        {/* Header Section */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              {user?.name || 'Applicant'} Dashboard
            </h1>
            <p className="text-muted-foreground mt-1">
              Here's what's happening with your job applications today.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button
              onClick={() => navigate('/cv-analysis')}
              variant="outline"
              className="gap-2"
            >
              <Target className="h-4 w-4 text-primary" />
              CV Analysis
            </Button>
            <Button
              onClick={() => navigate('/jobs')}
              className="gap-2 bg-primary hover:bg-primary/90"
            >
              <Briefcase className="h-4 w-4" />
              Find Jobs
            </Button>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-6 flex flex-col items-center justify-center text-center">
              <div className="h-10 w-10 rounded-full bg-blue-50 flex items-center justify-center mb-3">
                <Briefcase className="h-5 w-5 text-blue-600" />
              </div>
              <div className="text-2xl font-bold text-foreground">
                {dashboardData?.applications?.total || 0}
              </div>
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mt-1">
                Total Applied
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 flex flex-col items-center justify-center text-center">
              <div className="h-10 w-10 rounded-full bg-yellow-50 flex items-center justify-center mb-3">
                <Calendar className="h-5 w-5 text-yellow-600" />
              </div>
              <div className="text-2xl font-bold text-foreground">
                {dashboardData?.applications?.interviews || 0}
              </div>
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mt-1">
                Interviews
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 flex flex-col items-center justify-center text-center">
              <div className="h-10 w-10 rounded-full bg-indigo-50 flex items-center justify-center mb-3">
                <Book className="h-5 w-5 text-indigo-600" />
              </div>
              <div className="text-2xl font-bold text-foreground">
                {bookmarkedJobs.length}
              </div>
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mt-1">
                Saved Jobs
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardContent className="p-6 flex flex-col items-center justify-center text-center">
              <div className="h-10 w-10 rounded-full bg-green-50 flex items-center justify-center mb-3">
                <User className="h-5 w-5 text-green-600" />
              </div>
              <div className="text-2xl font-bold text-foreground">
                {dashboardData?.profile?.completeness || 0}%
              </div>
              <p className="text-xs text-muted-foreground font-medium uppercase tracking-wider mt-1">
                Profile
              </p>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

          {/* Main Content Column */}
          <div className="lg:col-span-2 space-y-8">

            {/* Recent Applications */}
            <Card className="border-border/50 shadow-sm">
              <CardHeader className="pb-3 border-b border-border/50">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <Briefcase className="h-4 w-4 text-primary" />
                    Recent Applications
                  </CardTitle>
                  <Button variant="ghost" size="sm" onClick={() => navigate('/applications')} className="text-sm">
                    View All
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-4 px-0">
                {recentApplications.length > 0 ? (
                  <div className="space-y-1">
                    {recentApplications.map((app) => (
                      <div key={app.id} className="px-6 py-3 flex items-center justify-between hover:bg-muted/30 transition-colors">
                        <div className="flex-1 min-w-0 mr-4">
                          <h4 className="font-medium text-foreground truncate">{app.jobTitle}</h4>
                          <p className="text-sm text-muted-foreground truncate">{app.company}</p>
                        </div>
                        <div className="flex items-center gap-4">
                          <Badge className={`hidden sm:flex rounded-full px-3 ${getStatusColor(app.status)}`}>
                            {app.status}
                          </Badge>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-8 w-8 text-muted-foreground hover:text-primary"
                            onClick={() => navigate(app.jobId ? `/job/${app.jobId}` : `/applications`)}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    No active applications yet.
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Bookmarked Vacancies */}
            <Card className="border-border/50 shadow-sm">
              <CardHeader className="pb-3 border-b border-border/50">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-semibold flex items-center gap-2">
                    <Book className="h-4 w-4 text-indigo-500" />
                    Saved Jobs
                  </CardTitle>
                  <Button variant="ghost" size="sm" onClick={() => navigate('/bookmarks')} className="text-sm">
                    View All
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="pt-4">
                {bookmarkedJobs.length > 0 ? (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {bookmarkedJobs.map((job) => (
                      <div key={job.id} className="border rounded-xl p-4 hover:border-primary/30 hover:bg-accent/5 transition-all group">
                        <div className="flex items-start justify-between mb-2">
                          <div className="h-10 w-10 rounded-lg bg-background border flex items-center justify-center p-1">
                            {job.companyLogoUrl ? (
                              <img src={job.companyLogoUrl} alt={job.companyName} className="h-full w-full object-contain" />
                            ) : (
                              <Briefcase className="h-5 w-5 text-muted-foreground" />
                            )}
                          </div>
                          <Button
                            size="sm"
                            variant={job.isApplied ? "outline" : "ghost"}
                            disabled={job.isApplied || applyingJobs.has(job.id)}
                            className={`h-8 text-xs ${!job.isApplied ? 'group-hover:bg-primary group-hover:text-primary-foreground' : 'text-green-600 border-green-200 bg-green-50'}`}
                            onClick={(e) => handleFastApply(job.id, e)}
                          >
                            {applyingJobs.has(job.id) ? 'Applying...' : job.isApplied ? 'Applied' : 'Apply'}
                          </Button>
                        </div>
                        <h4 className="font-semibold text-sm truncate" title={job.title}>{job.title}</h4>
                        <p className="text-xs text-muted-foreground truncate">{job.companyName || 'Confidential'}</p>
                        <p className="text-xs text-muted-foreground mt-2 flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(job.createdDate || '').toLocaleDateString()}
                        </p>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-10 border-2 border-dashed rounded-xl">
                    <Book className="h-8 w-8 text-muted-foreground mx-auto mb-2 opacity-50" />
                    <p className="text-muted-foreground">No saved jobs yet.</p>
                    <Button variant="link" onClick={() => navigate('/jobs')} className="text-primary mt-1">
                      Browse Jobs
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

          </div>

          {/* Right Sidebar */}
          <div className="space-y-6">

            {/* Profile Strength */}
            <Card className="overflow-hidden border-border/50 shadow-sm">
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 dark:from-green-950/30 dark:to-emerald-950/30 p-4 border-b border-green-100 dark:border-green-900/50">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-semibold text-green-700 dark:text-green-300">Profile Strength</span>
                  <span className="text-sm font-bold text-green-700 dark:text-green-300">{dashboardData?.profile?.completeness || 0}%</span>
                </div>
                <Progress value={dashboardData?.profile?.completeness || 0} className="h-2 bg-green-200 dark:bg-green-900" />
              </div>
              <CardContent className="p-4 space-y-3">
                <p className="text-sm text-muted-foreground">
                  Complete these steps to improve your job match score:
                </p>
                <ul className="space-y-2">
                  {dashboardData?.profile?.checklist?.map((item: any, index: number) => (
                    <li key={index} className="flex items-start gap-2 text-sm">
                      {item.isCompleted ? (
                        <CheckCircle className="h-4 w-4 text-green-500 mt-0.5 shrink-0" />
                      ) : (
                        <AlertCircle className="h-4 w-4 text-amber-500 mt-0.5 shrink-0" />
                      )}
                      <span className={item.isCompleted ? 'text-muted-foreground line-through decoration-muted-foreground/50' : 'text-foreground font-medium'}>
                        {item.label}
                      </span>
                    </li>
                  )) || (
                      <p className="text-xs text-muted-foreground italic">Loading checklist...</p>
                    )}
                </ul>
                <Button
                  variant="outline"
                  className="w-full text-xs font-semibold h-9 mt-2"
                  onClick={() => navigate('/profile')}
                >
                  Improve Profile
                </Button>
              </CardContent>
            </Card>

            {/* Recommendations */}
            <Card className="border-border/50 shadow-sm">
              <CardHeader className="pb-3 border-b border-border/50">
                <CardTitle className="text-lg font-semibold flex items-center gap-2">
                  <Star className="h-4 w-4 text-yellow-500" />
                  Top Picks
                </CardTitle>
              </CardHeader>
              <CardContent className="pt-4 space-y-4">
                {recommendations.length > 0 ? recommendations.slice(0, 3).map((job) => (
                  <div key={job.id} className="flex gap-3 group cursor-pointer" onClick={() => navigate(`/job/${job.jobId}`)}>
                    <div className="h-10 w-10 rounded-md bg-accent/20 flex items-center justify-center shrink-0 group-hover:bg-primary/10 transition-colors">
                      <Briefcase className="h-5 w-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <h5 className="font-medium text-sm leading-none mb-1 group-hover:text-primary transition-colors truncate">
                        {job.title}
                      </h5>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <span>{job.company}</span>
                        <span>•</span>
                        <span className={getMatchColor(job.match)}>{job.match}% Match</span>
                      </div>
                    </div>
                  </div>
                )) : (
                  <div className="text-center py-4 text-muted-foreground text-sm">
                    No high-match jobs yet.
                  </div>
                )}
                <Button variant="ghost" className="w-full text-xs" onClick={() => navigate('/jobs')}>
                  View All Jobs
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