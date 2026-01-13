import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { candidatesApi } from '@/services/api/candidatesApi';
import { CandidateDetailDto } from '@/services/api/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { User, Mail, Star, ArrowLeft, FileText, CheckCircle2, AlertCircle } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { Loader2 } from 'lucide-react';

const CandidateDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [candidate, setCandidate] = useState<CandidateDetailDto | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchCandidate = async () => {
            if (!id) return;
            try {
                setIsLoading(true);
                const result = await candidatesApi.getCandidateDetails(id);
                if (result.isSuccess && result.data) {
                    setCandidate(result.data);
                } else {
                    setError('Failed to load candidate details.');
                }
            } catch (err) {
                console.error(err);
                setError('An error occurred while fetching candidate details.');
            } finally {
                setIsLoading(false);
            }
        };

        fetchCandidate();
    }, [id]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (error || !candidate) {
        return (
            <div className="min-h-screen bg-background p-8">
                <Navbar />
                <div className="max-w-4xl mx-auto mt-8 text-center">
                    <h1 className="text-2xl font-bold text-destructive mb-4">Error</h1>
                    <p className="text-muted-foreground mb-4">{error || 'Candidate not found'}</p>
                    <Button onClick={() => navigate('/')}>Return Home</Button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <main className="max-w-5xl mx-auto px-6 py-12">
                <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6 pl-0 hover:bg-transparent hover:text-primary">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back
                </Button>

                <div className="grid md:grid-cols-3 gap-8">
                    {/* Sidebar / Info */}
                    <div className="md:col-span-1 space-y-6">
                        <Card>
                            <CardContent className="p-6 text-center">
                                <div className="w-32 h-32 mx-auto bg-muted rounded-full flex items-center justify-center mb-4 overflow-hidden shadow-inner layer">
                                    <User className="w-16 h-16 text-muted-foreground/50" />
                                </div>
                                <h1 className="text-2xl font-bold mb-1">{candidate.name}</h1>
                                <p className="text-primary font-medium mb-4">{candidate.cv?.jobTitle || 'Candidate'}</p>

                                <div className="flex items-center justify-center gap-2 mb-6">
                                    <Badge variant={(candidate.rating || 0) >= 80 ? "default" : "secondary"}>
                                        <Star className="w-3 h-3 mr-1 fill-current" />
                                        Match: {candidate.match}
                                    </Badge>
                                </div>

                                <div className="space-y-3 text-left border-t border-border pt-4">
                                    {candidate.email && (
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <Mail className="w-4 h-4" />
                                            <span className="truncate">{candidate.email}</span>
                                        </div>
                                    )}
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <FileText className="w-4 h-4" />
                                        CV Status: {candidate.cvStatus}
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Main Content */}
                    <div className="md:col-span-2 space-y-6">
                        {candidate.cv?.response && (
                            <Card>
                                <CardHeader>
                                    <CardTitle>AI Analysis Summary</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <p className="leading-relaxed text-muted-foreground whitespace-pre-line">
                                        {candidate.cv.response}
                                    </p>
                                </CardContent>
                            </Card>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <Card className="border-green-100 bg-green-50/10">
                                <CardHeader>
                                    <CardTitle className="text-base text-green-700 flex items-center gap-2">
                                        <CheckCircle2 className="w-5 h-5" />
                                        Strengths
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ul className="space-y-2">
                                        {candidate.cv?.strengths?.map((strength, index) => (
                                            <li key={index} className="flex items-start gap-2 text-sm">
                                                <span className="w-1.5 h-1.5 rounded-full bg-green-500 mt-1.5 shrink-0" />
                                                {strength}
                                            </li>
                                        ))}
                                        {!candidate.cv?.strengths?.length && <li className="text-muted-foreground text-sm">No strengths listed</li>}
                                    </ul>
                                </CardContent>
                            </Card>

                            <Card className="border-red-100 bg-red-50/10">
                                <CardHeader>
                                    <CardTitle className="text-base text-red-700 flex items-center gap-2">
                                        <AlertCircle className="w-5 h-5" />
                                        Areas for Improvement
                                    </CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <ul className="space-y-2">
                                        {candidate.cv?.weaknesses?.map((weakness, index) => (
                                            <li key={index} className="flex items-start gap-2 text-sm">
                                                <span className="w-1.5 h-1.5 rounded-full bg-red-500 mt-1.5 shrink-0" />
                                                {weakness}
                                            </li>
                                        ))}
                                        {!candidate.cv?.weaknesses?.length && <li className="text-muted-foreground text-sm">No weaknesses listed</li>}
                                    </ul>
                                </CardContent>
                            </Card>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default CandidateDetails;
