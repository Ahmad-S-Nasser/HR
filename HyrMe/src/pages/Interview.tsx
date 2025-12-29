import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { interviewsApi } from '@/services/api/interviewsApi';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Separator } from '@/components/ui/separator';
import { Calendar, Clock, MapPin, Video, Users, FileText, Phone, Mail, CheckCircle, XCircle, RotateCcw, CalendarPlus, ExternalLink, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { format } from 'date-fns';

const Interview: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [interviewStatus, setInterviewStatus] = useState<'pending' | 'accepted' | 'declined'>('pending');

  // Fetch interview details
  const { data: response, isLoading, error } = useQuery({
    queryKey: ['interview', id],
    queryFn: () => interviewsApi.getInterview(id!),
    enabled: !!id
  });

  const interviewData = response?.data;

  // Respond to invitation mutation
  const respondMutation = useMutation({
    mutationFn: ({ response }: { response: 'Accept' | 'Decline' | 'Reschedule' }) =>
      interviewsApi.respondToInvitation(id!, response),
    onSuccess: (data, variables) => {
      queryClient.invalidateQueries({ queryKey: ['interview', id] });
      queryClient.invalidateQueries({ queryKey: ['myInterviews'] });

      if (variables.response === 'Accept') {
        setInterviewStatus('accepted');
        toast.success('Interview accepted! Calendar invitation will be sent to your email.');
      } else if (variables.response === 'Decline') {
        setInterviewStatus('declined');
        toast.info('Interview declined. The recruiter has been notified.');
      }
    },
    onError: () => {
      toast.error('Failed to respond to invitation. Please try again.');
    }
  });

  // Start interview mutation
  const startInterviewMutation = useMutation({
    mutationFn: () => interviewsApi.startInterview(id!),
    onSuccess: () => {
      navigate(`/interview/${id}/video`);
    },
    onError: () => {
      toast.error('Failed to start interview. Please try again.');
    }
  });

  const handleStatusChange = (status: 'accepted' | 'declined') => {
    respondMutation.mutate({ response: status === 'accepted' ? 'Accept' : 'Decline' });
  };

  const handleStartVideo = async () => {
    startInterviewMutation.mutate();
  };

  const getInterviewTypeIcon = (type?: string) => {
    switch (type?.toLowerCase()) {
      case 'online':
        return <Video className="w-5 h-5" />;
      case 'inperson':
        return <MapPin className="w-5 h-5" />;
      case 'phone':
        return <Phone className="w-5 h-5" />;
      default:
        return <Video className="w-5 h-5" />;
    }
  };

  const getInterviewTypeLabel = (type?: string) => {
    switch (type?.toLowerCase()) {
      case 'online':
        return 'Online Interview';
      case 'inperson':
        return 'In-Person Interview';
      case 'phone':
        return 'Phone Interview';
      default:
        return 'Interview';
    }
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  if (error || !interviewData) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <Alert variant="destructive" className="max-w-md">
          <AlertDescription>Interview not found or you don't have access to view it.</AlertDescription>
        </Alert>
      </div>
    );
  }

  const isScheduled = interviewData.status === 'Scheduled';
  const isInProgress = interviewData.status === 'InProgress';
  const isCompleted = interviewData.status === 'Completed';

  return (
    <div className="min-h-screen bg-background">
      {/* SEO Meta Tags */}
      <title>Interview Invitation - {interviewData.jobTitle} | {interviewData.title}</title>
      <meta
        name="description"
        content={`Interview scheduled for ${interviewData.jobTitle} position. Prepare for your ${interviewData.round} interview.`}
      />

      {/* Header */}
      <header className="bg-gradient-hero border-b border-border/50">
        <div className="max-w-7xl mx-auto px-6 py-12">
          <div className="text-center">
            <div className="inline-flex items-center gap-3 mb-4">
              <div className="w-12 h-12 rounded-2xl bg-primary-foreground/20 flex items-center justify-center">
                {getInterviewTypeIcon(interviewData.type)}
                <span className="text-primary-foreground"></span>
              </div>
              <Badge variant="secondary" className="bg-primary-foreground/20 text-primary-foreground border-primary-foreground/30">
                Interview Invitation
              </Badge>
            </div>
            <h1 className="text-3xl font-bold text-primary-foreground mb-2">
              {interviewData.jobTitle}
            </h1>
            <p className="text-xl text-primary-foreground/80">
              {interviewData.title}
            </p>
            <p className="text-lg text-primary-foreground/70 mt-2">
              {interviewData.round} Round
            </p>
          </div>
        </div>
      </header>

      {/* Status Alert */}
      {interviewStatus !== 'pending' && (
        <section className="max-w-7xl mx-auto px-6 py-4">
          <Alert className={`${interviewStatus === 'accepted' ? 'border-success/50 bg-success/10' : 'border-destructive/50 bg-destructive/10'}`}>
            {interviewStatus === 'accepted' ? (
              <CheckCircle className="h-4 w-4 text-success" />
            ) : (
              <XCircle className="h-4 w-4 text-destructive" />
            )}
            <AlertDescription className={interviewStatus === 'accepted' ? 'text-success' : 'text-destructive'}>
              {interviewStatus === 'accepted'
                ? 'Interview accepted! Calendar invitation has been sent to your email.'
                : 'Interview declined. The recruiter has been notified.'
              }
            </AlertDescription>
          </Alert>
        </section>
      )}

      {/* Interview Details */}
      <section className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Interview Info */}
          <div className="lg:col-span-2 space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center">
                    {getInterviewTypeIcon(interviewData.type)}
                  </div>
                  Interview Details
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Date & Time */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="flex items-center gap-3">
                    <Calendar className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-semibold text-foreground">
                        {format(new Date(interviewData.scheduledDate), 'PPP')}
                      </p>
                      <p className="text-sm text-muted-foreground">Interview Date</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Clock className="w-5 h-5 text-primary" />
                    <div>
                      <p className="font-semibold text-foreground">
                        {format(new Date(interviewData.scheduledDate), 'p')}
                      </p>
                      <p className="text-sm text-muted-foreground">{interviewData.duration} minutes</p>
                    </div>
                  </div>
                </div>

                <Separator />

                {/* Interview Type & Status */}
                <div>
                  <div className="flex items-center gap-3 mb-4">
                    <Badge variant="outline" className="flex items-center gap-2">
                      {getInterviewTypeIcon(interviewData.type)}
                      {getInterviewTypeLabel(interviewData.type)}
                    </Badge>
                    <Badge variant="secondary">
                      {interviewData.duration} minutes
                    </Badge>
                    <Badge className={
                      isCompleted ? 'bg-success' :
                        isInProgress ? 'bg-warning' :
                          'bg-primary'
                    }>
                      {interviewData.status}
                    </Badge>
                  </div>

                  {interviewData.type?.toLowerCase() === 'online' && (
                    <div className="bg-primary/5 p-4 rounded-lg border border-primary/20">
                      <p className="font-semibold text-foreground mb-2">Video Interview</p>
                      <p className="text-sm text-muted-foreground">
                        Click "Start Video Interview" when you're ready to begin. Make sure you're in a quiet environment with good lighting.
                      </p>
                    </div>
                  )}
                </div>

                <Separator />

                {/* Interviewers */}
                {interviewData.interviewers && interviewData.interviewers.length > 0 && (
                  <div>
                    <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                      <Users className="w-5 h-5" />
                      Interview Panel
                    </h3>
                    <div className="space-y-3">
                      {interviewData.interviewers.map((interviewer) => (
                        <div key={interviewer.email} className="flex items-center gap-3 p-3 rounded-lg bg-muted/30">
                          <div className="w-10 h-10 rounded-full bg-gradient-primary flex items-center justify-center">
                            <span className="text-primary-foreground font-semibold text-sm">
                              {interviewer.name.split(' ').map(n => n[0]).join('')}
                            </span>
                          </div>
                          <div>
                            <p className="font-semibold text-foreground">{interviewer.name}</p>
                            <p className="text-sm text-muted-foreground">{interviewer.role}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Preparation Guide */}
            {interviewData.preparationNotes && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-secondary/20 flex items-center justify-center">
                      <FileText className="w-5 h-5 text-secondary" />
                    </div>
                    Preparation Guide
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="prose prose-sm max-w-none">
                    <p className="text-muted-foreground whitespace-pre-wrap">{interviewData.preparationNotes}</p>
                  </div>

                  {interviewData.interviewGuideUrl && (
                    <>
                      <Separator className="my-4" />
                      <div>
                        <h4 className="font-semibold text-foreground mb-3">Interview Guide</h4>
                        <Button variant="outline" size="sm" asChild>
                          <a href={interviewData.interviewGuideUrl} target="_blank" rel="noopener noreferrer">
                            <FileText className="w-4 h-4 mr-2" />
                            Download Guide
                          </a>
                        </Button>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          {/* Actions Sidebar */}
          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Interview Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                {isScheduled && interviewStatus === 'pending' ? (
                  <>
                    <Button
                      className="w-full"
                      onClick={() => handleStatusChange('accepted')}
                      disabled={respondMutation.isPending}
                    >
                      {respondMutation.isPending ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <CheckCircle className="w-4 h-4 mr-2" />
                      )}
                      Accept Interview
                    </Button>
                    <Button
                      variant="outline"
                      className="w-full"
                      onClick={() => handleStatusChange('declined')}
                      disabled={respondMutation.isPending}
                    >
                      <XCircle className="w-4 h-4 mr-2" />
                      Decline Interview
                    </Button>
                    <Button variant="secondary" className="w-full">
                      <RotateCcw className="w-4 h-4 mr-2" />
                      Request Reschedule
                    </Button>
                  </>
                ) : (isScheduled && interviewStatus === 'accepted') || isInProgress ? (
                  <>
                    <Button
                      className="w-full"
                      onClick={handleStartVideo}
                      disabled={startInterviewMutation.isPending}
                    >
                      {startInterviewMutation.isPending ? (
                        <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      ) : (
                        <Video className="w-4 h-4 mr-2" />
                      )}
                      Start Video Interview
                    </Button>
                    <Button variant="outline" className="w-full">
                      <CalendarPlus className="w-4 h-4 mr-2" />
                      Add to Calendar
                    </Button>
                  </>
                ) : isCompleted ? (
                  <div className="text-center py-4">
                    <CheckCircle className="w-12 h-12 text-success mx-auto mb-2" />
                    <p className="font-semibold text-success">Interview Completed</p>
                    <p className="text-sm text-muted-foreground mt-1">Thank you for participating</p>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-muted-foreground">Interview {interviewData.status.toLowerCase()}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Support */}
            <Card>
              <CardHeader>
                <CardTitle>Need Help?</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <Mail className="w-4 h-4 mr-2" />
                  Contact Recruiter
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <Phone className="w-4 h-4 mr-2" />
                  Technical Support
                </Button>
                <Button variant="outline" size="sm" className="w-full justify-start">
                  <FileText className="w-4 h-4 mr-2" />
                  Interview FAQs
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Interview;