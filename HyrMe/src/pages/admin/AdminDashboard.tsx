import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Bell, Plus, Users, FileText, Clock, CheckCircle, Loader2 } from 'lucide-react';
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
    <div className="min-h-screen bg-background">
      <title>Admin Dashboard | Hyrme Recruitment</title>
      <meta name="description" content="Manage your recruitment process with comprehensive dashboard insights." />

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <header className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Welcome Back, {user?.name || 'Admin'}!</h1>
              <p className="text-muted-foreground mt-2">Here's what's happening in your recruitment pipeline today.</p>
            </div>
            <div className="flex items-center gap-3">
              <ExportButton
                title="Dashboard Summary Report"
                data={dashboardExportData}
                fileName={`Dashboard_Summary_${new Date().toISOString().split('T')[0]}`}
              />
              <Button
                variant="outline"
                size="sm"
                onClick={() => navigate('/notifications')}
              >
                <Bell className="h-4 w-4 mr-2" />
                Notifications
              </Button>
              {isManagement && (
                <Button onClick={() => navigate('/admin/vacancies/create')} className="bg-gradient-primary">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Vacancy
                </Button>
              )}
            </div>
          </div>
        </header>

        {/* Main Dashboard Widgets */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8">

          {/* Vacancy Overview */}
          <Card className="hover:shadow-md transition-shadow flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-primary" />
                Vacancy Overview
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
              <div className="flex-1 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Total Vacancies</span>
                  <span className="text-2xl font-bold text-foreground">{dashboardData.vacancies.total}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Active</span>
                  <Badge variant="default">{dashboardData.vacancies.active}</Badge>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Pending</span>
                  <Badge variant="secondary">{dashboardData.vacancies.pending}</Badge>
                </div>
              </div>
              <Button
                variant="outline"
                className="w-full mt-4"
                onClick={() => navigate('/admin/vacancies')}
              >
                View All Vacancies
              </Button>
            </CardContent>
          </Card>

          {/* CV Inbox Monitor */}
          <Card className="hover:shadow-md transition-shadow flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-secondary" />
                CV Inbox Monitor
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
              <div className="flex-1 space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">New CVs Today</span>
                  <span className="text-2xl font-bold text-secondary">{dashboardData.cvs.newToday}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Monitoring Status</span>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-success" />
                    <span className="text-sm text-success">Active</span>
                  </div>
                </div>
              </div>
              <Button
                variant="outline"
                className="w-full mt-4"
                onClick={() => navigate('/admin/candidates')}
              >
                Manage CVs
              </Button>
            </CardContent>
          </Card>

          {/* Pending Actions */}
          <Card className="hover:shadow-md transition-shadow flex flex-col">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-warning" />
                Pending Actions
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-1 flex flex-col">
              <div className="flex-1 space-y-3">
                {dashboardData.pendingActions.map((action: any, index: number) => (
                  <div key={index} className="flex justify-between items-center">
                    <span className="text-sm text-muted-foreground">{action.label}</span>
                    <Badge variant="outline">{action.count}</Badge>
                  </div>
                ))}
              </div>
              <Button
                variant="outline"
                className="w-full mt-4"
                onClick={() => navigate('/admin/candidates')}
              >
                Decision Center
              </Button>
            </CardContent>
          </Card>

        </div>

        {/* Top Applicants */}
        <Card>
          <CardHeader>
            <CardTitle>Top Applicants</CardTitle>
            <CardDescription>Latest high-scoring candidates across all vacancies</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {dashboardData.topCandidates.items.map((applicant: any) => (
                <div key={applicant.id} className="flex items-center justify-between p-4 border rounded-lg hover:bg-muted/50 transition-colors">
                  <div className="flex-1">
                    <h4 className="font-semibold text-foreground">{applicant.name}</h4>
                    <p className="text-sm text-muted-foreground">{applicant.jobTitle}</p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-center">
                      <div className="text-lg font-bold text-primary">{applicant.score}</div>
                      <div className="text-xs text-muted-foreground">Score</div>
                    </div>
                    <Badge variant="outline">{applicant.status}</Badge>
                    <Button variant="outline" size="sm" onClick={() => navigate(`/admin/candidates/${applicant.id}`)}>
                      View Details
                    </Button>
                  </div>
                </div>
              ))}
              {dashboardData.topCandidates.items.length === 0 && (
                <p className="text-center text-muted-foreground py-8">No applicants found.</p>
              )}
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
};

export default AdminDashboard;