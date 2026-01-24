import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Search, Filter, Eye, Edit, Users, Archive, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { assessmentsApi, AssessmentListVM, AssessmentStatus, AssessmentType } from '@/services/api';
import { useEffect } from 'react';
import { toast } from 'sonner';
import ExportButton from '@/components/ExportButton';

const AssessmentsList: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterVacancy, setFilterVacancy] = useState('all');
  const [filterType, setFilterType] = useState<string>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [assessments, setAssessments] = useState<AssessmentListVM[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch assessments from backend
  useEffect(() => {
    const fetchAssessments = async () => {
      try {
        setLoading(true);
        const params: any = {
          pageNumber: 1,
          pageSize: 100
        };

        if (filterType !== 'all') {
          params.type = filterType as AssessmentType;
        }
        if (filterStatus !== 'all') {
          params.status = filterStatus as AssessmentStatus;
        }
        if (searchTerm) {
          params.searchTerm = searchTerm;
        }

        const result = await assessmentsApi.getAssessments(params);
        if (result.isSuccess && result.data?.items) {
          setAssessments(result.data.items);
        } else {
          toast.error(result.errors?.[0] || 'Failed to load assessments');
        }
      } catch (error) {
        console.error('Error fetching assessments:', error);
        toast.error('Failed to load assessments');
      } finally {
        setLoading(false);
      }
    };

    fetchAssessments();
  }, [filterType, filterStatus, searchTerm]);

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'Active': return 'default';
      case 'Draft': return 'secondary';
      case 'Archived': return 'outline';
      default: return 'outline';
    }
  };

  const getTypeVariant = (type: string) => {
    switch (type) {
      case 'Technical': return 'default';
      case 'Behavioral': return 'secondary';
      case 'Creative': return 'outline';
      default: return 'outline';
    }
  };

  const filteredAssessments = assessments.filter(assessment => {
    const matchesSearch = assessment.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      assessment.jobTitle.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesVacancy = filterVacancy === 'all' || assessment.jobTitle.toLowerCase().includes(filterVacancy);
    const matchesType = filterType === 'all' || assessment.type.toLowerCase() === filterType;
    const matchesStatus = filterStatus === 'all' || assessment.status.toLowerCase() === filterStatus;

    return matchesSearch && matchesVacancy && matchesType && matchesStatus;
  });

  const exportData = filteredAssessments.map(a => ({
    Title: a.title,
    Vacancy: a.jobTitle,
    Type: a.type,
    Status: a.status,
    'Created By': a.createdBy,
    'Date Created': new Date(a.createdDate).toLocaleDateString(),
    'Duration (mins)': a.duration,
    'Candidates Assigned': a.candidatesAssigned
  }));

  // Extract unique jobs for filter
  const uniqueJobs = Array.from(new Set(assessments.map(a => a.jobTitle).filter(Boolean)));

  const handleFilterChange = (key: string, value: string) => {
    if (key === 'searchTerm') setSearchTerm(value);
    else if (key === 'jobId') setFilterVacancy(value);
    else if (key === 'type') setFilterType(value);
    else if (key === 'status') setFilterStatus(value);
  };

  return (
    <div className="min-h-screen bg-gray-50/50">
      <title>Assessments | Hyrme Admin</title>

      {/* Premium Header */}
      <div className="bg-white border-b border-border/40 pb-8 pt-6 px-6 md:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-3xl font-bold tracking-tight text-foreground bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600">
                Assessments
              </h1>
              <p className="text-muted-foreground mt-1 text-lg">
                Manage and track candidate evaluations
              </p>
            </div>
            <div className="flex gap-3">
              <ExportButton
                title="Report"
                fetchData={async () => exportData}
                fileName={`Assessments_${new Date().toISOString().split('T')[0]}`}
              />
              <Button
                onClick={() => navigate('/admin/assessments/create')}
                className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-md hover:shadow-lg transition-all"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Assessment
              </Button>
            </div>
          </div>

          {/* Filters */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search assessments..."
                value={searchTerm}
                onChange={(e) => handleFilterChange('searchTerm', e.target.value)}
                className="pl-10 bg-gray-50 border-gray-200 focus:bg-white transition-colors"
              />
            </div>

            <Select value={filterVacancy} onValueChange={(val) => handleFilterChange('jobId', val)}>
              <SelectTrigger className="bg-gray-50 border-gray-200">
                <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Filter by Job" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Jobs</SelectItem>
                {uniqueJobs.map(job => (
                  <SelectItem key={job} value={job}>{job}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={filterType} onValueChange={(val) => handleFilterChange('type', val)}>
              <SelectTrigger className="bg-gray-50 border-gray-200">
                <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Filter by Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="Technical">Technical</SelectItem>
                <SelectItem value="Behavioral">Behavioral</SelectItem>
                <SelectItem value="Cultural">Cultural</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterStatus} onValueChange={(val) => handleFilterChange('status', val)}>
              <SelectTrigger className="bg-gray-50 border-gray-200">
                <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
                <SelectValue placeholder="Filter by Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Active">Active</SelectItem>
                <SelectItem value="Draft">Draft</SelectItem>
                <SelectItem value="Archived">Archived</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-6 py-8">
        {loading ? (
          <div className="flex flex-col items-center justify-center py-24 text-center">
            <Button variant="ghost" className="h-10 w-10 animate-spin text-primary mb-4 p-0 pointer-events-none">
              <Clock className="h-8 w-8" />
            </Button>
            <h3 className="text-lg font-medium text-foreground">Loading assessments...</h3>
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredAssessments.length === 0 ? (
              <div className="text-center py-16 bg-white rounded-xl border border-dashed border-gray-300">
                <Archive className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                <h3 className="text-lg font-medium text-foreground">No assessments found</h3>
                <p className="text-muted-foreground max-w-sm mx-auto mt-2">
                  No assessments match your filters. Try adjusting your search or create a new one.
                </p>
              </div>
            ) : (
              filteredAssessments.map((assessment) => (
                <Card key={assessment.id} className="hover:shadow-md transition-all duration-200 border-border/60 hover:border-primary/30 group">
                  <div className="p-6 flex flex-col md:flex-row md:items-center gap-6">
                    <div className="flex-1">
                      <div className="flex items-start justify-between md:justify-start gap-4 mb-2">
                        <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                          {assessment.title}
                        </h3>
                        <Badge variant={assessment.status === 'Active' ? 'default' : 'secondary'} className="capitalize">
                          {assessment.status}
                        </Badge>
                      </div>

                      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground mt-2">
                        <div className="flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5" />
                          {assessment.jobTitle}
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Clock className="h-3.5 w-3.5" />
                          {assessment.duration} mins
                        </div>
                        <div className="flex items-center gap-1.5">
                          <Users className="h-3.5 w-3.5" />
                          {assessment.candidatesAssigned} Assigned
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 pt-4 md:pt-0 border-t md:border-t-0 border-border/50 shrink-0">
                      <Button variant="ghost" size="sm" onClick={() => navigate(`/admin/assessments/${assessment.id}/view`)}>
                        <Eye className="h-4 w-4 mr-2" />
                        View
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => navigate(`/admin/assessments/${assessment.id}/edit`)}>
                        <Edit className="h-4 w-4 mr-2" />
                        Edit
                      </Button>
                      <Button variant="ghost" size="sm" onClick={() => navigate(`/admin/assessments/${assessment.id}/assign`)}>
                        <Users className="h-4 w-4 mr-2" />
                        Assign
                      </Button>
                    </div>
                  </div>
                </Card>
              ))
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default AssessmentsList;