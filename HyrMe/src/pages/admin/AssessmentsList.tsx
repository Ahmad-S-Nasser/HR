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

  return (
    <div className="min-h-screen bg-background">
      <title>Assessments | Hyrme Admin</title>
      <meta name="description" content="Manage candidate assessments, create new tests, and track completion rates." />

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <header className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground">Assessments</h1>
              <p className="text-muted-foreground mt-2">Create and manage candidate assessments</p>
            </div>
            <div className="flex items-center gap-3">
              <ExportButton
                title="Assessments Report"
                data={exportData}
                fileName={`Assessments_${new Date().toISOString().split('T')[0]}`}
              />
              <Button
                onClick={() => navigate('/admin/assessments/create')}
                className="bg-gradient-primary"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create New Assessment
              </Button>
            </div>
          </div>

          {/* Filters & Search */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by assessment title or vacancy..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={filterVacancy} onValueChange={setFilterVacancy}>
              <SelectTrigger className="w-full md:w-[200px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by vacancy" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Vacancies</SelectItem>
                <SelectItem value="frontend">Frontend Developer</SelectItem>
                <SelectItem value="backend">Backend Developer</SelectItem>
                <SelectItem value="designer">UI/UX Designer</SelectItem>
                <SelectItem value="marketing">Marketing Manager</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Filter by type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="technical">Technical</SelectItem>
                <SelectItem value="behavioral">Behavioral</SelectItem>
                <SelectItem value="creative">Creative</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger className="w-full md:w-[150px]">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="active">Active</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </header>

        {/* Assessments Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {filteredAssessments.map((assessment) => (
            <Card key={assessment.id} className="hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg mb-2">{assessment.title}</CardTitle>
                    <p className="text-sm text-muted-foreground">{assessment.jobTitle}</p>
                  </div>
                  <div className="flex flex-col gap-2">
                    <Badge variant={getStatusVariant(assessment.status)}>
                      {assessment.status}
                    </Badge>
                    <Badge variant={getTypeVariant(assessment.type)}>
                      {assessment.type}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 mb-4">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Created by:</span>
                    <span className="font-medium">{assessment.createdBy}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Date Created:</span>
                    <span className="font-medium">{new Date(assessment.createdDate).toLocaleDateString()}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Duration:</span>
                    <span className="font-medium flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      {assessment.duration} mins
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Candidates Assigned:</span>
                    <span className="font-bold text-primary flex items-center gap-1">
                      <Users className="h-3 w-3" />
                      {assessment.candidatesAssigned}
                    </span>
                  </div>
                </div>

                {/* Actions */}
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`/admin/assessments/${assessment.id}/view`)}
                  >
                    <Eye className="h-4 w-4 mr-1" />
                    View
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`/admin/assessments/${assessment.id}/edit`)}
                  >
                    <Edit className="h-4 w-4 mr-1" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate(`/admin/assessments/${assessment.id}/assign`)}
                  >
                    <Users className="h-4 w-4 mr-1" />
                    Assign
                  </Button>
                  <Button variant="outline" size="sm">
                    <Archive className="h-4 w-4 mr-1" />
                    Archive
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {filteredAssessments.length === 0 && (
          <div className="text-center py-12">
            <div className="text-muted-foreground mb-4">
              No assessments found matching your criteria.
            </div>
            <Button
              onClick={() => navigate('/admin/assessments/create')}
              className="bg-gradient-primary"
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Assessment
            </Button>
          </div>
        )}
      </main>
    </div>
  );
};

export default AssessmentsList;