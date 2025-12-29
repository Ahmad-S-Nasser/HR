import React, { useState } from 'react';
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

const VacancyInsights: React.FC = () => {
  const [timeRange, setTimeRange] = useState('last30days');

  // Mock data for charts
  const vacancyStatusData = [
    { name: 'Published', value: 15, color: '#10B981' },
    { name: 'Draft', value: 8, color: '#F59E0B' },
    { name: 'Closed', value: 12, color: '#6B7280' },
    { name: 'On Hold', value: 3, color: '#EF4444' }
  ];

  const departmentPerformance = [
    { department: 'Engineering', vacancies: 12, hires: 8, avgTime: 21 },
    { department: 'Sales', vacancies: 8, hires: 6, avgTime: 15 },
    { department: 'Marketing', vacancies: 6, hires: 4, avgTime: 18 },
    { department: 'HR', vacancies: 4, hires: 3, avgTime: 12 },
    { department: 'Finance', vacancies: 3, hires: 2, avgTime: 25 }
  ];

  const monthlyTrends = [
    { month: 'Jan', published: 8, applications: 145, hires: 5 },
    { month: 'Feb', published: 12, applications: 210, hires: 8 },
    { month: 'Mar', published: 15, applications: 285, hires: 12 },
    { month: 'Apr', published: 10, applications: 198, hires: 7 },
    { month: 'May', published: 14, applications: 267, hires: 11 },
    { month: 'Jun', published: 18, applications: 324, hires: 15 }
  ];

  const hrAccountPerformance = [
    { name: 'Sarah Johnson', vacancies: 12, applications: 145, hires: 8, avgTime: 18 },
    { name: 'Mike Chen', vacancies: 8, applications: 98, hires: 6, avgTime: 22 },
    { name: 'David Kim', vacancies: 10, applications: 132, hires: 7, avgTime: 20 },
    { name: 'Lisa Rodriguez', vacancies: 6, applications: 67, hires: 4, avgTime: 15 }
  ];

  const overallStats = {
    totalVacancies: 38,
    totalApplications: 1567,
    totalHires: 42,
    avgTimeToHire: 19,
    fillRate: 78,
    activeVacancies: 23
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Vacancy Insights Dashboard</h1>
          <p className="text-muted-foreground mt-2">Analytics and performance metrics across all vacancies</p>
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
          <Button variant="outline">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Vacancies</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overallStats.totalVacancies}</div>
            <p className="text-xs text-success">+12% from last period</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Time to Hire</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overallStats.avgTimeToHire} days</div>
            <p className="text-xs text-success">-3 days from last period</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Applications</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overallStats.totalApplications}</div>
            <p className="text-xs text-success">+25% from last period</p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Fill Rate</CardTitle>
            <Award className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{overallStats.fillRate}%</div>
            <p className="text-xs text-success">+5% from last period</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="departments">Departments</TabsTrigger>
          <TabsTrigger value="hr-performance">HR Performance</TabsTrigger>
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
                      data={vacancyStatusData}
                      cx="50%"
                      cy="50%"
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                      label={({ name, value }) => `${name}: ${value}`}
                    >
                      {vacancyStatusData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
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
                <CardTitle>Monthly Vacancy Trends</CardTitle>
                <CardDescription>Vacancy publishing and hiring trends over time</CardDescription>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={monthlyTrends}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="month" />
                    <YAxis />
                    <Tooltip />
                    <Bar dataKey="published" fill="hsl(var(--primary))" name="Published" />
                    <Bar dataKey="hires" fill="hsl(var(--secondary))" name="Hires" />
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
                {departmentPerformance.map((dept, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <Building2 className="h-8 w-8 text-muted-foreground" />
                      <div>
                        <h4 className="font-medium">{dept.department}</h4>
                        <p className="text-sm text-muted-foreground">
                          {dept.vacancies} vacancies • {dept.hires} hires
                        </p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">{dept.avgTime} days</div>
                      <p className="text-xs text-muted-foreground">Avg. time to hire</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="hr-performance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>HR Account Performance</CardTitle>
              <CardDescription>Individual HR team member metrics</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {hrAccountPerformance.map((hr, index) => (
                  <div key={index} className="flex items-center justify-between p-4 border rounded-lg">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                        <Users className="h-5 w-5 text-primary" />
                      </div>
                      <div>
                        <h4 className="font-medium">{hr.name}</h4>
                        <p className="text-sm text-muted-foreground">
                          {hr.vacancies} vacancies • {hr.applications} applications
                        </p>
                      </div>
                    </div>
                    <div className="text-right space-y-1">
                      <div className="flex items-center gap-2">
                        <Badge variant="default" className="bg-success text-success-foreground">
                          {hr.hires} hires
                        </Badge>
                        <span className="text-sm text-muted-foreground">
                          {hr.avgTime}d avg
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Application Trends</CardTitle>
              <CardDescription>Monthly application volumes and conversion rates</CardDescription>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={400}>
                <BarChart data={monthlyTrends}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="applications" fill="hsl(var(--accent))" name="Applications" />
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