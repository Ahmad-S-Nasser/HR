import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Edit,
  Share,
  Archive,
  Users,
  Calendar,
  Building,
  User,
  Clock,
  ExternalLink,
  Copy,
  CheckCircle,
  X,
  Sparkles,
  Loader2,
  ArrowLeft,
  AlertCircle,
  Trophy,
  Brain,
  FileText
} from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { jobsApi, JobVM, JobStatus, CandidateDto } from '@/services/api';
import { candidatesApi } from '@/services/api/candidatesApi';
import { aiApi } from '@/services/api/aiApi';
import { toast } from 'sonner';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Progress } from '@/components/ui/progress';
import CandidateDetailsDialog from '@/components/CandidateDetailsDialog';
import ScheduleInterviewDialog from '@/components/ScheduleInterviewDialog';

const VacancyDetails: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const queryClient = useQueryClient();
  const [vacancy, setVacancy] = useState<JobVM | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isUpdatingStatus, setIsUpdatingStatus] = useState(false);

  // Process emails and analyze CVs mutation
  const startRankingMutation = useMutation({
    mutationFn: () => aiApi.processEmails(),
    onSuccess: (data) => {
      if (data.isSuccess) {
        const message = data.message ||
          `Email processing complete! ${data.jobsProcessed || 0} job(s) processed with ${data.candidatesAdded || 0} candidate(s) added.`;
        toast.success(message);
        // Refresh candidates tab data
        queryClient.invalidateQueries({ queryKey: ['candidates', id] });
      } else {
        toast.error(data.errors?.join(', ') || 'Failed to process emails and analyze CVs');
      }
    },
    onError: () => {
      toast.error('Failed to process emails. Please ensure the Python AI service is running.');
    }
  });

  // Fetch vacancy from API
  useEffect(() => {
    const fetchVacancy = async () => {
      if (!id) {
        setError('No vacancy ID provided');
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        setError(null);
        const result = await jobsApi.getJob(id);

        if (result.isSuccess && result.data) {
          setVacancy(result.data);
        } else {
          setError(result.errors?.join(', ') || 'Failed to load vacancy');
        }
      } catch (err) {
        setError('Failed to connect to server. Please check your connection.');
        console.error('Failed to fetch vacancy:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchVacancy();
  }, [id]);

  const getStatusLabel = (status: JobStatus): string => {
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

  const handleStatusChange = async (newStatus: JobStatus) => {
    if (!id || !vacancy) return;

    setIsUpdatingStatus(true);
    try {
      const result = await jobsApi.changeJobStatus({
        id,
        status: newStatus,
      });

      if (result.isSuccess) {
        setVacancy(prev => prev ? { ...prev, status: newStatus } : null);
        toast.success(`Vacancy ${getStatusLabel(newStatus).toLowerCase()}!`);
      } else {
        toast.error(result.errors?.join(', ') || 'Failed to update status');
      }
    } catch (err) {
      toast.error('Failed to update vacancy status');
      console.error('Status change error:', err);
    } finally {
      setIsUpdatingStatus(false);
    }
  };

  const copyToClipboard = (text: string) => {
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text)
        .then(() => toast.success('Link copied to clipboard!'))
        .catch(() => toast.error('Failed to copy link'));
    } else {
      // Fallback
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
        toast.success('Link copied to clipboard!');
      } catch (err) {
        toast.error('Failed to copy link');
      }
    }
  };

  const handleShare = async () => {
    if (!vacancy) return;
    const url = `${window.location.origin}/careers/${vacancy.id}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: vacancy.title,
          text: `Check out this ${vacancy.title} position!`,
          url: url,
        });
      } catch (err) {
        if (err instanceof Error && err.name !== 'AbortError') {
          copyToClipboard(url);
        }
      }
    } else {
      copyToClipboard(url);
    }
  };

  // Loading state
  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2 text-muted-foreground">Loading vacancy...</span>
      </div>
    );
  }

  // Error state
  if (error || !vacancy) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <div className="text-destructive mb-4">{error || 'Vacancy not found'}</div>
        <Button onClick={() => navigate('/admin/vacancies')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Vacancies
        </Button>
      </div>
    );
  }

  const vacancyLink = `${window.location.origin}/careers/${vacancy.id}`;

  return (
    <div className="min-h-screen bg-gray-50/50">
      <title>{vacancy.title} | Hyrme Admin</title>

      {/* Header */}
      <div className="bg-white border-b border-border/40 pb-8 pt-6 px-6 md:px-8">
        <div className="max-w-6xl mx-auto">

          <div className="flex items-center gap-2 mb-4">
            <Button variant="ghost" size="sm" className="pl-0 hover:pl-0 hover:bg-transparent text-muted-foreground hover:text-foreground transition-colors" onClick={() => navigate('/admin/vacancies')}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Vacancies
            </Button>
          </div>

          <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
            <div>
              <div className="flex items-center gap-3 mb-2 flex-wrap">
                <h1 className="text-3xl font-bold tracking-tight text-foreground bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600">
                  {vacancy.title}
                </h1>
                <Badge variant={getStatusVariant(vacancy.status)} className="h-6 px-2.5">
                  {getStatusLabel(vacancy.status)}
                </Badge>
              </div>
              <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2">
                <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-gray-100/50 border border-gray-200">
                  <Building className="h-3.5 w-3.5" />
                  {vacancy.department || 'No Department'}
                </span>
                <span className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-gray-100/50 border border-gray-200">
                  <User className="h-3.5 w-3.5" />
                  {vacancy.director || 'No Manager'}
                </span>
                <span className="flex items-center gap-1.5">
                  ID: <span className="font-mono text-xs">{vacancy.id.substring(0, 8)}...</span>
                </span>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <Button variant="outline" className="shadow-sm bg-white" onClick={() => navigate(`/admin/vacancies/${id}/edit`)}>
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>

              {/* Start CV Analysis Button */}
              {vacancy.status === JobStatus.Published && (
                <Button
                  variant="outline"
                  className="border-primary/20 text-primary hover:bg-primary/5 hover:text-primary"
                  onClick={() => startRankingMutation.mutate()}
                  disabled={startRankingMutation.isPending}
                >
                  {startRankingMutation.isPending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Brain className="h-4 w-4 mr-2" />
                  )}
                  {startRankingMutation.isPending ? 'Analyzing...' : 'Analyze CVs'}
                </Button>
              )}

              <Button variant="outline" className="shadow-sm bg-white" onClick={handleShare}>
                <Share className="h-4 w-4 mr-2" />
                Share
              </Button>

              {vacancy.status !== JobStatus.Published && vacancy.status !== JobStatus.Archived && (
                <Button
                  className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-md hover:shadow-lg transition-all"
                  onClick={() => handleStatusChange(JobStatus.Published)}
                  disabled={isUpdatingStatus}
                >
                  {isUpdatingStatus ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : null}
                  <CheckCircle className="h-4 w-4 mr-2" />
                  Publish Now
                </Button>
              )}

              {vacancy.status !== JobStatus.Archived && (
                <Button
                  variant="ghost"
                  className="text-muted-foreground hover:text-destructive hover:bg-destructive/5"
                  onClick={() => handleStatusChange(JobStatus.Archived)}
                  disabled={isUpdatingStatus}
                >
                  <Archive className="h-4 w-4 mr-2" />
                  Archive
                </Button>
              )}
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-6xl mx-auto px-6 py-8">
        <Tabs defaultValue="overview" className="space-y-8">
          <TabsList className="w-full justify-start border-b border-border/40 rounded-none bg-transparent h-auto p-0 space-x-6">
            <TabsTrigger
              value="overview"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-2 py-3 text-muted-foreground data-[state=active]:text-foreground font-medium transition-all"
            >
              Overview
            </TabsTrigger>
            <TabsTrigger
              value="description"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-2 py-3 text-muted-foreground data-[state=active]:text-foreground font-medium transition-all"
            >
              Job Description
            </TabsTrigger>
            <TabsTrigger
              value="candidates"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-2 py-3 text-muted-foreground data-[state=active]:text-foreground font-medium transition-all"
            >
              Candidates
            </TabsTrigger>
            <TabsTrigger
              value="publishing"
              className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none px-2 py-3 text-muted-foreground data-[state=active]:text-foreground font-medium transition-all"
            >
              Publishing Info
            </TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6 animate-in fade-in-50 duration-500 slide-in-from-bottom-2">
            <Card className="border-border/60 shadow-sm">
              <CardHeader className="pb-4">
                <CardTitle className="flex items-center gap-2 text-lg">
                  <FileText className="h-5 w-5 text-primary" />
                  Vacancy Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-6">
                    <div className="flex items-start gap-4 p-4 rounded-lg bg-gray-50/50 border border-border/50">
                      <div className="p-2 bg-white rounded-md shadow-sm text-primary">
                        <Building className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground mb-1">Department</p>
                        <p className="text-base font-semibold text-foreground">{vacancy.department || 'N/A'}</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4 p-4 rounded-lg bg-gray-50/50 border border-border/50">
                      <div className="p-2 bg-white rounded-md shadow-sm text-primary">
                        <User className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground mb-1">Hiring Manager</p>
                        <p className="text-base font-semibold text-foreground">{vacancy.director || 'N/A'}</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-6">
                    <div className="flex items-start gap-4 p-4 rounded-lg bg-gray-50/50 border border-border/50">
                      <div className="p-2 bg-white rounded-md shadow-sm text-primary">
                        <Clock className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground mb-1">Experience Required</p>
                        <p className="text-base font-semibold text-foreground">{vacancy.experienceRange} years</p>
                      </div>
                    </div>
                    <div className="flex items-start gap-4 p-4 rounded-lg bg-gray-50/50 border border-border/50">
                      <div className="p-2 bg-white rounded-md shadow-sm text-primary">
                        <Calendar className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground mb-1">Date Created</p>
                        <p className="text-base font-semibold text-foreground">
                          {vacancy.createdDate
                            ? new Date(vacancy.createdDate).toLocaleDateString(undefined, { dateStyle: 'long' })
                            : 'N/A'}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>

                {vacancy.additionalInfo && (
                  <>
                    <Separator className="my-6" />
                    <div>
                      <h4 className="text-sm font-medium text-gray-900 mb-3 flex items-center gap-2">
                        <Brain className="w-4 h-4 text-primary" />
                        Internal Notes
                      </h4>
                      <div className="text-sm bg-yellow-50/50 border border-yellow-100 p-4 rounded-lg text-yellow-900 leading-relaxed">
                        {vacancy.additionalInfo}
                      </div>
                    </div>
                  </>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Job Description Tab */}
          <TabsContent value="description" className="space-y-6 animate-in fade-in-50 duration-500 slide-in-from-bottom-2">
            <Card className="border-border/60 shadow-sm">
              <CardHeader className="flex flex-row items-center justify-between pb-6 border-b border-border/40">
                <div>
                  <CardTitle className="text-xl">Job Description</CardTitle>
                  <CardDescription className="mt-1">Content visible to applicants</CardDescription>
                </div>
                <Button variant="outline" size="sm" className="bg-white">
                  <Sparkles className="h-4 w-4 mr-2 text-purple-600" />
                  Regenerate with AI
                </Button>
              </CardHeader>
              <CardContent className="space-y-8 pt-6">

                <div className="prose prose-sm max-w-none">
                  <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                    <div className="w-1.5 h-6 bg-primary rounded-full" />
                    About This Job
                  </h3>
                  <div className="bg-gray-50/80 p-5 rounded-xl border border-border/50 text-foreground leading-relaxed">
                    <p className="whitespace-pre-line">
                      {vacancy.aboutThisJob || 'No description available'}
                    </p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                      <div className="w-1.5 h-6 bg-blue-500 rounded-full" />
                      Responsibilities
                    </h3>
                    <div className="bg-gray-50/80 p-5 rounded-xl border border-border/50 h-full">
                      {vacancy.responsibilities && vacancy.responsibilities.length > 0 ? (
                        <ul className="space-y-3">
                          {vacancy.responsibilities.map((item, index) => (
                            <li key={index} className="flex gap-3 text-sm">
                              <span className="text-blue-500 font-bold">•</span>
                              <span className="text-foreground">{item}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-sm text-muted-foreground">No responsibilities listed</p>
                      )}
                    </div>
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-foreground mb-3 flex items-center gap-2">
                      <div className="w-1.5 h-6 bg-green-500 rounded-full" />
                      Qualifications
                    </h3>
                    <div className="bg-gray-50/80 p-5 rounded-xl border border-border/50 h-full">
                      {vacancy.qualifications && vacancy.qualifications.length > 0 ? (
                        <ul className="space-y-3">
                          {vacancy.qualifications.map((item, index) => (
                            <li key={index} className="flex gap-3 text-sm">
                              <span className="text-green-500 font-bold">•</span>
                              <span className="text-foreground">{item}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-sm text-muted-foreground">No qualifications listed</p>
                      )}
                    </div>
                  </div>
                </div>

              </CardContent>
            </Card>
          </TabsContent>

          {/* Candidates Tab */}
          <TabsContent value="candidates" className="animate-in fade-in-50 duration-500 slide-in-from-bottom-2">
            <CandidatesTabContent jobId={vacancy.id} />
          </TabsContent>

          {/* Publishing Info Tab */}
          <TabsContent value="publishing" className="space-y-6 animate-in fade-in-50 duration-500 slide-in-from-bottom-2">
            <Card className="border-border/60 shadow-sm">
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className={`p-2 rounded-full ${vacancy.status === JobStatus.Published ? 'bg-green-100' : 'bg-gray-100'}`}>
                    {vacancy.status === JobStatus.Published ? (
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    ) : (
                      <X className="h-5 w-5 text-gray-500" />
                    )}
                  </div>
                  Publishing Status
                </CardTitle>
                <CardDescription className="ml-12">
                  {vacancy.status === JobStatus.Published
                    ? 'This vacancy is currently published and accepting applications from all sources.'
                    : 'This vacancy is not visible to candidates yet.'}
                </CardDescription>
              </CardHeader>
              <CardContent className="pt-0 ml-12">
                <div className="space-y-6 mt-4">
                  <div className="flex items-center justify-between p-4 bg-gray-50 border border-border/60 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="bg-white p-2 rounded-md shadow-sm border border-border/40">
                        <Building className="h-5 w-5 text-gray-500" />
                      </div>
                      <span className="font-medium text-foreground">Careers Page Status</span>
                    </div>

                    <div className="flex items-center gap-2">
                      {vacancy.status === JobStatus.Published ? (
                        <Badge className="bg-green-50 text-green-700 hover:bg-green-100 border-green-200 pl-1.5 pr-2.5 py-1">
                          <CheckCircle className="h-3.5 w-3.5 mr-1.5" />
                          Live
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="bg-white pl-1.5 pr-2.5 py-1">
                          <X className="h-3.5 w-3.5 mr-1.5 text-muted-foreground" />
                          Not Live
                        </Badge>
                      )}
                    </div>
                  </div>

                  {vacancy.status === JobStatus.Published && (
                    <div className="space-y-3">
                      <label className="text-sm font-medium text-foreground">Public Application Link</label>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 bg-white border border-border/60 rounded-lg px-3 py-2 text-sm font-mono text-muted-foreground truncate shadow-sm">
                          {vacancyLink}
                        </div>
                        <Button variant="outline" size="icon" onClick={() => copyToClipboard(vacancyLink)} className="shrink-0 bg-white">
                          <Copy className="h-4 w-4" />
                        </Button>
                        <Button variant="outline" size="icon" onClick={() => window.open(vacancyLink, '_blank')} className="shrink-0 bg-white">
                          <ExternalLink className="h-4 w-4" />
                        </Button>
                      </div>
                      <p className="text-xs text-muted-foreground">Share this link directly with candidates or post it to job boards.</p>
                    </div>
                  )}
                </div>

                {vacancy.status !== JobStatus.Published && vacancy.status !== JobStatus.Archived && (
                  <div className="mt-8 pt-6 border-t border-border/50">
                    <Button
                      className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-md w-full sm:w-auto"
                      onClick={() => handleStatusChange(JobStatus.Published)}
                      disabled={isUpdatingStatus}
                    >
                      {isUpdatingStatus ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <CheckCircle className="h-4 w-4 mr-2" />}
                      Publish Vacancy Now
                    </Button>
                    <p className="text-xs text-muted-foreground mt-2">This will make the vacancy visible on your careers page immediately.</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

// Candidates Tab Component
const CandidatesTabContent: React.FC<{ jobId: string }> = ({ jobId }) => {
  const { data, isLoading, error } = useQuery({
    queryKey: ['candidates', jobId],
    queryFn: async () => {
      const result = await candidatesApi.getCandidates({ jobId, pageNumber: 1, pageSize: 100 });
      return result;
    },
    enabled: !!jobId
  });

  // Get job details for passing to candidates
  const { data: jobData } = useQuery({
    queryKey: ['job', jobId],
    queryFn: async () => {
      const result = await jobsApi.getJob(jobId);
      return result;
    },
    enabled: !!jobId
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2 text-muted-foreground">Loading candidates...</span>
      </div>
    );
  }

  if (error || !data?.isSuccess) {
    return (
      <Card className="border-destructive">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-destructive">
            <AlertCircle className="h-5 w-5" />
            Error Loading Candidates
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">
            {data?.errors?.[0] || 'Failed to load candidates. Please try again.'}
          </p>
        </CardContent>
      </Card>
    );
  }

  const candidates = data.data?.items || [];
  const topCandidates = candidates.filter((c: CandidateDto) => c.isTopThree);
  const otherCandidates = candidates.filter((c: CandidateDto) => !c.isTopThree);
  const jobTitle = jobData?.data?.title || 'Position';

  if (candidates.length === 0) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>No Candidates Yet</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground mb-4">
            No candidates have applied or been analyzed for this position yet.
          </p>
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
            <p className="text-sm text-blue-900">
              <strong>💡 Next Steps:</strong><br />
              1. Share the job posting link from the Publishing tab<br />
              2. Wait for candidates to send CVs to the job email<br />
              3. Trigger AI analysis from the Admin Dashboard<br />
              4. Results will appear here automatically
            </p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary Stats */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Candidate Analysis Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center p-4 border rounded-lg">
              <div className="text-3xl font-bold text-foreground">{candidates.length}</div>
              <div className="text-sm text-muted-foreground">Total Analyzed</div>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <div className="text-3xl font-bold text-yellow-600">{topCandidates.length}</div>
              <div className="text-sm text-muted-foreground">Top 3</div>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <div className="text-3xl font-bold text-green-600">
                {candidates.filter((c: CandidateDto) => parseFloat(c.match?.replace('%', '') || '0') >= 75).length}
              </div>
              <div className="text-sm text-muted-foreground">Strong Match (&gt;75%)</div>
            </div>
            <div className="text-center p-4 border rounded-lg">
              <div className="text-3xl font-bold text-primary">
                {Math.round(candidates.reduce((sum: number, c: CandidateDto) => sum + c.rating, 0) / candidates.length)}
              </div>
              <div className="text-sm text-muted-foreground">Avg Rating</div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Top Candidates Section */}
      {topCandidates.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Trophy className="h-5 w-5 text-yellow-600" />
            Top 3 Candidates
          </h2>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {topCandidates.map((candidate: CandidateDto) => (
              <CandidateCardSimple
                key={candidate.id}
                candidate={candidate}
                jobId={jobId}
                jobTitle={jobTitle}
              />
            ))}
          </div>
        </div>
      )}

      {/* All Candidates Section */}
      <div>
        <h2 className="text-xl font-semibold mb-4">
          {topCandidates.length > 0 ? 'Other Candidates' : 'All Candidates'}
        </h2>
        <div className="grid md:grid-cols-2 gap-4">
          {otherCandidates.map((candidate: CandidateDto) => (
            <CandidateCardSimple
              key={candidate.id}
              candidate={candidate}
              jobId={jobId}
              jobTitle={jobTitle}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

// Simple Candidate Card for Admin View
const CandidateCardSimple: React.FC<{
  candidate: CandidateDto;
  jobId: string;
  jobTitle: string;
}> = ({ candidate, jobId, jobTitle }) => {
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [showScheduleDialog, setShowScheduleDialog] = useState(false);

  const getMatchColor = (match: string) => {
    const matchValue = parseFloat(match.replace('%', ''));
    if (matchValue >= 90) return 'text-green-600 bg-green-50 border-green-200';
    if (matchValue >= 75) return 'text-blue-600 bg-blue-50 border-blue-200';
    if (matchValue >= 60) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
    return 'text-red-600 bg-red-50 border-red-200';
  };

  const matchValue = parseFloat(candidate.match.replace('%', ''));

  return (
    <>
      <Card className="hover:shadow-md transition-shadow">
        {candidate.isTopThree && (
          <div className="bg-gradient-to-r from-yellow-400 to-amber-500 px-4 py-2">
            <div className="flex items-center gap-2 text-white text-sm font-semibold">
              <Trophy className="h-4 w-4" />
              Top 3 Candidate
            </div>
          </div>
        )}

        <CardHeader className={candidate.isTopThree ? 'pt-3' : ''}>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <h3 className="text-lg font-semibold mb-1">{candidate.name}</h3>
              <Badge className={getMatchColor(candidate.match)}>
                {candidate.match} Match
              </Badge>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-primary">
                {candidate.rating}
                <span className="text-sm text-muted-foreground">/100</span>
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          <div className="mb-3">
            <Progress value={matchValue} className="h-2" />
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={() => setShowDetailsDialog(true)}
            >
              View Details
            </Button>
            <Button
              size="sm"
              className="flex-1 bg-gradient-primary"
              onClick={() => setShowScheduleDialog(true)}
            >
              Schedule Interview
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Dialogs */}
      <CandidateDetailsDialog
        open={showDetailsDialog}
        onOpenChange={setShowDetailsDialog}
        candidateId={candidate.id}
        onScheduleInterview={() => setShowScheduleDialog(true)}
      />

      <ScheduleInterviewDialog
        open={showScheduleDialog}
        onOpenChange={setShowScheduleDialog}
        candidateId={candidate.id}
        candidateName={candidate.name}
        jobId={jobId}
        jobTitle={jobTitle}
      />
    </>
  );
};

export default VacancyDetails;