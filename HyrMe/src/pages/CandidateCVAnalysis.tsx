import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    TrendingUp,
    TrendingDown,
    Star,
    Briefcase,
    Calendar,
    FileText,
    CheckCircle2,
    AlertCircle,
    Trophy,
    Target,
    Loader2,
    ArrowLeft
} from 'lucide-react';
import { candidatesApi } from '@/services/api/candidatesApi';
import Navbar from '@/components/Navbar';
import { format } from 'date-fns';

const CandidateCVAnalysis: React.FC = () => {
    const navigate = useNavigate();
    const [searchParams] = useSearchParams();
    const jobId = searchParams.get('jobId');

    const { data, isLoading, error } = useQuery({
        queryKey: ['myAnalysis', jobId],
        queryFn: async () => {
            const result = await candidatesApi.getMyAnalysis({
                jobId: jobId || undefined,
                pageNumber: 1,
                pageSize: 50
            });
            return result;
        }
    });

    const getMatchColor = (match: string) => {
        const matchValue = parseFloat(match.replace('%', ''));
        if (matchValue >= 90) return 'text-green-600 bg-green-50 border-green-200';
        if (matchValue >= 75) return 'text-blue-600 bg-blue-50 border-blue-200';
        if (matchValue >= 60) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
        return 'text-red-600 bg-red-50 border-red-200';
    };

    const getMatchIcon = (match: string) => {
        const matchValue = parseFloat(match.replace('%', ''));
        if (matchValue >= 75) return <TrendingUp className="h-5 w-5" />;
        return <TrendingDown className="h-5 w-5" />;
    };

    if (isLoading) {
        return (
            <div className="min-h-screen bg-background">
                <Navbar />
                <div className="flex items-center justify-center h-[60vh]">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            </div>
        );
    }

    if (error || !data?.isSuccess) {
        return (
            <div className="min-h-screen bg-background">
                <Navbar />
                <div className="max-w-4xl mx-auto px-6 py-12">
                    <Card className="border-destructive">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2 text-destructive">
                                <AlertCircle className="h-5 w-5" />
                                Error Loading Analysis
                            </CardTitle>
                            <CardDescription>
                                {data?.errors?.[0] || 'Failed to load CV analysis results'}
                            </CardDescription>
                        </CardHeader>
                    </Card>
                </div>
            </div>
        );
    }

    const analyses = data.data?.items || [];

    if (analyses.length === 0) {
        return (
            <div className="min-h-screen bg-background">
                <Navbar />
                <div className="max-w-4xl mx-auto px-6 py-12">
                    <Card>
                        <CardHeader>
                            <CardTitle>No Analysis Found</CardTitle>
                            <CardDescription>
                                You don't have any CV analysis results yet. Apply to jobs and your CV will be automatically analyzed.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button onClick={() => navigate('/jobs')} className="bg-gradient-primary">
                                <Briefcase className="h-4 w-4 mr-2" />
                                Browse Jobs
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <title>CV Analysis | Hyrme Job Portal</title>
            <meta name="description" content="View your AI-powered CV analysis results and job match scores" />

            <main className="max-w-6xl mx-auto px-6 py-8">
                {/* Header */}
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <Button
                            variant="ghost"
                            onClick={() => navigate('/dashboard')}
                            className="mb-4"
                        >
                            <ArrowLeft className="h-4 w-4 mr-2" />
                            Back to Dashboard
                        </Button>
                        <h1 className="text-3xl font-bold text-foreground">CV Analysis Results</h1>
                        <p className="text-muted-foreground mt-2">
                            AI-powered insights from your job applications
                        </p>
                    </div>
                    <div className="flex gap-2">
                        <Badge variant="outline" className="text-sm">
                            {analyses.length} {analyses.length === 1 ? 'Analysis' : 'Analyses'}
                        </Badge>
                    </div>
                </div>

                {/* Analysis Cards */}
                <div className="space-y-6">
                    {analyses.map((analysis) => {
                        const matchValue = parseFloat(analysis.match.replace('%', ''));
                        return (
                            <Card key={analysis.id} className="overflow-hidden">
                                {/* Top Candidate Banner */}
                                {analysis.isTopCandidate && (
                                    <div className="bg-gradient-to-r from-yellow-400 to-amber-500 px-6 py-3">
                                        <div className="flex items-center gap-2 text-white font-semibold">
                                            <Trophy className="h-5 w-5" />
                                            Top 3 Candidate
                                        </div>
                                    </div>
                                )}

                                <CardHeader className={analysis.isTopCandidate ? 'pt-4' : ''}>
                                    <div className="flex items-start justify-between">
                                        <div className="flex-1">
                                            <div className="flex items-center gap-3 mb-2">
                                                <CardTitle className="text-2xl">{analysis.jobTitle}</CardTitle>
                                                <Badge className={getMatchColor(analysis.match)}>
                                                    <div className="flex items-center gap-1">
                                                        {getMatchIcon(analysis.match)}
                                                        <span className="font-semibold">{analysis.match}</span>
                                                    </div>
                                                </Badge>
                                            </div>
                                            <CardDescription className="flex items-center gap-4">
                                                <span className="flex items-center gap-1">
                                                    <Calendar className="h-4 w-4" />
                                                    Analyzed on {format(new Date(analysis.analysisDate), 'PPP')}
                                                </span>
                                                <span className="font-medium text-primary">{analysis.matchStatus}</span>
                                            </CardDescription>
                                        </div>
                                        <div className="text-right">
                                            <div className="text-3xl font-bold text-primary mb-1">
                                                {analysis.rating}
                                                <span className="text-base text-muted-foreground">/100</span>
                                            </div>
                                            <p className="text-sm text-muted-foreground">Overall Rating</p>
                                        </div>
                                    </div>
                                </CardHeader>

                                <CardContent>
                                    {/* Match Progress */}
                                    <div className="mb-6">
                                        <div className="flex justify-between items-center mb-2">
                                            <span className="text-sm font-medium">Match Score</span>
                                            <span className="text-sm text-muted-foreground">{analysis.match}</span>
                                        </div>
                                        <Progress value={matchValue} className="h-3" />
                                    </div>

                                    <Tabs defaultValue="overview" className="w-full">
                                        <TabsList className="grid w-full grid-cols-3">
                                            <TabsTrigger value="overview">Overview</TabsTrigger>
                                            <TabsTrigger value="strengths">Strengths</TabsTrigger>
                                            <TabsTrigger value="improvements">Areas to Improve</TabsTrigger>
                                        </TabsList>

                                        <TabsContent value="overview" className="space-y-4 mt-4">
                                            {analysis.cvAnalysis && (
                                                <div className="grid md:grid-cols-2 gap-4">
                                                    <Card>
                                                        <CardHeader className="pb-3">
                                                            <CardTitle className="text-base flex items-center gap-2">
                                                                <FileText className="h-4 w-4 text-primary" />
                                                                CV Details
                                                            </CardTitle>
                                                        </CardHeader>
                                                        <CardContent className="space-y-2 text-sm">
                                                            <div>
                                                                <span className="text-muted-foreground">Current Role:</span>
                                                                <p className="font-medium">{analysis.cvAnalysis.jobTitle}</p>
                                                            </div>
                                                            <div>
                                                                <span className="text-muted-foreground">CV Filename:</span>
                                                                <p className="font-medium text-xs">{analysis.cvAnalysis.fileName}</p>
                                                            </div>
                                                        </CardContent>
                                                    </Card>

                                                    <Card>
                                                        <CardHeader className="pb-3">
                                                            <CardTitle className="text-base flex items-center gap-2">
                                                                <Target className="h-4 w-4 text-primary" />
                                                                Quick Stats
                                                            </CardTitle>
                                                        </CardHeader>
                                                        <CardContent className="space-y-2 text-sm">
                                                            <div className="flex justify-between">
                                                                <span className="text-muted-foreground">Strengths Identified:</span>
                                                                <span className="font-semibold text-green-600">
                                                                    {analysis.cvAnalysis.strengths?.length || 0}
                                                                </span>
                                                            </div>
                                                            <div className="flex justify-between">
                                                                <span className="text-muted-foreground">Areas to Improve:</span>
                                                                <span className="font-semibold text-amber-600">
                                                                    {analysis.cvAnalysis.weaknesses?.length || 0}
                                                                </span>
                                                            </div>
                                                            <div className="flex justify-between">
                                                                <span className="text-muted-foreground">Top Candidate:</span>
                                                                <span className="font-semibold">
                                                                    {analysis.isTopCandidate ? 'Yes ✨' : 'No'}
                                                                </span>
                                                            </div>
                                                        </CardContent>
                                                    </Card>
                                                </div>
                                            )}
                                        </TabsContent>

                                        <TabsContent value="strengths" className="mt-4">
                                            {analysis.cvAnalysis && analysis.cvAnalysis.strengths && analysis.cvAnalysis.strengths.length > 0 ? (
                                                <div className="space-y-3">
                                                    {analysis.cvAnalysis.strengths.map((strength, idx) => (
                                                        <div
                                                            key={idx}
                                                            className="flex items-start gap-3 p-4 bg-green-50 border border-green-200 rounded-lg"
                                                        >
                                                            <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                                                            <p className="text-sm text-green-900">{strength}</p>
                                                        </div>
                                                    ))}
                                                </div>
                                            ) : (
                                                <p className="text-muted-foreground text-center py-8">
                                                    No strengths data available
                                                </p>
                                            )}
                                        </TabsContent>

                                        <TabsContent value="improvements" className="mt-4">
                                            {analysis.cvAnalysis && analysis.cvAnalysis.weaknesses && analysis.cvAnalysis.weaknesses.length > 0 ? (
                                                <div className="space-y-3">
                                                    {analysis.cvAnalysis.weaknesses.map((weakness, idx) => (
                                                        <div
                                                            key={idx}
                                                            className="flex items-start gap-3 p-4 bg-amber-50 border border-amber-200 rounded-lg"
                                                        >
                                                            <AlertCircle className="h-5 w-5 text-amber-600 mt-0.5 flex-shrink-0" />
                                                            <div>
                                                                <p className="text-sm text-amber-900">{weakness}</p>
                                                            </div>
                                                        </div>
                                                    ))}
                                                    <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                                        <p className="text-sm text-blue-900">
                                                            💡 <strong>Tip:</strong> Update your profile and CV to address these areas
                                                            to increase your match score for future applications.
                                                        </p>
                                                    </div>
                                                </div>
                                            ) : (
                                                <p className="text-muted-foreground text-center py-8">
                                                    No improvement suggestions available
                                                </p>
                                            )}
                                        </TabsContent>
                                    </Tabs>

                                    {/* Action Buttons */}
                                    <div className="flex gap-3 mt-6 pt-6 border-t">
                                        <Button
                                            variant="outline"
                                            onClick={() => navigate(`/jobs/${analysis.jobId}`)}
                                        >
                                            <Briefcase className="h-4 w-4 mr-2" />
                                            View Job Details
                                        </Button>
                                        <Button
                                            variant="outline"
                                            onClick={() => navigate('/profile')}
                                        >
                                            Update Profile
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>
            </main>
        </div>
    );
};

export default CandidateCVAnalysis;
