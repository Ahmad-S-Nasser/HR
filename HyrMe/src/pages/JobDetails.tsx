import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, MapPin, Calendar, Building, Users, Bookmark, Share2, Clock, Loader2, AlertCircle } from 'lucide-react';
import { jobsApi, JobVM, JobType, applicationsApi } from '@/services/api';
import { bookmarksApi } from '@/services/api/bookmarksApi';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import { CheckCircle2 } from 'lucide-react';


const JobDetails: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { isAuthenticated, hasRole } = useAuth();
  const [job, setJob] = useState<JobVM | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isApplying, setIsApplying] = useState(false);


  useEffect(() => {
    const fetchJob = async () => {
      if (!id) {
        setError('No job ID provided');
        setIsLoading(false);
        return;
      }

      try {
        setIsLoading(true);
        const result = await jobsApi.getJob(id);
        if (result.isSuccess && result.data) {
          setJob(result.data);
        } else {
          setError(result.errors?.join(', ') || 'Failed to load job details');
        }
      } catch (err) {
        console.error('Failed to fetch job:', err);
        setError('Failed to load job details');
      } finally {
        setIsLoading(false);
      }
    };

    fetchJob();
  }, [id]);

  const handleApply = async () => {
    if (!isAuthenticated) {
      toast.info("Please login to apply for this job.");
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    if (!id || !job) return;

    try {
      setIsApplying(true);
      const result = await applicationsApi.applyJob({ jobId: id });
      if (result.isSuccess) {
        toast.success('Your application has been submitted successfully!');
        // Update local state
        setJob({ ...job, isApplied: true });
      } else {
        toast.error(result.errors?.join(', ') || 'Failed to submit application');
      }
    } catch (err) {
      console.error('Apply error:', err);
      toast.error('An error occurred while submitting your application');
    } finally {
      setIsApplying(false);
    }
  };

  const handleShare = async () => {
    const url = window.location.href;
    const shareData = {
      title: job?.title || 'Job Opportunity',
      text: `Check out this ${job?.title} position!`,
      url: url,
    };

    if (navigator.share) {
      try {
        await navigator.share(shareData);
      } catch (err) {
        if (err instanceof Error && err.name !== 'AbortError') {
          console.error('Share failed:', err);
          copyToClipboard(url);
        }
      }
    } else {
      copyToClipboard(url);
    }
  };

  const copyToClipboard = async (text: string) => {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        toast.success('Link copied to clipboard!');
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
      toast.success('Link copied to clipboard!');
    } catch (err) {
      toast.error('Failed to copy link');
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
        <span className="ml-2">Loading job details...</span>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center">
        <AlertCircle className="h-12 w-12 text-destructive mb-4" />
        <div className="text-destructive mb-4">{error || 'Job not found'}</div>
        <Button onClick={() => navigate('/jobs')}>
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Job Listings
        </Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* SEO Meta Tags */}
      <title>{job.title} | Job Details</title>
      <meta
        name="description"
        content={job.aboutThisJob || `Join us as a ${job.title}. ${job.department} position.`}
      />

      {/* Header */}
      <header className="bg-gradient-hero border-b border-border/50">
        <div className="max-w-7xl mx-auto px-6 py-8">
          <div className="flex items-center gap-4 mb-6">
            <Button
              variant="ghost"
              size="sm"
              className="text-primary-foreground hover:bg-white/10"
              onClick={() => navigate('/jobs')}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Jobs
            </Button>
          </div>

          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-12 h-12 rounded-xl bg-primary-foreground/20 flex items-center justify-center">
                  <Building className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <h1 className="text-3xl font-bold text-primary-foreground">{job.title}</h1>
                  <p className="text-xl text-primary-foreground/90">Company</p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-4 text-primary-foreground/80">
                {job.location && (
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4" />
                    <span>{job.location}</span>
                  </div>
                )}
                {job.createdDate && (
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>Posted {new Date(job.createdDate).toLocaleDateString()}</span>
                  </div>
                )}
                {getTypeName(job.jobType) && (
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>{getTypeName(job.jobType)}</span>
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                {hasRole('Admin') || hasRole('HR') ? (
                  <Button
                    variant="secondary"
                    size="lg"
                    disabled
                    className="opacity-70 cursor-not-allowed"
                  >
                    <Users className="w-4 h-4 mr-2" />
                    Viewing as Admin
                  </Button>
                ) : (
                  <Button
                    variant={job.isBookmarked ? "secondary" : "secondary"}
                    size="lg"
                    className={job.isBookmarked ? "bg-accent text-accent-foreground hover:bg-accent/90" : ""}
                    onClick={async () => {
                      if (isAuthenticated) {
                        if (id) {
                          try {
                            if (job.isBookmarked) {
                              toast.info('Job is already bookmarked.');
                            } else {
                              await bookmarksApi.createBookmark(id);
                              toast.success('Job saved to your bookmarks!');
                              setJob({ ...job, isBookmarked: true });
                            }
                          } catch (error) {
                            console.error('Bookmark error:', error);
                            toast.error('Failed to save bookmark.');
                          }
                        }
                      } else {
                        toast.info("Please login to save jobs.");
                        navigate('/login', { state: { from: location.pathname } });
                      }
                    }}
                  >
                    <Bookmark className={`w-4 h-4 mr-2 ${job.isBookmarked ? "fill-current" : ""}`} />
                    {job.isBookmarked ? "Saved" : "Save Job"}
                  </Button>
                )}

                <Button
                  variant="ghost"
                  size="lg"
                  className="text-primary-foreground border-primary-foreground/30 hover:bg-white/10"
                  onClick={handleShare}
                >
                  <Share2 className="w-4 h-4 mr-2" />
                  Share
                </Button>

                {hasRole('Admin') || hasRole('HR') ? (
                  <div className="flex items-center gap-2 px-6 py-3 bg-white/10 text-primary-foreground rounded-lg border border-white/20">
                    <span className="font-semibold">Read Only Mode</span>
                  </div>
                ) : (
                  job.isApplied ? (
                    <div className="flex items-center gap-2 px-4 py-2 bg-success/20 text-success-foreground rounded-lg border border-success/30">
                      <CheckCircle2 className="w-5 h-5" />
                      <span className="font-semibold">Applied</span>
                    </div>
                  ) : (
                    <Button
                      size="lg"
                      className="bg-primary-foreground text-primary hover:bg-primary-foreground/90"
                      disabled={isApplying}
                      onClick={handleApply}
                    >
                      {isApplying ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                      {isApplying ? 'Applying...' : 'Apply Now'}
                    </Button>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      </header >

      {/* Job Overview */}
      < section className="max-w-7xl mx-auto px-6 py-8" >
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {getTypeName(job.jobType) && (
            <Card className="text-center">
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground mb-1">Employment Type</p>
                <Badge variant="secondary">{getTypeName(job.jobType)}</Badge>
              </CardContent>
            </Card>
          )}
          {job.experienceRange && (
            <Card className="text-center">
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground mb-1">Experience</p>
                <Badge variant="secondary">{job.experienceRange}</Badge>
              </CardContent>
            </Card>
          )}
          {job.location && (
            <Card className="text-center">
              <CardContent className="p-4">
                <p className="text-sm text-muted-foreground mb-1">Company Location</p>
                <Badge variant="outline">{job.location}</Badge>
              </CardContent>
            </Card>
          )}
          <Card className="text-center">
            <CardContent className="p-4">
              <p className="text-sm text-muted-foreground mb-1">Status</p>
              <Badge variant={job.status === 'Published' ? 'default' : 'secondary'}>
                {job.status}
              </Badge>
            </CardContent>
          </Card>
        </div>

        {/* Job Details Tabs */}
        <Tabs defaultValue="about" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="about">About</TabsTrigger>
            <TabsTrigger value="responsibilities">Responsibilities</TabsTrigger>
            <TabsTrigger value="qualifications">Qualifications</TabsTrigger>
            <TabsTrigger value="benefits">Benefits</TabsTrigger>
          </TabsList>

          <TabsContent value="about">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                    <span className="text-sm font-bold text-primary">📝</span>
                  </div>
                  About This Job
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-muted-foreground whitespace-pre-line">
                  {job.aboutThisJob || 'No description available'}
                </p>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="responsibilities">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                    <span className="text-sm font-bold text-primary">🧩</span>
                  </div>
                  Key Responsibilities
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {job.responsibilities && job.responsibilities.length > 0 ? (
                  job.responsibilities.map((resp, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                      <p className="text-muted-foreground">{resp}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground">No responsibilities listed</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="qualifications">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-secondary/20 flex items-center justify-center">
                    <span className="text-sm font-bold text-secondary">📋</span>
                  </div>
                  Required Qualifications
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                {job.qualifications && job.qualifications.length > 0 ? (
                  job.qualifications.map((qual, index) => (
                    <div key={index} className="flex items-start gap-3">
                      <div className="w-2 h-2 rounded-full bg-success mt-2 flex-shrink-0" />
                      <p className="text-muted-foreground">{qual}</p>
                    </div>
                  ))
                ) : (
                  <p className="text-muted-foreground">No qualifications listed</p>
                )}
              </CardContent>
            </Card>
          </TabsContent>
          <TabsContent value="benefits">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-accent/20 flex items-center justify-center">
                    <span className="text-sm font-bold text-accent-foreground">🎁</span>
                  </div>
                  Benefits & Perks
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <h4 className="font-semibold text-foreground">Health & Wellness</h4>
                    <div className="space-y-2">
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                        <p className="text-muted-foreground">Comprehensive health insurance</p>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                        <p className="text-muted-foreground">Dental and vision coverage</p>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                        <p className="text-muted-foreground">Mental health support</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-semibold text-foreground">Work-Life Balance</h4>
                    <div className="space-y-2">
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                        <p className="text-muted-foreground">Flexible remote work options</p>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                        <p className="text-muted-foreground">Unlimited PTO policy</p>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                        <p className="text-muted-foreground">Flexible working hours</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-semibold text-foreground">Professional Growth</h4>
                    <div className="space-y-2">
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                        <p className="text-muted-foreground">$3,000 annual learning budget</p>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                        <p className="text-muted-foreground">Conference attendance support</p>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                        <p className="text-muted-foreground">Career mentorship program</p>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-semibold text-foreground">Financial</h4>
                    <div className="space-y-2">
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                        <p className="text-muted-foreground">Competitive salary ($120k - $160k)</p>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                        <p className="text-muted-foreground">Equity participation program</p>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-2 h-2 rounded-full bg-primary mt-2 flex-shrink-0" />
                        <p className="text-muted-foreground">401(k) with company matching</p>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>




        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-12">
          {!job.isApplied && !hasRole('Admin') && !hasRole('HR') && (
            <Button
              size="lg"
              className="flex-1 sm:flex-initial"
              disabled={isApplying}
              onClick={handleApply}
            >
              {isApplying ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
              {isApplying ? 'Applying...' : 'Apply for This Position'}
            </Button>
          )}
          {job.isApplied && (
            <div className="flex items-center gap-2 px-6 py-3 bg-success/20 text-success-foreground rounded-lg border border-success/30">
              <CheckCircle2 className="w-6 h-6" />
              <span className="text-lg font-semibold">You have applied for this position</span>
            </div>
          )}
          <Button variant="outline" size="lg" onClick={() => navigate('/jobs')}>
            Back to Job Listings
          </Button>
        </div>
      </section >
    </div >
  );
};

const getTypeName = (type: any) => {
  if (type === null || type === undefined || String(type) === 'undefined' || String(type) === 'null' || String(type) === '0') {
    return null;
  }
  switch (String(type)) {
    case '1': return 'Full-time';
    case '2': return 'Part-time';
    case '3': return 'Contract';
    case '4': return 'Internship';
    case '5': return 'Freelance';
    default: return String(type);
  }
};

export default JobDetails;