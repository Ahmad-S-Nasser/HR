import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import {
  Search,
  Filter,
  MapPin,
  Calendar,
  Briefcase,
  Building2,
  Clock,
  Heart,
  Share2,
  Eye,
  Loader2,
  AlertCircle
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import ApplicantLayout from '@/layouts/ApplicantLayout';
import PageHeader from '@/components/PageHeader';
import { jobsApi, bookmarksApi, JobListVM, JobStatus, applicationsApi } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';

const JobSearch: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [filterLocation, setFilterLocation] = useState('all');
  const [filterDepartment, setFilterDepartment] = useState('all');
  const [filterType, setFilterType] = useState('all');
  const [filterExperience, setFilterExperience] = useState('all');
  const [jobs, setJobs] = useState<JobListVM[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalJobs, setTotalJobs] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMorePages, setHasMorePages] = useState(false);
  const [sortBy, setSortBy] = useState('newest');
  const [applyingJobId, setApplyingJobId] = useState<string | null>(null);
  const { isAuthenticated } = useAuth();
  const pageSize = 50;

  // Safe clipboard copy
  const copyToClipboard = async (text: string) => {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        toast.success('Job link copied to clipboard!');
      } catch (err) {
        console.error('Failed to copy:', err);
        fallbackCopy(text);
      }
    } else {
      fallbackCopy(text);
    }
  };

  const handleFastApply = async (e: React.MouseEvent, jobId: string) => {
    e.stopPropagation();
    if (!isAuthenticated) {
      toast.info("Please login to apply for this job.");
      navigate('/login');
      return;
    }

    try {
      setApplyingJobId(jobId);
      const result = await applicationsApi.applyJob({ jobId });
      if (result.isSuccess) {
        toast.success('Application submitted successfully!');
        setJobs(currentJobs =>
          currentJobs.map(job =>
            job.id === jobId ? { ...job, isApplied: true, applicationStatus: 'Applied' } : job
          )
        );
      } else {
        toast.error(result.errors?.join(', ') || 'Failed to submit application');
      }
    } catch (error) {
      console.error("Apply error:", error);
      toast.error('An error occurred while applying');
    } finally {
      setApplyingJobId(null);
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
      toast.success('Job link copied to clipboard!');
    } catch (err) {
      console.error('Fallback copy failed:', err);
      toast.error('Failed to copy link');
    }
  };

  // Toggle bookmark handler
  const toggleBookmark = async (e: React.MouseEvent, jobId: string, isBookmarked: boolean) => {
    e.stopPropagation();
    try {
      if (isBookmarked) {
        await bookmarksApi.deleteBookmark(jobId);
        toast.success('Removed from favorites');
      } else {
        await bookmarksApi.createBookmark(jobId);
        toast.success('Job saved to favorites!');
      }

      setJobs(prevJobs => prevJobs.map(job =>
        job.id === jobId ? { ...job, isBookmarked: !isBookmarked } : job
      ));
    } catch (err) {
      console.error('Bookmark error:', err);
      toast.error('Failed to update bookmark');
    }
  };

  // Fetch jobs from backend
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setIsLoading(true);
        setError(null);
        setCurrentPage(1);

        const filters = [];
        if (filterLocation !== 'all') {
          filters.push({ propertyName: 'Location', values: [filterLocation], type: 4, operator: 2 });
        }
        if (filterDepartment !== 'all') {
          filters.push({ propertyName: 'Department', values: [filterDepartment], type: 4, operator: 2 });
        }
        if (filterType !== 'all') {
          const typeValues: Record<string, string> = { 'full-time': '1', 'part-time': '2', 'contract': '3', 'internship': '4', 'freelance': '5' };
          filters.push({ propertyName: 'JobType', values: [typeValues[filterType]], type: 1, operator: 2 });
        }
        if (filterExperience !== 'all') {
          if (filterExperience === 'entry') {
            filters.push({ propertyName: 'StartExperienceRange', values: ['2'], type: 6, operator: 2 });
          } else if (filterExperience === 'mid') {
            filters.push({ propertyName: 'StartExperienceRange', values: ['3', '5'], type: 3, operator: 1 });
          } else if (filterExperience === 'senior') {
            filters.push({ propertyName: 'StartExperienceRange', values: ['5'], type: 7, operator: 2 });
          }
        }

        // ADDED: Filter by Title Contains if searchTerm is present
        if (searchTerm) {
          filters.push({ propertyName: 'Title', values: [searchTerm], type: 4, operator: 2 });
        }

        const sorts = [];
        if (sortBy === 'newest') sorts.push({ propertyName: 'CreatedDate', direction: 2 });
        else if (sortBy === 'oldest') sorts.push({ propertyName: 'CreatedDate', direction: 1 });
        else if (sortBy === 'salary-high') sorts.push({ propertyName: 'Price', direction: 2 });
        else if (sortBy === 'salary-low') sorts.push({ propertyName: 'Price', direction: 1 });

        const result = await jobsApi.getJobs({
          pageNumber: 1,
          pageSize: pageSize,
          searchTerm: undefined, // Clear generic search term to rely on filters
          publishedOnly: true,
          excludeApplied: false,
          filters: filters.length > 0 ? filters : undefined,
          sorts: sorts.length > 0 ? sorts : undefined,
        });

        if (result.isSuccess && result.data) {
          setJobs(result.data.items);
          setTotalJobs(result.data.totalCount);
          setHasMorePages(result.data.hasNextPage);
        } else {
          setError(result.errors?.join(', ') || 'Failed to load jobs');
          toast.error('Failed to load jobs');
        }
      } catch (err) {
        console.error('Failed to fetch jobs:', err);
        setError('Failed to load jobs. Please try again later.');
        toast.error('Failed to load jobs');
      } finally {
        setIsLoading(false);
      }
    };

    fetchJobs();
  }, [searchTerm, filterLocation, filterDepartment, filterType, filterExperience, sortBy]);

  // Load more jobs
  const loadMoreJobs = async () => {
    if (isLoadingMore || !hasMorePages) return;

    try {
      setIsLoadingMore(true);
      const nextPage = currentPage + 1;

      const filters = [];
      if (filterLocation !== 'all') {
        filters.push({ propertyName: 'Location', values: [filterLocation], type: 4, operator: 2 });
      }
      if (filterDepartment !== 'all') {
        filters.push({ propertyName: 'Department', values: [filterDepartment], type: 4, operator: 2 });
      }
      if (filterType !== 'all') {
        const typeValues: Record<string, string> = { 'full-time': '1', 'part-time': '2', 'contract': '3', 'internship': '4', 'freelance': '5' };
        filters.push({ propertyName: 'JobType', values: [typeValues[filterType]], type: 1, operator: 2 });
      }
      if (filterExperience !== 'all') {
        if (filterExperience === 'entry') {
          filters.push({ propertyName: 'StartExperienceRange', values: ['2'], type: 6, operator: 2 });
        } else if (filterExperience === 'mid') {
          filters.push({ propertyName: 'StartExperienceRange', values: ['3', '5'], type: 3, operator: 1 });
        } else if (filterExperience === 'senior') {
          filters.push({ propertyName: 'StartExperienceRange', values: ['5'], type: 7, operator: 2 });
        }
      }

      // ADDED: Filter by Title Contains if searchTerm is present
      if (searchTerm) {
        filters.push({ propertyName: 'Title', values: [searchTerm], type: 4, operator: 2 });
      }

      const sorts = [];
      if (sortBy === 'newest') sorts.push({ propertyName: 'CreatedDate', direction: 2 });
      else if (sortBy === 'oldest') sorts.push({ propertyName: 'CreatedDate', direction: 1 });
      else if (sortBy === 'salary-high') sorts.push({ propertyName: 'Price', direction: 2 });
      else if (sortBy === 'salary-low') sorts.push({ propertyName: 'Price', direction: 1 });

      const result = await jobsApi.getJobs({
        pageNumber: nextPage,
        pageSize: pageSize,
        searchTerm: undefined, // Clear generic search term to rely on filters
        publishedOnly: true,
        excludeApplied: false,
        filters: filters.length > 0 ? filters : undefined,
        sorts: sorts.length > 0 ? sorts : undefined,
      });

      if (result.isSuccess && result.data) {
        setJobs(prevJobs => [...prevJobs, ...result.data!.items]);
        setCurrentPage(nextPage);
        setHasMorePages(result.data.hasNextPage);
      } else {
        toast.error('Failed to load more jobs');
      }
    } catch (err) {
      console.error('Failed to load more jobs:', err);
      toast.error('Failed to load more jobs');
    } finally {
      setIsLoadingMore(false);
    }
  };

  const getTypeColor = (type: any) => {
    const typeStr = typeof type === 'number' ? type.toString() : String(type).toLowerCase();
    switch (typeStr) {
      case '1':
      case 'full-time': return 'bg-primary text-primary-foreground';
      case '2':
      case 'part-time': return 'bg-secondary text-secondary-foreground';
      case '3':
      case 'contract': return 'bg-warning text-warning-foreground';
      case 'remote': return 'bg-success text-success-foreground';
      default: return 'bg-muted text-muted-foreground';
    }
  };

  const getTypeName = (type: any) => {
    switch (String(type)) {
      case '1': return 'Full-time';
      case '2': return 'Part-time';
      case '3': return 'Contract';
      case '4': return 'Internship';
      case '5': return 'Freelance';
      default: return String(type);
    }
  };

  const getDaysAgo = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const diffTime = Math.abs(today.getTime() - date.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    return diffDays === 1 ? '1 day ago' : `${diffDays} days ago`;
  };

  return (
    <ApplicantLayout>
      <title>Find Jobs | Hyrme Job Portal</title>
      <meta name="description" content="Discover your next career opportunity. Search and apply for jobs across various industries and experience levels." />

      <PageHeader
        title="Find Your Dream Job"
        description="Explore opportunities from top companies and take the next step in your career"
      />

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Search and Filters */}
        <div className="space-y-4">
          {/* Main Search */}
          <div className="relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-muted-foreground" />
            <Input
              placeholder="Search by job title, company, or skills..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-12 h-12 text-lg"
            />
          </div>

          {/* Filters */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Select value={filterLocation} onValueChange={setFilterLocation}>
              <SelectTrigger>
                <MapPin className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Location" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Locations</SelectItem>
                <SelectItem value="dubai">Dubai</SelectItem>
                <SelectItem value="abu dhabi">Abu Dhabi</SelectItem>
                <SelectItem value="sharjah">Sharjah</SelectItem>
                <SelectItem value="remote">Remote</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterDepartment} onValueChange={setFilterDepartment}>
              <SelectTrigger>
                <Building2 className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Department" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Departments</SelectItem>
                <SelectItem value="engineering">Engineering</SelectItem>
                <SelectItem value="design">Design</SelectItem>
                <SelectItem value="marketing">Marketing</SelectItem>
                <SelectItem value="product">Product</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterType} onValueChange={setFilterType}>
              <SelectTrigger>
                <Briefcase className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Job Type" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                <SelectItem value="full-time">Full-time</SelectItem>
                <SelectItem value="part-time">Part-time</SelectItem>
                <SelectItem value="contract">Contract</SelectItem>
              </SelectContent>
            </Select>

            <Select value={filterExperience} onValueChange={setFilterExperience}>
              <SelectTrigger>
                <Clock className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Experience" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="entry">Entry Level</SelectItem>
                <SelectItem value="mid">Mid Level</SelectItem>
                <SelectItem value="senior">Senior Level</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary mr-2" />
            <span className="text-muted-foreground">Loading jobs...</span>
          </div>
        )}

        {/* Error State */}
        {error && !isLoading && (
          <div className="flex flex-col items-center justify-center py-12">
            <AlertCircle className="h-12 w-12 text-destructive mb-4" />
            <div className="text-destructive mb-4">{error}</div>
            <Button onClick={() => window.location.reload()}>
              Try Again
            </Button>
          </div>
        )}

        {/* Job Listings */}
        {!isLoading && !error && (
          <>
            {/* Results Header */}
            <div className="flex items-center justify-between mb-6">
              <div>
                <p className="text-muted-foreground">
                  Showing <strong>{jobs.length}</strong> jobs
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">Sort by:</span>
                <Select value={sortBy} onValueChange={setSortBy}>
                  <SelectTrigger className="w-[140px]">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="newest">Newest First</SelectItem>
                    <SelectItem value="oldest">Oldest First</SelectItem>
                    <SelectItem value="salary-high">Highest Salary</SelectItem>
                    <SelectItem value="salary-low">Lowest Salary</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="space-y-6">
              {jobs.map((job) => (
                <Card key={job.id} className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex-1">
                        <div className="flex items-start justify-between mb-2">
                          <h3
                            className="text-xl font-semibold text-foreground hover:text-primary transition-colors cursor-pointer"
                            onClick={() => navigate(`/job/${job.id}`)}
                          >
                            {job.title}
                          </h3>
                          <div className="flex items-center gap-2">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => toggleBookmark(e, job.id, job.isBookmarked || false)}
                            >
                              <Heart className={`h-4 w-4 ${job.isBookmarked ? 'fill-current text-red-500' : ''}`} />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                copyToClipboard(`${window.location.origin}/job/${job.id}`);
                              }}
                            >
                              <Share2 className="h-4 w-4" />
                            </Button>
                          </div>
                        </div>

                        <div className="flex items-center gap-4 text-sm text-muted-foreground mb-3">
                          {job.department && (
                            <span className="flex items-center gap-1">
                              <Building2 className="h-4 w-4" />
                              {job.department}
                            </span>
                          )}
                          {job.location && (
                            <span className="flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              {job.location}
                            </span>
                          )}
                          {job.createdDate && (
                            <span className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              {getDaysAgo(job.createdDate)}
                            </span>
                          )}
                        </div>

                        <p className="text-muted-foreground mb-4 line-clamp-2">
                          {job.aboutThisJob || 'No description available'}
                        </p>

                        <div className="flex flex-wrap gap-2 mb-4">
                          <Badge className={getTypeColor(job.jobType)}>
                            {getTypeName(job.jobType)}
                          </Badge>
                          <Badge variant="outline">
                            {job.experienceRange || `${job.startExperienceRange}-${job.endExperienceRange} years`}
                          </Badge>
                          {job.department && (
                            <Badge variant="outline">
                              {job.department}
                            </Badge>
                          )}
                          {job.qualifications && job.qualifications.slice(0, 3).map((qual, index) => (
                            <Badge key={index} variant="secondary" className="text-xs">
                              {qual}
                            </Badge>
                          ))}
                          {job.qualifications && job.qualifications.length > 3 && (
                            <Badge variant="secondary" className="text-xs">
                              +{job.qualifications.length - 3} more
                            </Badge>
                          )}
                        </div>

                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-6">
                            {job.price && (
                              <div>
                                <p className="text-sm text-muted-foreground">Salary</p>
                                <p className="font-semibold text-primary">AED {job.price.toLocaleString()}</p>
                              </div>
                            )}
                            <div>
                              <p className="text-sm text-muted-foreground">Status</p>
                              <Badge variant={job.status === JobStatus.Published ? 'default' : 'secondary'}>
                                {job.status}
                              </Badge>
                            </div>
                          </div>

                          <div className="flex gap-3">
                            <Button
                              variant="outline"
                              onClick={() => navigate(`/job/${job.id}`)}
                            >
                              <Eye className="h-4 w-4 mr-2" />
                              View Details
                            </Button>
                            {job.isApplied ? (
                              <div className="flex items-center gap-2 px-4 py-2 bg-success/20 text-success-foreground rounded-lg border border-success/30">
                                <span className="font-semibold">{job.applicationStatus || 'Applied'}</span>
                              </div>
                            ) : (
                              <Button
                                className="bg-gradient-primary"
                                onClick={(e) => handleFastApply(e, job.id)}
                                disabled={applyingJobId === job.id}
                              >
                                {applyingJobId === job.id ? (
                                  <>Applying <Loader2 className="ml-2 w-4 h-4 animate-spin" /></>
                                ) : (
                                  'Apply Now'
                                )}
                              </Button>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {jobs.length === 0 && (
              <div className="text-center py-12">
                <div className="text-muted-foreground mb-4">
                  No jobs found matching your criteria.
                </div>
                <p className="text-sm text-muted-foreground mb-6">
                  Try adjusting your search terms or filters to see more results.
                </p>
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchTerm('');
                    setFilterLocation('all');
                    setFilterDepartment('all');
                    setFilterType('all');
                    setFilterExperience('all');
                  }}
                >
                  Clear All Filters
                </Button>
              </div>
            )}

            {/* Load More */}
            {jobs.length > 0 && hasMorePages && (
              <div className="text-center mt-12">
                <Button
                  variant="outline"
                  size="lg"
                  onClick={loadMoreJobs}
                  disabled={isLoadingMore}
                >
                  {isLoadingMore ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      Loading...
                    </>
                  ) : (
                    'Load More Jobs'
                  )}
                </Button>
              </div>
            )}
          </>
        )}
      </main>
    </ApplicantLayout>
  );
};

export default JobSearch;