import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { interviewsApi } from '@/services/api/interviewsApi';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Calendar, Clock, Briefcase, Loader2, Video } from 'lucide-react';
import { format } from 'date-fns';
import Navbar from '@/components/Navbar';

export const CandidateInterviews: React.FC = () => {
    const [activeTab, setActiveTab] = useState<'upcoming' | 'past' | 'all'>('upcoming');
    const navigate = useNavigate();

    const { data: upcomingData, isLoading: upcomingLoading } = useQuery({
        queryKey: ['myInterviews', 'Scheduled'],
        queryFn: () => interviewsApi.getMyInterviews({ status: 'Scheduled', pageSize: 20 }),
        enabled: activeTab === 'upcoming'
    });

    const { data: pastData, isLoading: pastLoading } = useQuery({
        queryKey: ['myInterviews', 'Completed'],
        queryFn: () => interviewsApi.getMyInterviews({ status: 'Completed', pageSize: 20 }),
        enabled: activeTab === 'past'
    });

    const { data: allData, isLoading: allLoading } = useQuery({
        queryKey: ['myInterviews', 'all'],
        queryFn: () => interviewsApi.getMyInterviews({ pageSize: 50 }),
        enabled: activeTab === 'all'
    });

    const getDisplayData = () => {
        switch (activeTab) {
            case 'upcoming':
                return { data: upcomingData, isLoading: upcomingLoading };
            case 'past':
                return { data: pastData, isLoading: pastLoading };
            case 'all':
                return { data: allData, isLoading: allLoading };
        }
    };

    const { data, isLoading } = getDisplayData();
    const interviews = data?.data?.items || [];

    const getStatusColor = (status: string) => {
        switch (status) {
            case 'Scheduled': return 'bg-primary text-primary-foreground';
            case 'InProgress': return 'bg-warning text-warning-foreground';
            case 'Completed': return 'bg-success text-success-foreground';
            case 'Cancelled': return 'bg-destructive text-destructive-foreground';
            default: return 'bg-muted text-muted-foreground';
        }
    };

    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <title>My Interviews | HyrMe</title>

            <main className="max-w-7xl mx-auto px-6 py-8">
                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-foreground">My Interviews</h1>
                    <p className="text-muted-foreground mt-2">
                        Manage and track all your scheduled interviews
                    </p>
                </div>

                <Tabs value={activeTab} onValueChange={(value) => setActiveTab(value as any)}>
                    <TabsList className="mb-6">
                        <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
                        <TabsTrigger value="past">Past</TabsTrigger>
                        <TabsTrigger value="all">All</TabsTrigger>
                    </TabsList>

                    <TabsContent value={activeTab}>
                        {isLoading ? (
                            <div className="flex items-center justify-center py-12">
                                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                            </div>
                        ) : interviews.length === 0 ? (
                            <Card>
                                <CardContent className="py-12 text-center">
                                    <Briefcase className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                                    <h3 className="text-lg font-semibold mb-2">No Interviews Found</h3>
                                    <p className="text-muted-foreground">
                                        {activeTab === 'upcoming' && "You don't have any upcoming interviews."}
                                        {activeTab === 'past' && "You haven't completed any interviews yet."}
                                        {activeTab === 'all' && "No interviews to display."}
                                    </p>
                                </CardContent>
                            </Card>
                        ) : (
                            <div className="grid gap-4">
                                {interviews.map((interview) => (
                                    <Card
                                        key={interview.id}
                                        className="hover:shadow-md transition-shadow cursor-pointer"
                                        onClick={() => navigate(`/interview/${interview.id}`)}
                                    >
                                        <CardHeader>
                                            <div className="flex items-start justify-between">
                                                <div className="flex-1">
                                                    <CardTitle className="text-xl mb-2">
                                                        {interview.jobTitle}
                                                    </CardTitle>
                                                    <p className="text-muted-foreground">{interview.title}</p>
                                                </div>
                                                <Badge className={getStatusColor(interview.status)}>
                                                    {interview.status}
                                                </Badge>
                                            </div>
                                        </CardHeader>
                                        <CardContent>
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                                <div className="flex items-center gap-2 text-sm">
                                                    <Calendar className="w-4 h-4 text-muted-foreground" />
                                                    <span>{format(new Date(interview.scheduledDate), 'PPP')}</span>
                                                </div>
                                                <div className="flex items-center gap-2 text-sm">
                                                    <Clock className="w-4 h-4 text-muted-foreground" />
                                                    <span>
                                                        {format(new Date(interview.scheduledDate), 'p')} • {interview.duration} min
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2 text-sm">
                                                    <Badge variant="outline">{interview.round}</Badge>
                                                    <Badge variant="secondary">{interview.type}</Badge>
                                                </div>
                                            </div>

                                            <div className="mt-4 flex items-center justify-between">
                                                <div className="text-sm text-muted-foreground">
                                                    {interview.questionCount} questions • {interview.interviewerCount} interviewer(s)
                                                </div>
                                                {interview.status === 'Scheduled' && (
                                                    <Button
                                                        size="sm"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            navigate(`/interview/${interview.id}`);
                                                        }}
                                                    >
                                                        <Video className="w-4 h-4 mr-2" />
                                                        View Details
                                                    </Button>
                                                )}
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </TabsContent>
                </Tabs>
            </main>
        </div>
    );
};

export default CandidateInterviews;
