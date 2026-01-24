import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bell, Plus, Users, FileText, Clock, CheckCircle, Loader2, Briefcase, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { aiApi } from '../../services/api/aiApi';
import { useToast } from '@/components/ui/use-toast';
import ExportButton from '@/components/ExportButton';

const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, hasRole } = useAuth();
  const { toast } = useToast();
  const isManagement = hasRole('Admin') || hasRole('HR');
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<any>(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await aiApi.getDashboard();
        if (response.isSuccess) {
          setData(response.dashboard);
        } else {
          toast({
            title: "Error fetching dashboard",
            description: response.errors?.[0] || "Unknown error",
            variant: "destructive"
          });
        }
      } catch (error) {
        console.error("Dashboard fetch error:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [toast]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  const dashboardData = data || {
    vacancies: { total: 0, active: 0, pending: 0 },
    cvs: { newToday: 0, monitoring: true },
    topCandidates: { items: [] },
    pendingActions: []
  };

  const dashboardExportData = [
    { Section: 'Vacancies', Label: 'Total', Value: dashboardData.vacancies.total },
    { Section: 'Vacancies', Label: 'Active', Value: dashboardData.vacancies.active },
    { Section: 'Vacancies', Label: 'Pending', Value: dashboardData.vacancies.pending },
    { Section: 'CV Monitoring', Label: 'New Today', Value: dashboardData.cvs.newToday },
    { Section: 'CV Monitoring', Label: 'Monitoring Status', Value: dashboardData.cvs.monitoring ? 'Active' : 'Inactive' },
    ...dashboardData.pendingActions.map((action: any) => ({
      Section: 'Pending Actions',
      Label: action.label,
      Value: action.count
    })),
    ...dashboardData.topCandidates.items.map((candidate: any) => ({
      Section: 'Top Candidate',
      Label: `${candidate.name} (${candidate.jobTitle})`,
      Value: `Score: ${candidate.score}`
    }))
  ];

  return (
    <div className="min-h-screen bg-gray-50/50">
      <title>Admin Dashboard | Hyrme Recruitment</title>

      {/* Hero / Header Section */}
      <div className="bg-white border-b border-border/40 pb-8 pt-6 px-6 md:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600">
                Welcome Back, {user?.name?.split(' ')[0] || 'Admin'}!
              </h1>
              <p className="text-muted-foreground mt-1 text-lg">
                Here's what's happening in your recruitment pipeline today.
              </p>
            </div>

            <div className="flex items-center gap-3">
              <ExportButton
                title="Report"
                data={dashboardExportData}
                fileName={`Dashboard_${new Date().toISOString().split('T')[0]}`}
              />
              <Button
                variant="outline"
                className="shadow-sm bg-white hover:bg-gray-50 border-gray-200"
                onClick={() => navigate('/notifications')}
              >
                <Bell className="h-4 w-4 mr-2 text-gray-500" />
                Notifications
              </Button>
              {isManagement && (
                <Button
                  onClick={() => navigate('/admin/vacancies/create')}
                  className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-md hover:shadow-lg transition-all"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create Vacancy
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-6 py-8 space-y-8">

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">

          {/* Vacancy Overview */}
          <Card className="hover:shadow-lg transition-all duration-300 border-border/50 bg-white/50 backdrop-blur-sm group overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-primary/20 group-hover:bg-primary transition-colors" />
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Total Vacancies</p>
                  <h3 className="text-3xl font-bold mt-1 tracking-tight">{dashboardData.vacancies.total}</h3>
                </div>
                <div className="p-2.5 bg-primary/10 rounded-xl text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                  <Briefcase className="w-5 h-5" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-4 mt-2">
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-green-50 text-green-700 text-sm font-medium border border-green-100">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                  {dashboardData.vacancies.active} Active
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-amber-50 text-amber-700 text-sm font-medium border border-amber-100">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                  {dashboardData.vacancies.pending} Pending
                </div>
              </div>

              <Button variant="ghost" className="w-full mt-4 justify-between group/btn text-muted-foreground hover:text-primary" onClick={() => navigate('/admin/vacancies')}>
                View Details
                <Clock className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
              </Button>
            </CardContent>
          </Card>

          {/* CV Inbox */}
          <Card className="hover:shadow-lg transition-all duration-300 border-border/50 bg-white/50 backdrop-blur-sm group overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-blue-500/20 group-hover:bg-blue-500 transition-colors" />
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">New CVs Today</p>
                  <h3 className="text-3xl font-bold mt-1 tracking-tight">{dashboardData.cvs.newToday}</h3>
                </div>
                <div className="p-2.5 bg-blue-50 text-blue-600 rounded-xl group-hover:bg-blue-500 group-hover:text-white transition-colors">
                  <FileText className="w-5 h-5" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="flex items-center gap-2 mt-3 text-sm text-muted-foreground">
                <div className={`flex items-center gap-1.5 ${dashboardData.cvs.monitoring ? 'text-green-600' : 'text-gray-500'}`}>
                  <CheckCircle className="w-4 h-4" />
                  {dashboardData.cvs.monitoring ? 'AI Monitoring Active' : 'Monitoring Paused'}
                </div>
              </div>
              <Button variant="ghost" className="w-full mt-4 justify-between group/btn text-muted-foreground hover:text-blue-600" onClick={() => navigate('/admin/candidates')}>
                Manage Inbox
                <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
              </Button>
            </CardContent>
          </Card>

          {/* Pending Actions */}
          <Card className="hover:shadow-lg transition-all duration-300 border-border/50 bg-white/50 backdrop-blur-sm group overflow-hidden">
            <div className="absolute top-0 left-0 w-1 h-full bg-orange-500/20 group-hover:bg-orange-500 transition-colors" />
            <CardHeader className="pb-2">
              <div className="flex justify-between items-start">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Pending Actions</p>
                  <h3 className="text-3xl font-bold mt-1 tracking-tight">{dashboardData.pendingActions.reduce((acc: any, curr: any) => acc + curr.count, 0)}</h3>
                </div>
                <div className="p-2.5 bg-orange-50 text-orange-600 rounded-xl group-hover:bg-orange-500 group-hover:text-white transition-colors">
                  <Bell className="w-5 h-5" />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 mt-2">
                {dashboardData.pendingActions.slice(0, 2).map((action: any, i: number) => (
                  <div key={i} className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">{action.label}</span>
                    <Badge variant="outline" className="bg-white">{action.count}</Badge>
                  </div>
                ))}
                {dashboardData.pendingActions.length === 0 && <span className="text-sm text-muted-foreground">No pending actions.</span>}
              </div>
              <Button variant="ghost" className="w-full mt-4 justify-between group/btn text-muted-foreground hover:text-orange-600" onClick={() => navigate('/admin/candidates')}>
                Resolve
                <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Top Applicants Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card className="border-border/50 shadow-sm">
              <CardHeader className="bg-gray-50/50 border-b border-border/50 px-6 py-4">
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-lg font-bold text-gray-800">Top Candidates</CardTitle>
                    <CardDescription>Highest scoring applicants across active vacancies</CardDescription>
                  </div>
                  <Button variant="outline" size="sm" onClick={() => navigate('/admin/candidates')}>
                    View All
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="divide-y divide-border/50">
                  {dashboardData.topCandidates.items.map((applicant: any) => (
                    <div key={applicant.id} className="flex items-center justify-between p-4 hover:bg-gray-50/50 transition-colors group">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center text-primary font-bold border border-primary/10">
                          {applicant.name.charAt(0)}
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900 group-hover:text-primary transition-colors">{applicant.name}</h4>
                          <p className="text-sm text-muted-foreground">{applicant.jobTitle}</p>
                        </div>
                      </div>

                      <div className="flex items-center gap-6">
                        <div className="text-right hidden sm:block">
                          <div className="text-sm font-bold text-gray-900">{applicant.score}%</div>
                          <div className="text-xs text-muted-foreground">Match Score</div>
                        </div>
                        <Button size="sm" variant="ghost" onClick={() => navigate(`/admin/candidates/${applicant.id}`)}>
                          Review
                          <ArrowRight className="w-4 h-4 ml-1 opacity-0 group-hover:opacity-100 transition-opacity" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
                {dashboardData.topCandidates.items.length === 0 && (
                  <div className="p-8 text-center text-muted-foreground">
                    No candidates found yet.
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          <div className="lg:col-span-1">
            <Card className="h-full border-border/50 bg-gradient-to-br from-primary/5 to-transparent border-primary/10 shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg">Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start h-12 bg-white hover:bg-white hover:border-primary/50 hover:shadow-sm" onClick={() => navigate('/admin/vacancies/create')}>
                  <Plus className="w-4 h-4 mr-3 text-primary" />
                  Post New Job
                </Button>
                <Button variant="outline" className="w-full justify-start h-12 bg-white hover:bg-white hover:border-primary/50 hover:shadow-sm" onClick={() => navigate('/admin/candidates')}>
                  <Users className="w-4 h-4 mr-3 text-primary" />
                  Search Database
                </Button>
                <Button variant="outline" className="w-full justify-start h-12 bg-white hover:bg-white hover:border-primary/50 hover:shadow-sm" onClick={() => navigate('/admin/interviews')}>
                  <Clock className="w-4 h-4 mr-3 text-primary" />
                  Schedule Interview
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>

      </main>
    </div>
  );
};

export default AdminDashboard;