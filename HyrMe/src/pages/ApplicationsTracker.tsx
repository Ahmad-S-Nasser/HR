import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Search,
  Filter,
  Calendar,
  Building2,
  MapPin,
  Clock,
  Eye,
  MessageSquare,
  FileText,
  CheckCircle,
  AlertCircle,
  XCircle,
  ArrowRight
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';

const ApplicationsTracker: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCompany, setFilterCompany] = useState('all');

  const mockApplications = [
    {
      id: 1,
      jobTitle: 'Senior Frontend Developer',
      company: 'TechCorp Solutions',
      location: 'Dubai, UAE',
      status: 'Interview Scheduled',
      appliedDate: '2025-01-10',
      lastUpdate: '2025-01-12',
      stage: 'Technical Interview',
      nextStep: 'Technical Interview on Jan 15, 2025 at 10:00 AM',
      salary: 'AED 18,000 - 25,000',
      type: 'Full-time',
      progress: 75
    },
    {
      id: 2,
      jobTitle: 'React Developer',
      company: 'Innovation Labs',
      location: 'Remote',
      status: 'Assessment Pending',
      appliedDate: '2025-01-08',
      lastUpdate: '2025-01-09',
      stage: 'Technical Assessment',
      nextStep: 'Complete technical assessment by Jan 16, 2025',
      salary: 'AED 15,000 - 20,000',
      type: 'Contract',
      progress: 50
    },
    {
      id: 3,
      jobTitle: 'UI/UX Developer',
      company: 'Creative Agency',
      location: 'Abu Dhabi, UAE',
      status: 'Under Review',
      appliedDate: '2025-01-05',
      lastUpdate: '2025-01-06',
      stage: 'HR Review',
      nextStep: 'Awaiting HR feedback',
      salary: 'AED 12,000 - 18,000',
      type: 'Full-time',
      progress: 25
    },
    {
      id: 4,
      jobTitle: 'Full Stack Developer',
      company: 'Digital Solutions',
      location: 'Dubai, UAE',
      status: 'Offer Received',
      appliedDate: '2024-12-20',
      lastUpdate: '2025-01-11',
      stage: 'Offer Negotiation',
      nextStep: 'Respond to offer by Jan 18, 2025',
      salary: 'AED 20,000 - 28,000',
      type: 'Full-time',
      progress: 90
    },
    {
      id: 5,
      jobTitle: 'JavaScript Developer',
      company: 'Startup Hub',
      location: 'Sharjah, UAE',
      status: 'Rejected',
      appliedDate: '2024-12-28',
      lastUpdate: '2025-01-03',
      stage: 'Application Review',
      nextStep: 'Application not successful',
      salary: 'AED 10,000 - 15,000',
      type: 'Full-time',
      progress: 100
    },
    {
      id: 6,
      jobTitle: 'Vue.js Developer',
      company: 'WebTech Co.',
      location: 'Remote',
      status: 'Applied',
      appliedDate: '2025-01-12',
      lastUpdate: '2025-01-12',
      stage: 'Application Submitted',
      nextStep: 'Awaiting initial review',
      salary: 'AED 14,000 - 19,000',
      type: 'Part-time',
      progress: 10
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Interview Scheduled': return 'bg-primary text-primary-foreground';
      case 'Assessment Pending': return 'bg-warning text-warning-foreground';
      case 'Under Review': return 'bg-secondary text-secondary-foreground';
      case 'Offer Received': return 'bg-success text-success-foreground';
      case 'Rejected': return 'bg-destructive text-destructive-foreground';
      case 'Applied': return 'bg-muted text-muted-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'Interview Scheduled': return <Calendar className="h-4 w-4" />;
      case 'Assessment Pending': return <FileText className="h-4 w-4" />;
      case 'Under Review': return <Clock className="h-4 w-4" />;
      case 'Offer Received': return <CheckCircle className="h-4 w-4" />;
      case 'Rejected': return <XCircle className="h-4 w-4" />;
      case 'Applied': return <AlertCircle className="h-4 w-4" />;
      default: return <Clock className="h-4 w-4" />;
    }
  };

  const filteredApplications = mockApplications.filter(app => {
    const matchesSearch = app.jobTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.company.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || app.status.toLowerCase().includes(filterStatus);
    const matchesCompany = filterCompany === 'all' || app.company.toLowerCase().includes(filterCompany);

    return matchesSearch && matchesStatus && matchesCompany;
  });

  const getApplicationsByStatus = (status: string) => {
    if (status === 'active') {
      return mockApplications.filter(app =>
        !['Rejected', 'Offer Received'].includes(app.status)
      );
    }
    if (status === 'completed') {
      return mockApplications.filter(app =>
        ['Rejected', 'Offer Received'].includes(app.status)
      );
    }
    return filteredApplications;
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <title>My Applications | Hyrme Job Portal</title>
      <meta name="description" content="Track and manage all your job applications in one place." />

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <header className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground">My Applications</h1>
              <p className="text-muted-foreground mt-2">Track and manage your job applications</p>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={() => navigate('/cv-analysis')}
                variant="outline"
                className="border-primary text-primary hover:bg-primary/10"
              >
                <FileText className="h-4 w-4 mr-2" />
                View CV Analysis
              </Button>
              <Button
                onClick={() => navigate('/jobs')}
                className="bg-gradient-primary"
              >
                Find More Jobs
              </Button>
            </div>
          </div>

          {/* Stats Overview */}
          <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-6">
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-foreground">{mockApplications.length}</div>
              <div className="text-sm text-muted-foreground">Total</div>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-warning">{mockApplications.filter(app => app.status === 'Applied').length}</div>
              <div className="text-sm text-muted-foreground">Applied</div>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-secondary">{mockApplications.filter(app => app.status === 'Under Review').length}</div>
              <div className="text-sm text-muted-foreground">In Review</div>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-primary">{mockApplications.filter(app => app.status === 'Interview Scheduled').length}</div>
              <div className="text-sm text-muted-foreground">Interviews</div>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-success">{mockApplications.filter(app => app.status === 'Offer Received').length}</div>
              <div className="text-sm text-muted-foreground">Offers</div>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <div className="text-2xl font-bold text-destructive">{mockApplications.filter(app => app.status === 'Rejected').length}</div>
              <div className="text-sm text-muted-foreground">Rejected</div>
            </div>
          </div>

          {/* Filters */}
          <div className="flex flex-col md:flex-row gap-4">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by job title or company..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full md:w-[180px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="applied">Applied</SelectItem>
                <SelectItem value="review">Under Review</SelectItem>
                <SelectItem value="interview">Interview</SelectItem>
                <SelectItem value="assessment">Assessment</SelectItem>
                <SelectItem value="offer">Offer</SelectItem>
                <SelectItem value="rejected">Rejected</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterCompany} onValueChange={setFilterCompany}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Filter by company" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Companies</SelectItem>
                <SelectItem value="techcorp">TechCorp Solutions</SelectItem>
                <SelectItem value="innovation">Innovation Labs</SelectItem>
                <SelectItem value="creative">Creative Agency</SelectItem>
                <SelectItem value="digital">Digital Solutions</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </header>

        <Tabs defaultValue="all" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="all">All Applications ({mockApplications.length})</TabsTrigger>
            <TabsTrigger value="active">Active ({getApplicationsByStatus('active').length})</TabsTrigger>
            <TabsTrigger value="completed">Completed ({getApplicationsByStatus('completed').length})</TabsTrigger>
          </TabsList>

          <TabsContent value="all" className="space-y-6">
            <ApplicationsList applications={filteredApplications} navigate={navigate} getStatusColor={getStatusColor} getStatusIcon={getStatusIcon} />
          </TabsContent>

          <TabsContent value="active" className="space-y-6">
            <ApplicationsList applications={getApplicationsByStatus('active')} navigate={navigate} getStatusColor={getStatusColor} getStatusIcon={getStatusIcon} />
          </TabsContent>

          <TabsContent value="completed" className="space-y-6">
            <ApplicationsList applications={getApplicationsByStatus('completed')} navigate={navigate} getStatusColor={getStatusColor} getStatusIcon={getStatusIcon} />
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

interface ApplicationsListProps {
  applications: any[];
  navigate: (path: string) => void;
  getStatusColor: (status: string) => string;
  getStatusIcon: (status: string) => React.ReactNode;
}

const ApplicationsList: React.FC<ApplicationsListProps> = ({ applications, navigate, getStatusColor, getStatusIcon }) => {
  return (
    <div className="space-y-4">
      {applications.map((app) => (
        <Card key={app.id} className="hover:shadow-md transition-shadow">
          <CardContent className="p-6">
            <div className="flex items-start justify-between mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <h3 className="text-xl font-semibold text-foreground">{app.jobTitle}</h3>
                  <Badge className={getStatusColor(app.status)}>
                    {getStatusIcon(app.status)}
                    <span className="ml-1">{app.status}</span>
                  </Badge>
                </div>

                <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                  <span className="flex items-center gap-1">
                    <Building2 className="h-4 w-4" />
                    {app.company}
                  </span>
                  <span className="flex items-center gap-1">
                    <MapPin className="h-4 w-4" />
                    {app.location}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="h-4 w-4" />
                    Applied {new Date(app.appliedDate).toLocaleDateString()}
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                  <div>
                    <p className="text-sm text-muted-foreground">Current Stage</p>
                    <p className="font-medium">{app.stage}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Salary Range</p>
                    <p className="font-medium text-primary">{app.salary}</p>
                  </div>
                </div>

                <div className="mb-4">
                  <p className="text-sm text-muted-foreground mb-1">Next Step</p>
                  <p className="text-sm font-medium text-primary">{app.nextStep}</p>
                </div>

                {/* Progress Bar */}
                <div className="mb-4">
                  <div className="flex justify-between items-center mb-1">
                    <span className="text-sm text-muted-foreground">Application Progress</span>
                    <span className="text-sm font-semibold">{app.progress}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all"
                      style={{ width: `${app.progress}%` }}
                    />
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <div className="flex gap-2">
                    <Badge variant="outline">{app.type}</Badge>
                    <span className="text-xs text-muted-foreground">
                      Last updated: {new Date(app.lastUpdate).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="flex gap-2">
                    <Button variant="outline" size="sm">
                      <Eye className="h-4 w-4 mr-1" />
                      View Details
                    </Button>
                    <Button variant="outline" size="sm">
                      <MessageSquare className="h-4 w-4 mr-1" />
                      Contact
                    </Button>
                    {['Interview Scheduled', 'Assessment Pending'].includes(app.status) && (
                      <Button size="sm" className="bg-gradient-primary">
                        <ArrowRight className="h-4 w-4 mr-1" />
                        Take Action
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}

      {applications.length === 0 && (
        <div className="text-center py-12">
          <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
          <p className="text-muted-foreground mb-4">No applications found</p>
          <Button onClick={() => navigate('/jobs')} className="bg-gradient-primary">
            Start Applying for Jobs
          </Button>
        </div>
      )}
    </div>
  );
};

export default ApplicationsTracker;