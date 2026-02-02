import React, { useState, useEffect } from 'react';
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
import ApplicantLayout from '@/layouts/ApplicantLayout';
import PageHeader from '@/components/PageHeader';
import { applicationsApi } from '@/services/api';
import { Loader2 } from 'lucide-react';

const ApplicationsTracker: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCompany, setFilterCompany] = useState('all');

  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch applications
  useEffect(() => {
    const fetchApplications = async () => {
      try {
        setLoading(true);
        const response = await applicationsApi.getMyApplications({ pageSize: 50 });
        if (response.isSuccess && response.data) {
          setApplications(response.data.items);
        }
      } catch (error) {
        console.error("Failed to fetch applications", error);
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
  }, []);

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

  const filteredApplications = applications.filter(app => {
    const matchesSearch = app.jobTitle.toLowerCase().includes(searchTerm.toLowerCase()) ||
      app.companyName.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = filterStatus === 'all' || app.status.toLowerCase().includes(filterStatus.toLowerCase());
    const matchesCompany = filterCompany === 'all' || app.companyName.toLowerCase().includes(filterCompany.toLowerCase());

    return matchesSearch && matchesStatus && matchesCompany;
  });

  const getApplicationsByStatus = (status: string) => {
    if (status === 'active') {
      return applications.filter(app =>
        !['Rejected', 'Offer Received'].includes(app.status)
      );
    }
    if (status === 'completed') {
      return applications.filter(app =>
        ['Rejected', 'Offer Received'].includes(app.status)
      );
    }
    return filteredApplications;
  };

  // Get unique companies from applications
  const uniqueCompanies = Array.from(new Set(applications.map(app => app.companyName))).sort();

  return (
    <ApplicantLayout>
      <title>My Applications | Hyrme Job Portal</title>
      <meta name="description" content="Track and manage all your job applications in one place." />

      <PageHeader
        title="My Applications"
        description="Track and manage your job applications"
      >
        <div className="flex gap-3">
          <Button
            onClick={() => navigate('/cv-analysis')}
            variant="outline"
            className="border-white/20 text-white bg-white/10 hover:bg-white/20"
          >
            <FileText className="h-4 w-4 mr-2" />
            View CV Analysis
          </Button>
          <Button
            onClick={() => navigate('/jobs')}
            className="bg-white text-primary hover:bg-white/90"
          >
            Find More Jobs
          </Button>
        </div>
      </PageHeader>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Header content moved to PageHeader */}

        {/* Stats Overview */}
        <div className="grid grid-cols-2 md:grid-cols-6 gap-4 mb-6">
          <div className="text-center p-4 border rounded-lg">
            <div className="text-2xl font-bold text-foreground">{applications.length}</div>
            <div className="text-sm text-muted-foreground">Total</div>
          </div>
          <div className="text-center p-4 border rounded-lg">
            <div className="text-2xl font-bold text-warning">{applications.filter(app => app.status === 'Applied').length}</div>
            <div className="text-sm text-muted-foreground">Applied</div>
          </div>
          <div className="text-center p-4 border rounded-lg">
            <div className="text-2xl font-bold text-secondary">{applications.filter(app => app.status === 'Under Review').length}</div>
            <div className="text-sm text-muted-foreground">In Review</div>
          </div>
          <div className="text-center p-4 border rounded-lg">
            <div className="text-2xl font-bold text-primary">{applications.filter(app => app.status === 'Interview Scheduled').length}</div>
            <div className="text-sm text-muted-foreground">Interviews</div>
          </div>
          <div className="text-center p-4 border rounded-lg">
            <div className="text-2xl font-bold text-success">{applications.filter(app => app.status === 'Offer Received').length}</div>
            <div className="text-sm text-muted-foreground">Offers</div>
          </div>
          <div className="text-center p-4 border rounded-lg">
            <div className="text-2xl font-bold text-destructive">{applications.filter(app => app.status === 'Rejected').length}</div>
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
              {uniqueCompanies.map((company) => (
                <SelectItem key={company} value={company}>
                  {company}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>


        <Tabs defaultValue="all" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="all">All Applications ({applications.length})</TabsTrigger>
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
    </ApplicantLayout>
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
                    {app.companyName}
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
                    <p className="font-medium">{app.status}</p>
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
                    <span className="text-sm font-semibold">{app.progress || 0}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-primary h-2 rounded-full transition-all"
                      style={{ width: `${app.progress || 0}%` }}
                    />
                  </div>
                </div>

                <div className="flex justify-between items-center">
                  <div className="flex gap-2">
                    <Badge variant="outline">{app.type}</Badge>
                    <span className="text-xs text-muted-foreground">
                      {/* Last updated removed as it's not in VM yet */}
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