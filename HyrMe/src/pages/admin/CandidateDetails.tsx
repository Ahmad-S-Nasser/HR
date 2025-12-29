import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
    ArrowLeft,
    User,
    Star,
    TrendingUp,
    FileText,
    CheckCircle2,
    XCircle,
    Loader2,
    AlertCircle,
    Award,
    Calendar,
    Briefcase,
    Mail,
    Phone,
    Download
} from 'lucide-react';
import { candidatesApi, CandidateDto } from '@/services/api';
import { toast } from 'sonner';
import { log } from 'node:console';

const CandidateDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();

    // Fetch candidate details
    const { data, isLoading, error } = useQuery({
        queryKey: ['candidate', id],
        queryFn: async () => {
            if (!id) throw new Error('No candidate ID provided');
            const result = await candidatesApi.getCandidates({
                id,
                pageNumber: 1,
                pageSize: 1,
            });
            return result;
        },
        enabled: !!id,
    });

    const candidate: CandidateDto | undefined = data?.data?.items?.[0];

    // Loading state
    if (isLoading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <Loader2 className="h-8 w-8 animate-spin text-primary mr-2" />
                <span className="text-muted-foreground">Loading candidate details...</span>
            </div>
        );
    }

    // Error state
    if (error || !candidate) {
        return (
            <div className="max-w-7xl mx-auto px-6 py-8">
                <Card>
                    <CardContent className="p-6">
                        <div className="flex flex-col items-center justify-center py-12">
                            <AlertCircle className="h-12 w-12 text-destructive mb-4" />
                            <p className="text-destructive mb-4">
                                {data?.errors?.[0] || 'Failed to load candidate details'}
                            </p>
                            <Button onClick={() => navigate('/admin/candidates')}>
                                <ArrowLeft className="h-4 w-4 mr-2" />
                                Back to Candidates
                            </Button>
                        </div>
                    </CardContent>
                </Card>
            </div>
        );
    }

    const matchValue = parseInt(candidate.match);
    const getMatchColor = (match: number) => {
        if (match >= 90) return 'bg-green-50 text-green-700 border-green-200';
        if (match >= 75) return 'bg-blue-50 text-blue-700 border-blue-200';
        if (match >= 50) return 'bg-yellow-50 text-yellow-700 border-yellow-200';
        return 'bg-red-50 text-red-700 border-red-200';
    };

    const getRatingColor = (rating: number) => {
        if (rating >= 4) return 'bg-green-50 text-green-700 border-green-200';
        if (rating >= 2) return 'bg-yellow-50 text-yellow-700 border-yellow-200';
        return 'bg-red-50 text-red-700 border-red-200';
    };

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                    <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => navigate('/admin/candidates')}
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back to Candidates
                    </Button>
                    <Separator orientation="vertical" className="h-8" />
                    <div>
                        <h1 className="text-3xl font-bold flex items-center gap-3">
                            {candidate.name}
                            {candidate.isTopThree && (
                                <Badge variant="default" className="bg-yellow-500">
                                    <Award className="h-3 w-3 mr-1" />
                                    Top 3
                                </Badge>
                            )}
                        </h1>
                        <p className="text-muted-foreground mt-1">
                            {candidate.cv?.jobTitle || 'Candidate Profile'}
                        </p>
                    </div>
                </div>
                <div className="flex gap-3">
                    <Button variant="outline" onClick={() => toast.info('Download CV coming soon')}>
                        <Download className="h-4 w-4 mr-2" />
                        Download CV
                    </Button>
                    <Button onClick={() => toast.info('Schedule interview coming soon')}>
                        <Calendar className="h-4 w-4 mr-2" />
                        Schedule Interview
                    </Button>
                </div>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Match Score</p>
                                <p className="text-3xl font-bold mt-2">{candidate.match}</p>
                            </div>
                            <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${getMatchColor(matchValue)}`}>
                                <TrendingUp className="h-6 w-6" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Rating</p>
                                <p className="text-3xl font-bold mt-2">{candidate.rating.toFixed(1)}/10</p>
                            </div>
                            <div className={`w-12 h-12 rounded-lg flex items-center justify-center ${getRatingColor(candidate.rating)}`}>
                                <Star className="h-6 w-6" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">CV Status</p>
                                <p className="text-lg font-semibold mt-2">{candidate.cv?.cvStatus || 'N/A'}</p>
                            </div>
                            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                                <FileText className="h-6 w-6 text-primary" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Standing</p>
                                <p className="text-lg font-semibold mt-2">
                                    {candidate.isTopThree ? 'Top Candidate' : 'Active'}
                                </p>
                            </div>
                            <div className="w-12 h-12 rounded-lg bg-yellow-50 flex items-center justify-center">
                                <Award className="h-6 w-6 text-yellow-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Main Content Tabs */}
            <Tabs defaultValue="profile" className="space-y-6">
                <TabsList className="grid w-full grid-cols-4">
                    <TabsTrigger value="profile">Profile</TabsTrigger>
                    <TabsTrigger value="analysis">CV Analysis</TabsTrigger>
                    <TabsTrigger value="strengths">Strengths & Weaknesses</TabsTrigger>
                    <TabsTrigger value="interviews">Interviews</TabsTrigger>
                </TabsList>

                {/* Profile Tab */}
                <TabsContent value="profile">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <User className="h-5 w-5" />
                                Candidate Profile
                            </CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="grid grid-cols-2 gap-6">
                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Full Name</label>
                                    <p className="text-lg font-semibold mt-1">{candidate.name}</p>
                                </div>

                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Applied Position</label>
                                    <p className="text-lg font-semibold mt-1">{candidate.cv?.jobTitle || 'N/A'}</p>
                                </div>

                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">Application Date</label>
                                    <p className="text-lg font-semibold mt-1">{candidate.cv?.date || 'N/A'}</p>
                                </div>

                                <div>
                                    <label className="text-sm font-medium text-muted-foreground">CV File</label>
                                    <p className="text-lg font-semibold mt-1 text-primary cursor-pointer hover:underline">
                                        {candidate.cv?.fileName || 'N/A'}
                                    </p>
                                </div>
                            </div>

                            <Separator />

                            <div>
                                <label className="text-sm font-medium text-muted-foreground mb-2 block">Overall Assessment</label>
                                <div className="flex items-center gap-4">
                                    <Badge className={`px-4 py-2 text-base ${getMatchColor(matchValue)}`}>
                                        {matchValue >= 90 && '🌟 Excellent Match'}
                                        {matchValue >= 75 && matchValue < 90 && '👍 Good Match'}
                                        {matchValue >= 50 && matchValue < 75 && '✓ Fair Match'}
                                        {matchValue < 50 && '⚠️ Poor Match'}
                                    </Badge>
                                    <Badge className={`px-4 py-2 text-base ${getRatingColor(candidate.rating)}`}>
                                        Rating: {candidate.rating.toFixed(1)}/10
                                    </Badge>
                                    {candidate.isTopThree && (
                                        <Badge variant="default" className="px-4 py-2 text-base bg-yellow-500">
                                            <Award className="h-4 w-4 mr-2" />
                                            Top 3 Candidate
                                        </Badge>
                                    )}
                                </div>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* CV Analysis Tab */}
                <TabsContent value="analysis">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <FileText className="h-5 w-5" />
                                CV Analysis Report
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            {candidate.cv?.response ? (() => {
                                try {
                                    console.log('Raw response:', candidate.cv.response);

                                    // Clean up the JSON string
                                    let jsonString = candidate.cv.response.trim();

                                    // Remove markdown code fences if present
                                    jsonString = jsonString.replace(/^```json?\s*/i, '').replace(/\s*```$/i, '');

                                    // If it's wrapped in quotes, unwrap it
                                    if (jsonString.startsWith('"') && jsonString.endsWith('"')) {
                                        jsonString = jsonString.slice(1, -1);
                                    }

                                    // Unescape any escaped characters
                                    jsonString = jsonString
                                        .replace(/\\n/g, '\n')
                                        .replace(/\\r/g, '\r')
                                        .replace(/\\t/g, '\t')
                                        .replace(/\\"/g, '"')
                                        .replace(/\\\\/g, '\\');

                                    console.log('Cleaned JSON string:', jsonString);
                                    const analysis = JSON.parse(jsonString);
                                    console.log('Parsed analysis:', analysis);

                                    return (
                                        <div className="space-y-6">
                                            {/* Rating and Match */}
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                                <div className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-950 dark:to-blue-900 p-6 rounded-lg border border-blue-200 dark:border-blue-800">
                                                    <div className="flex items-center gap-3">
                                                        <div className="bg-blue-600 text-white rounded-full w-12 h-12 flex items-center justify-center font-bold text-xl">
                                                            {analysis.rating}
                                                        </div>
                                                        <div>
                                                            <p className="text-sm text-muted-foreground">AI Rating</p>
                                                            <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                                                                {analysis.rating}/10
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-950 dark:to-green-900 p-6 rounded-lg border border-green-200 dark:border-green-800">
                                                    <div className="flex items-center gap-3">
                                                        <TrendingUp className="h-12 w-12 text-green-600" />
                                                        <div>
                                                            <p className="text-sm text-muted-foreground">Match Score</p>
                                                            <p className="text-2xl font-bold text-green-700 dark:text-green-300">
                                                                {analysis.match_percentage}
                                                            </p>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Justification */}
                                            {analysis.justification && (
                                                <div className="bg-muted/50 p-6 rounded-lg border">
                                                    <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                                                        <FileText className="h-5 w-5 text-primary" />
                                                        Analysis Summary
                                                    </h3>
                                                    <p className="text-sm leading-relaxed text-muted-foreground">
                                                        {analysis.justification}
                                                    </p>
                                                </div>
                                            )}

                                            {/* Strengths and Weaknesses */}
                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                {/* Strengths */}
                                                {analysis.strengths && analysis.strengths.length > 0 && (
                                                    <div className="bg-green-50/50 dark:bg-green-950/20 p-6 rounded-lg border border-green-200 dark:border-green-800">
                                                        <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-green-700 dark:text-green-300">
                                                            <CheckCircle2 className="h-5 w-5" />
                                                            Key Strengths
                                                        </h3>
                                                        <ul className="space-y-3">
                                                            {analysis.strengths.map((strength: string, index: number) => (
                                                                <li key={index} className="flex items-start gap-3">
                                                                    <CheckCircle2 className="h-5 w-5 text-green-600 dark:text-green-400 mt-0.5 flex-shrink-0" />
                                                                    <span className="text-sm">{strength}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                )}

                                                {/* Weaknesses */}
                                                {analysis.weaknesses && analysis.weaknesses.length > 0 && (
                                                    <div className="bg-red-50/50 dark:bg-red-950/20 p-6 rounded-lg border border-red-200 dark:border-red-800">
                                                        <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-red-700 dark:text-red-300">
                                                            <XCircle className="h-5 w-5" />
                                                            Areas for Improvement
                                                        </h3>
                                                        <ul className="space-y-3">
                                                            {analysis.weaknesses.map((weakness: string, index: number) => (
                                                                <li key={index} className="flex items-start gap-3">
                                                                    <XCircle className="h-5 w-5 text-red-600 dark:text-red-400 mt-0.5 flex-shrink-0" />
                                                                    <span className="text-sm">{weakness}</span>
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Experience by Domain */}
                                            {analysis.experience_by_domain && Object.keys(analysis.experience_by_domain).length > 0 && (
                                                <div className="bg-purple-50/50 dark:bg-purple-950/20 p-6 rounded-lg border border-purple-200 dark:border-purple-800">
                                                    <h3 className="font-semibold text-lg mb-4 flex items-center gap-2 text-purple-700 dark:text-purple-300">
                                                        <Briefcase className="h-5 w-5" />
                                                        Experience by Domain
                                                    </h3>
                                                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                                        {Object.entries(analysis.experience_by_domain).map(([domain, experience]: [string, any], index: number) => (
                                                            <div key={index} className="bg-white dark:bg-gray-800 p-4 rounded-lg border border-purple-200 dark:border-purple-700">
                                                                <p className="text-xs text-muted-foreground capitalize mb-1">{domain}</p>
                                                                <p className="font-semibold text-purple-700 dark:text-purple-300">{experience}</p>
                                                            </div>
                                                        ))}
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    );
                                } catch (e) {
                                    // Fallback to raw text if JSON parsing fails
                                    return (
                                        <div className="prose prose-sm max-w-none">
                                            <div className="bg-muted/50 p-6 rounded-lg">
                                                <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
                                                    {candidate.cv.response}
                                                </pre>
                                            </div>
                                        </div>
                                    );
                                }
                            })() : (
                                <div className="text-center py-12">
                                    <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                    <p className="text-muted-foreground">No analysis report available</p>
                                </div>
                            )}
                        </CardContent>
                    </Card>
                </TabsContent>

                {/* Strengths & Weaknesses Tab */}
                <TabsContent value="strengths">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Strengths */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-green-600">
                                    <CheckCircle2 className="h-5 w-5" />
                                    Strengths
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {candidate.cv?.strengths && candidate.cv.strengths.length > 0 ? (
                                    <ul className="space-y-3">
                                        {candidate.cv.strengths.map((strength, index) => (
                                            <li key={index} className="flex items-start gap-3">
                                                <CheckCircle2 className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                                                <span className="text-sm">{strength}</span>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <div className="text-center py-8">
                                        <p className="text-muted-foreground">No strengths identified</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>

                        {/* Weaknesses */}
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2 text-red-600">
                                    <XCircle className="h-5 w-5" />
                                    Areas for Improvement
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                                {candidate.cv?.weaknesses && candidate.cv.weaknesses.length > 0 ? (
                                    <ul className="space-y-3">
                                        {candidate.cv.weaknesses.map((weakness, index) => (
                                            <li key={index} className="flex items-start gap-3">
                                                <XCircle className="h-5 w-5 text-red-600 mt-0.5 flex-shrink-0" />
                                                <span className="text-sm">{weakness}</span>
                                            </li>
                                        ))}
                                    </ul>
                                ) : (
                                    <div className="text-center py-8">
                                        <p className="text-muted-foreground">No weaknesses identified</p>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    </div>
                </TabsContent>

                {/* Interviews Tab */}
                <TabsContent value="interviews">
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Calendar className="h-5 w-5" />
                                Interview History
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="text-center py-12">
                                <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                <p className="text-muted-foreground mb-4">No interviews scheduled yet</p>
                                <Button onClick={() => toast.info('Schedule interview coming soon')}>
                                    <Calendar className="h-4 w-4 mr-2" />
                                    Schedule Interview
                                </Button>
                            </div>
                        </CardContent>
                    </Card>
                </TabsContent>
            </Tabs>
        </div>
    );
};

export default CandidateDetails;
