import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell
} from 'recharts';
import {
  TrendingUp,
  Clock,
  Users,
  Building2,
  Download,
  Calendar,
  Target,
  Award,
  Activity
} from 'lucide-react';
import { insightsApi, DashboardInsights } from '@/services/api/insightsApi';
import { toast } from 'sonner';
import ExportButton from '@/components/ExportButton';

const VacancyInsights: React.FC = () => {
  const [timeRange, setTimeRange] = useState('last6months');
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<DashboardInsights | null>(null);

  const fetchInsights = async () => {
    try {
      setLoading(true);
      const today = new Date();
      let startDateStr = undefined;
      let endDateStr = new Date().toISOString();

      if (timeRange === 'last7days') {
        const d = new Date();
        d.setDate(d.getDate() - 7);
        startDateStr = d.toISOString();
      } else if (timeRange === 'last30days') {
        const d = new Date();
        d.setDate(d.getDate() - 30);
        startDateStr = d.toISOString();
      } else if (timeRange === 'last3months') {
        const d = new Date();
        d.setMonth(d.getMonth() - 3);
        startDateStr = d.toISOString();
      } else if (timeRange === 'last6months') {
        const d = new Date();
        d.setMonth(d.getMonth() - 6);
        startDateStr = d.toISOString();
      } else if (timeRange === 'lastyear') {
        const d = new Date();
        d.setFullYear(d.getFullYear() - 1);
        startDateStr = d.toISOString();
      }

      const result = await insightsApi.getInsights({
        startDate: startDateStr,
        endDate: endDateStr
      });

      if (result.isSuccess) {
        setData(result.data);
      }
    } catch (error) {
      console.error('Failed to fetch insights:', error);
      toast.error('Failed to load dashboard insights');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, [timeRange]);

  const exportData = [
    { Metric: 'Total Vacancies', Value: data?.totalVacancies || 0 },
    { Metric: 'Active Vacancies', Value: data?.activeVacancies || 0 },
    { Metric: 'Closed Vacancies', Value: data?.closedVacancies || 0 },
    { Metric: 'Total Applications', Value: data?.totalApplications || 0 },
    { Metric: 'Total Hires', Value: data?.totalHires || 0 },
    { Metric: 'Fill Rate (%)', Value: data?.fillRate || 0 },
    ...(data?.vacancyStatusDistribution || []).map(s => ({
      Metric: `Status: ${s.status}`,
      Value: s.count
    })),
    ...(data?.departmentPerformance || []).map(d => ({
      Metric: `Dept: ${d.department}`,
      Value: `${d.vacancies} Vacancies, ${d.hires} Hires`
    }))
  ];

  // Colors for charts
  const COLORS = ['#0088FE', '#00C49F', '#FFBB28', '#FF8042', '#8884d8'];

  if (loading && !data) {
    return <div className="p-6">Loading insights...</div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Insights Dashboard</h1>
          <p className="text-muted-foreground mt-2">Analytics and performance metrics across the system</p>
        </div>

        <div className="flex items-center gap-3">
          <Select value={timeRange} onValueChange={setTimeRange}>
            <SelectTrigger className="w-40">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="last7days">Last 7 days</SelectItem>
              <SelectItem value="last30days">Last 30 days</SelectItem>
              <SelectItem value="last3months">Last 3 months</SelectItem>
              <SelectItem value="last6months">Last 6 months</SelectItem>
              <SelectItem value="lastyear">Last year</SelectItem>
            </SelectContent>
          </Select>
          <ExportButton
            title="Insights Dashboard Report"
            data={exportData}
            fileName={`Insights_Report_${new Date().toISOString().split('T')[0]}`}
          />
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Vacancies</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data?.totalVacancies || 0}</div>
            <p className="text-xs text-muted-foreground">
              {data?.activeVacancies || 0} active, {data?.closedVacancies || 0} closed
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Unfilled Positions</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {/* Using a derived metric if not directly available, or placeholder */}
            <div className="text-2xl font-bold">{data?.activeVacancies || 0}</div>
            <p className="text-xs text-muted-foreground">Vacancies currently published</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data?.totalApplications || 0}</div>
            <p className="text-xs text-muted-foreground">Across all openings</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Hires</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data?.totalHires || 0}</div>
            {/* If we had total candidates, we could calculate rate */}
            <p className="text-xs text-muted-foreground">
              Succesful placements
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fill Rate</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data?.fillRate || 0}%</div>
            <p className="text-xs text-muted-foreground">
              Based on total vacancies
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="departments">Departments</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {/* Vacancy Status Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>Vacancy Status Breakdown</CardTitle>
                <CardDescription>Current status of all vacancies</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={data?.vacancyStatusDistribution || []}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="count"
                      nameKey="status"
                      label={({ status, count }) => `${status}: ${count}`}
                    >
                      {data?.vacancyStatusDistribution?.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>

            {/* Monthly Trends */}
            <Card>
              <CardHeader>
                <CardTitle>Monthly Trends</CardTitle>
                <CardDescription>Publishing and Application volumes</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={data?.monthlyTrends || []}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="published" fill="#10B981" name="Published Vacancies" />
                    <Bar dataKey="applications" fill="#3B82F6" name="Applications Received" />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="departments" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Department Performance</CardTitle>
              <CardDescription>Hiring metrics by department</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {data?.departmentPerformance && data.departmentPerformance.length > 0 ? (
                  data.departmentPerformance.map((dept, index) => (
                    <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-4">
                        <Building2 className="h-8 w-8 text-muted-foreground" />
                        <div>
                          <h4 className="font-medium">{dept.department || 'Unassigned'}</h4>
                          <p className="text-sm text-muted-foreground">
                            {dept.vacancies} vacancies
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-medium">{dept.hires} hires</div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8 text-muted-foreground">
                    No department data available.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Hiring Trends</CardTitle>
              <CardDescription>Monthly hires</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={data?.monthlyTrends || []}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="hires" fill="#8884d8" name="Hires" />
                </BarChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default VacancyInsights;