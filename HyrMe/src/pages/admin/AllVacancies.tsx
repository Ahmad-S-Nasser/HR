import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Plus, Search, Filter, Eye, Edit, Archive, Share, Loader2 } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { jobsApi, JobListVM, JobStatus } from '@/services/api';
import { toast } from 'sonner';
import { useDebounce } from '@/hooks/useDebounce';
import ExportButton from '@/components/ExportButton';
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationLink,
  PaginationNext,
  PaginationPrevious,
} from "@/components/ui/pagination";

const AllVacancies: React.FC = () => {
  const navigate = useNavigate();
  const { user, hasRole } = useAuth();
  const isManagement = hasRole('Admin') || hasRole('HR');
  const [searchTerm, setSearchTerm] = useState('');
  const debouncedSearchTerm = useDebounce(searchTerm, 500); // 500ms delay
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterDepartment, setFilterDepartment] = useState('all');
  const [vacancies, setVacancies] = useState<JobListVM[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const pageSize = 6;

  const copyToClipboard = async (text: string) => {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        toast.success('Vacancy link copied to clipboard!');
      } catch (err) {
        fallbackCopy(text);
      }
    } else {
      fallbackCopy(text);
    }
  };

  const fallbackCopy = (text: string) => {
    try {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      textArea.style.position = "fixed";
      textArea.style.left = "-9999px";
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      document.execCommand('copy');
      document.body.removeChild(textArea);
      toast.success('Vacancy link copied to clipboard!');
    } catch (err) {
      toast.error('Failed to copy link');
    }
  };

  // Fetch vacancies from API
  useEffect(() => {
    const fetchVacancies = async () => {
      try {
        setIsLoading(true);
        setError(null);
        // Create filters for specific property search
        const filters = [];
        if (debouncedSearchTerm) {
          filters.push({ propertyName: 'Title', values: [debouncedSearchTerm], type: 4, operator: 2 });
        }

        const result = await jobsApi.getJobs({
          pageNumber: currentPage,
          pageSize: pageSize,
          searchTerm: undefined, // Disable generic search
          filters: filters.length > 0 ? filters : undefined,
        });

        if (result.isSuccess && result.data) {
          setVacancies(result.data.items);
          setTotalPages(result.data.totalPages);
        } else {
          setError(result.errors?.join(', ') || 'Failed to load vacancies');
        }
      } catch (err) {
        setError('Failed to connect to server. Please check your connection.');
        console.error('Failed to fetch vacancies:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchVacancies();
  }, [debouncedSearchTerm, currentPage]);

  const getStatusLabel = (status: JobStatus): string => {
    console.log(status);
    switch (status) {
      case JobStatus.Pending: return 'Pending';
      case JobStatus.Published: return 'Published';
      case JobStatus.Created: return 'Created';
      case JobStatus.Closed: return 'Closed';
      case JobStatus.Archived: return 'Archived';
      default: return 'Unknown';
    }
  };

  const getStatusVariant = (status: JobStatus) => {
    switch (status) {
      case JobStatus.Published: return 'default';
      case JobStatus.Created: return 'secondary';
      case JobStatus.Pending: return 'secondary';
      case JobStatus.Closed: return 'outline';
      case JobStatus.Archived: return 'outline';
      default: return 'outline';
    }
  };

  const fetchAllVacanciesForExport = async () => {
    try {
      const filters = [];
      if (debouncedSearchTerm) {
        filters.push({ propertyName: 'Title', values: [debouncedSearchTerm], type: 4, operator: 2 });
      }

      const result = await jobsApi.getJobs({
        pageNumber: 1,
        pageSize: 1000,
        filters: filters.length > 0 ? filters : undefined,
      });

      if (result.isSuccess && result.data?.items) {
        return result.data.items.map(v => ({
          Title: v.title,
          Department: v.department || 'N/A',
          Manager: v.director || 'N/A',
          'Experience Range': v.experienceRange ? `${v.experienceRange} years` : 'N/A',
          Status: getStatusLabel(v.status),
          Created: v.createdDate ? new Date(v.createdDate).toLocaleDateString() : 'N/A'
        }));
      }
      return [];
    } catch (err) {
      console.error('Export fetch error:', err);
      toast.error('Failed to prepare vacancies for export');
      return [];
    }
  };

  const handleArchive = async (id: string) => {
    try {
      const result = await jobsApi.changeJobStatus({
        id,
        status: JobStatus.Archived,
      });

      if (result.isSuccess) {
        toast.success('Vacancy archived successfully');
        // Refresh the list
        setVacancies(prev => prev.map(v =>
          v.id === id ? { ...v, status: JobStatus.Archived } : v
        ));
      } else {
        toast.error(result.errors?.join(', ') || 'Failed to archive vacancy');
      }
    } catch (err) {
      toast.error('Failed to archive vacancy');
      console.error('Archive error:', err);
    }
  };

  const filteredVacancies = vacancies.filter(vacancy => {
    const statusLabel = getStatusLabel(vacancy.status).toLowerCase();
    const matchesStatus = filterStatus === 'all' || statusLabel === filterStatus;
    const matchesDepartment = filterDepartment === 'all' ||
      vacancy.department?.toLowerCase() === filterDepartment;

    return matchesStatus && matchesDepartment;
  });

  return (
    <div className="min-h-screen bg-background">
      <title>All Vacancies | Hyrme Admin</title>
      <meta name="description" content="Manage all job vacancies, create new positions, and track applications." />

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <header className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground">All Vacancies</h1>
              <p className="text-muted-foreground mt-2">Manage your job postings and track applications</p>
            </div>
            <div className="flex items-center gap-3">
              <ExportButton
                title="Vacancies Report"
                fetchData={fetchAllVacanciesForExport}
                fileName={`Vacancies_${new Date().toISOString().split('T')[0]}`}
              />
              {isManagement && (
                <Button
                  onClick={() => navigate('/admin/vacancies/create')}
                  className="bg-gradient-primary"
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Create New Vacancy
                </Button>
              )}
            </div>
          </div>

          {/* Filters & Search */}
          <div className="flex flex-col md:flex-row gap-4 mb-6">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search by job title..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="pl-10"
              />
            </div>
            <Select value={filterStatus} onValueChange={(val) => { setFilterStatus(val); setCurrentPage(1); }}>
              <SelectTrigger className="w-full md:w-[180px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="created">Created</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="published">Published</SelectItem>
                <SelectItem value="closed">Closed</SelectItem>
                <SelectItem value="archived">Archived</SelectItem>
              </SelectContent>
            </Select>
            <Select value={filterDepartment} onValueChange={(val) => { setFilterDepartment(val); setCurrentPage(1); }}>
              <SelectTrigger className="w-full md:w-[180px]">
                <SelectValue placeholder="Filter by department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                <SelectItem value="engineering">Engineering</SelectItem>
                <SelectItem value="design">Design</SelectItem>
                <SelectItem value="marketing">Marketing</SelectItem>
                <SelectItem value="sales">Sales</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </header>

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
            <span className="ml-2 text-muted-foreground">Loading vacancies...</span>
          </div>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <div className="text-center py-12">
            <div className="text-destructive mb-4">{error}</div>
            <Button onClick={() => window.location.reload()}>
              Try Again
            </Button>
          </div>
        )}

        {/* Vacancies Grid */}
        {!isLoading && !error && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {filteredVacancies.map((vacancy) => (
              <Card key={vacancy.id} className="hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg mb-1">{vacancy.title}</CardTitle>
                      <p className="text-sm text-muted-foreground">ID: {vacancy.id.substring(0, 8)}...</p>
                    </div>
                    <Badge variant={getStatusVariant(vacancy.status)}>
                      {getStatusLabel(vacancy.status)}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Department:</span>
                      <span className="font-medium">{vacancy.department || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Manager:</span>
                      <span className="font-medium">{vacancy.director || 'N/A'}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Experience:</span>
                      <span className="font-medium">{vacancy.experienceRange} years</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Created:</span>
                      <span className="font-medium">
                        {vacancy.createdDate
                          ? new Date(vacancy.createdDate).toLocaleDateString()
                          : 'N/A'}
                      </span>
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(`/admin/vacancies/${vacancy.id}`)}
                    >
                      <Eye className="h-4 w-4 mr-1" />
                      View
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => navigate(`/admin/vacancies/${vacancy.id}/edit`)}
                    >
                      <Edit className="h-4 w-4 mr-1" />
                      Edit
                    </Button>
                    {vacancy.status === JobStatus.Published && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => copyToClipboard(`${window.location.origin}/careers/${vacancy.id}`)}
                      >
                        <Share className="h-4 w-4 mr-1" />
                        Share
                      </Button>
                    )}
                    {vacancy.status !== JobStatus.Archived && (
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleArchive(vacancy.id)}
                      >
                        <Archive className="h-4 w-4 mr-1" />
                        Archive
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Pagination */}
        {!isLoading && !error && vacancies.length > 0 && totalPages > 1 && (
          <div className="mt-10">
            <Pagination>
              <PaginationContent>
                <PaginationItem>
                  <PaginationPrevious
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      if (currentPage > 1) setCurrentPage(currentPage - 1);
                    }}
                    className={currentPage === 1 ? "pointer-events-none opacity-50" : "cursor-pointer"}
                  />
                </PaginationItem>

                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => {
                  // Only show 5 pages or less
                  if (totalPages > 7) {
                    if (page === 1 || page === totalPages || (page >= currentPage - 1 && page <= currentPage + 1)) {
                      return (
                        <PaginationItem key={page}>
                          <PaginationLink
                            href="#"
                            isActive={currentPage === page}
                            onClick={(e) => {
                              e.preventDefault();
                              setCurrentPage(page);
                            }}
                            className="cursor-pointer"
                          >
                            {page}
                          </PaginationLink>
                        </PaginationItem>
                      );
                    } else if (page === currentPage - 2 || page === currentPage + 2) {
                      return (
                        <PaginationItem key={page}>
                          <PaginationEllipsis />
                        </PaginationItem>
                      );
                    }
                    return null;
                  }

                  return (
                    <PaginationItem key={page}>
                      <PaginationLink
                        href="#"
                        isActive={currentPage === page}
                        onClick={(e) => {
                          e.preventDefault();
                          setCurrentPage(page);
                        }}
                        className="cursor-pointer"
                      >
                        {page}
                      </PaginationLink>
                    </PaginationItem>
                  );
                })}

                <PaginationItem>
                  <PaginationNext
                    href="#"
                    onClick={(e) => {
                      e.preventDefault();
                      if (currentPage < totalPages) setCurrentPage(currentPage + 1);
                    }}
                    className={currentPage === totalPages ? "pointer-events-none opacity-50" : "cursor-pointer"}
                  />
                </PaginationItem>
              </PaginationContent>
            </Pagination>
          </div>
        )}

        {!isLoading && !error && filteredVacancies.length === 0 && (
          <div className="text-center py-12">
            <div className="text-muted-foreground mb-4">
              No vacancies found matching your criteria.
            </div>
            {isManagement && (
              <Button
                onClick={() => navigate('/admin/vacancies/create')}
                className="bg-gradient-primary"
              >
                <Plus className="h-4 w-4 mr-2" />
                Create Your First Vacancy
              </Button>
            )}
          </div>
        )}
      </main>
    </div>
  );
};

export default AllVacancies;