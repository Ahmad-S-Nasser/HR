import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { interviewsApi } from '@/services/api/interviewsApi';
import { InterviewVM, InterviewStatus } from '@/services/api/types';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { format } from 'date-fns';
import {
    Calendar,
    Clock,
    Video,
    MapPin,
    Phone,
    User,
    Briefcase,
    FileText,
    CheckCircle,
    Edit,
    ArrowLeft,
    BarChart3
} from 'lucide-react';

const InterviewDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const { toast } = useToast();
    const [interview, setInterview] = useState<InterviewVM | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (id) {
            fetchInterview(id);
        }
    }, [id]);

    const fetchInterview = async (interviewId: string) => {
        try {
            setLoading(true);
            const result = await interviewsApi.getInterview(interviewId);
            if (result.isSuccess && result.data) {
                setInterview(result.data);
            } else {
                toast({
                    title: "Error",
                    description: "Failed to fetch interview details",
                    variant: "destructive"
                });
                navigate('/admin/interviews');
            }
        } catch (error) {
            console.error("Error fetching interview:", error);
            toast({
                title: "Error",
                description: "An unexpected error occurred",
                variant: "destructive"
            });
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'Scheduled': return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Scheduled</Badge>;
            case 'InProgress': return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">In Progress</Badge>;
            case 'Completed': return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Completed</Badge>;
            case 'Cancelled': return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">Cancelled</Badge>;
            default: return <Badge variant="outline">{status}</Badge>;
        }
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'Online': return <Video className="h-4 w-4" />;
            case 'InPerson': return <MapPin className="h-4 w-4" />;
            case 'Phone': return <Phone className="h-4 w-4" />;
            default: return <Video className="h-4 w-4" />;
        }
    };

    if (loading) {
        return (
            <div className="p-8 space-y-8 bg-gray-50/50 min-h-screen">
                <div className="flex items-center gap-4">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <Skeleton className="h-8 w-64" />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Skeleton className="h-64 md:col-span-2" />
                    <Skeleton className="h-64" />
                </div>
            </div>
        );
    }

    if (!interview) return null;

    return (
        <div className="p-8 space-y-8 bg-gray-50/50 min-h-screen">
            {/* Header */}
            <div className="flex justify-between items-start">
                <div className="space-y-1">
                    <div className="flex items-center gap-2">
                        <Button variant="ghost" size="icon" onClick={() => navigate('/admin/interviews')}>
                            <ArrowLeft className="h-4 w-4" />
                        </Button>
                        <h1 className="text-3xl font-bold tracking-tight text-gray-900">{interview.title}</h1>
                        {getStatusBadge(interview.status)}
                    </div>
                    <div className="flex items-center gap-4 text-muted-foreground ml-10">
                        <div className="flex items-center gap-1">
                            <Briefcase className="h-4 w-4" />
                            <span>{interview.jobTitle}</span>
                        </div>
                        <div className="flex items-center gap-1">
                            <User className="h-4 w-4" />
                            <span>{interview.candidateName}</span>
                        </div>
                    </div>
                </div>
                <div className="flex gap-2">
                    <Button variant="outline" onClick={() => navigate(`/admin/interviews/${interview.id}/analytics`)}>
                        <BarChart3 className="mr-2 h-4 w-4" /> View Live Analytics
                    </Button>
                    <Button onClick={() => navigate(`/admin/interviews/${interview.id}/edit`)}>
                        <Edit className="mr-2 h-4 w-4" /> Edit Interview
                    </Button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Main Content */}
                <div className="md:col-span-2 space-y-6">
                    {/* Schedule & Type */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Schedule & Format</CardTitle>
                        </CardHeader>
                        <CardContent className="grid grid-cols-2 gap-4">
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-muted-foreground">Date & Time</label>
                                <div className="flex items-center gap-2">
                                    <Calendar className="h-4 w-4 text-gray-500" />
                                    <span>{format(new Date(interview.scheduledDate), 'EEEE, MMMM d, yyyy')}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Clock className="h-4 w-4 text-gray-500" />
                                    <span>{format(new Date(interview.scheduledDate), 'h:mm a')} ({interview.duration} minutes)</span>
                                </div>
                            </div>
                            <div className="space-y-1">
                                <label className="text-sm font-medium text-muted-foreground">Format</label>
                                <div className="flex items-center gap-2">
                                    {getTypeIcon(interview.type)}
                                    <span>{interview.type}</span>
                                </div>
                                <div className="flex items-center gap-2">
                                    <Badge variant="secondary">{interview.round} Round</Badge>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Questions */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Interview Questions ({interview.questions.length})</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {interview.questions.map((q, index) => (
                                    <div key={index} className="p-4 bg-muted/30 rounded-lg border">
                                        <div className="flex justify-between items-start mb-2">
                                            <span className="font-medium">Question {index + 1}</span>
                                            <Badge variant="outline">{q.difficultyLevel}</Badge>
                                        </div>
                                        <p className="text-gray-700">{q.questionText}</p>
                                        <div className="mt-2 text-xs text-muted-foreground">
                                            Type: {q.questionType}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>
                </div>

                {/* Sidebar */}
                <div className="space-y-6">
                    {/* Interviewers */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Interviewers</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-4">
                                {interview.interviewers.map((interviewer, index) => (
                                    <div key={index} className="flex items-center gap-3">
                                        <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center text-primary font-medium">
                                            {interviewer.name.charAt(0)}
                                        </div>
                                        <div>
                                            <div className="font-medium">{interviewer.name}</div>
                                            <div className="text-xs text-muted-foreground">{interviewer.role}</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Additional Info */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Additional Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            {interview.preparationNotes && (
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Preparation Notes</label>
                                    <p className="text-sm mt-1">{interview.preparationNotes}</p>
                                </div>
                            )}
                            {interview.interviewGuideUrl && (
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Interview Guide</label>
                                    <a href={interview.interviewGuideUrl} target="_blank" rel="noreferrer" className="text-sm text-primary hover:underline block mt-1">
                                        View Guide
                                    </a>
                                </div>
                            )}
                            <div className="pt-4 border-t space-y-2">
                                <div className="flex items-center gap-2 text-sm">
                                    {interview.enableWebcamMonitoring ? (
                                        <CheckCircle className="h-4 w-4 text-green-500" />
                                    ) : (
                                        <div className="h-4 w-4 rounded-full border border-gray-300" />
                                    )}
                                    <span>Webcam Monitoring</span>
                                </div>
                                <div className="flex items-center gap-2 text-sm">
                                    {interview.requireIdVerification ? (
                                        <CheckCircle className="h-4 w-4 text-green-500" />
                                    ) : (
                                        <div className="h-4 w-4 rounded-full border border-gray-300" />
                                    )}
                                    <span>ID Verification</span>
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );
};

export default InterviewDetails;
