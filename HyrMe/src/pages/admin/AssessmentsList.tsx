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

        {
    filteredAssessments.length === 0 && (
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
    )
  }
      </main >
    </div >
  );
};

export default AssessmentsList;