import React from 'react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
    TrendingUp,
    TrendingDown,
    CheckCircle2,
    AlertCircle,
    Trophy,
    Mail,
    FileText
} from 'lucide-react';
import { CandidateDto } from '@/services/api/types';

interface CandidateCardProps {
    candidate: CandidateDto;
}

export const CandidateCard: React.FC<CandidateCardProps> = ({ candidate }) => {
    const getMatchColor = (match: string) => {
        const matchValue = parseFloat(match?.replace('%', '') || '0');
        if (matchValue >= 90) return 'text-green-600 bg-green-50 border-green-200';
        if (matchValue >= 75) return 'text-blue-600 bg-blue-50 border-blue-200';
        if (matchValue >= 60) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
        return 'text-red-600 bg-red-50 border-red-200';
    };

    const getMatchIcon = (match: string) => {
        const matchValue = parseFloat(match?.replace('%', '') || '0');
        if (matchValue >= 75) return <TrendingUp className="h-4 w-4" />;
        return <TrendingDown className="h-4 w-4" />;
    };

    const matchValue = parseFloat(candidate.match?.replace('%', '') || '0');

    return (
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
                        <div className="flex items-center gap-3 mb-2">
                            <h3 className="text-lg font-semibold">{candidate.name}</h3>
                            <Badge className={getMatchColor(candidate.match)}>
                                <div className="flex items-center gap-1">
                                    {getMatchIcon(candidate.match)}
                                    <span className="font-semibold">{candidate.match}</span>
                                </div>
                            </Badge>
                        </div>
                        {/* CandidateDto doesn't have email in the interface shown in types.ts for the list item, 
                            but possibly it should. Using what's available or assuming it might be there.
                            Checking usage in other files, CandidateDto implies list view.
                            If email is missing from types, I should check types.ts again.
                            types.ts: CandidateDto { id, name, rating, match, isTopThree, cv, job }
                            No email.
                        */}
                    </div>
                    <div className="text-right">
                        <div className="text-2xl font-bold text-primary">
                            {candidate.rating}
                            <span className="text-sm text-muted-foreground">/100</span>
                        </div>
                        <p className="text-xs text-muted-foreground">Match Rating</p>
                    </div>
                </div>
            </CardHeader>

            <CardContent>
                {/* Match Progress Bar */}
                <div className="mb-4">
                    <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Match Score</span>
                        <span className="text-sm text-muted-foreground">{candidate.match}</span>
                    </div>
                    <Progress value={matchValue} className="h-2" />
                </div>

                {/* Strengths & Weaknesses Preview */}
                {candidate.cv && (
                    <div className="grid md:grid-cols-2 gap-3 mt-4">
                        <div>
                            <p className="text-xs text-muted-foreground mb-2">Strengths</p>
                            <div className="space-y-1">
                                {candidate.cv.strengths?.slice(0, 2).map((strength: string, idx: number) => (
                                    <div key={idx} className="flex items-start gap-2 text-xs">
                                        <CheckCircle2 className="h-3 w-3 text-green-600 mt-0.5 flex-shrink-0" />
                                        <span className="text-green-900 line-clamp-1">{strength}</span>
                                    </div>
                                ))}
                                {candidate.cv.strengths?.length > 2 && (
                                    <span className="text-xs text-muted-foreground">
                                        +{candidate.cv.strengths.length - 2} more
                                    </span>
                                )}
                            </div>
                        </div>
                        <div>
                            <p className="text-xs text-muted-foreground mb-2">Areas to Improve</p>
                            <div className="space-y-1">
                                {candidate.cv.weaknesses?.slice(0, 2).map((weakness: string, idx: number) => (
                                    <div key={idx} className="flex items-start gap-2 text-xs">
                                        <AlertCircle className="h-3 w-3 text-amber-600 mt-0.5 flex-shrink-0" />
                                        <span className="text-amber-900 line-clamp-1">{weakness}</span>
                                    </div>
                                ))}
                                {candidate.cv.weaknesses?.length > 2 && (
                                    <span className="text-xs text-muted-foreground">
                                        +{candidate.cv.weaknesses.length - 2} more
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Actions */}
                <div className="flex gap-2 mt-4 pt-4 border-t">
                    <Button variant="outline" size="sm" className="flex-1">
                        <FileText className="h-4 w-4 mr-1" />
                        View CV
                    </Button>
                    <Button variant="outline" size="sm" className="flex-1">
                        <Mail className="h-4 w-4 mr-1" />
                        Contact
                    </Button>
                    <Button size="sm" className="flex-1 bg-gradient-primary">
                        Schedule Interview
                    </Button>
                </div>
            </CardContent>
        </Card>
    );
};
