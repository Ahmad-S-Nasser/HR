import React from 'react';
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Progress } from '@/components/ui/progress';
import {
    User,
    Mail,
    Star,
    TrendingUp,
    TrendingDown,
    Calendar,
    FileText,
    Briefcase,
    Award
} from 'lucide-react';
import { useQuery } from '@tanstack/react-query';
import { candidatesApi } from '@/services/api/candidatesApi';
import { toast } from 'sonner';
import { Download, Loader2 } from 'lucide-react';

interface CandidateDetailsDialogProps {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    candidateId: string;
    onScheduleInterview?: () => void;
}

const CandidateDetailsDialog: React.FC<CandidateDetailsDialogProps> = ({
    open,
    onOpenChange,
    candidateId,
    onScheduleInterview
}) => {
    const [isDownloading, setIsDownloading] = React.useState(false);

    const { data, isLoading, error } = useQuery({
        queryKey: ['candidateDetails', candidateId],
        queryFn: () => candidatesApi.getCandidateDetails(candidateId),
        enabled: open && !!candidateId
    });

    const candidate = data?.data;

    const handleDownloadCv = async () => {
        if (!candidateId) return;
        try {
            setIsDownloading(true);
            const result = await candidatesApi.downloadCv(candidateId);
            if (result.isSuccess && result.data?.cvUrl) {
                const link = document.createElement('a');
                link.href = result.data.cvUrl;
                link.target = '_blank';
                link.download = result.data.fileName || 'cv.pdf';
                document.body.appendChild(link);
                link.click();
                document.body.removeChild(link);
                toast.success('CV download started');
            } else {
                toast.error(result.errors?.[0] || 'Failed to download CV');
            }
        } catch (error: unknown) {
            const serverError = (error as { response?: { data?: { errors?: string[] } } }).response?.data?.errors?.[0];
            toast.error(serverError || (error as Error).message || 'Failed to download CV');
        } finally {
            setIsDownloading(false);
        }
    };

    const getMatchColor = (match: string) => {
        const matchValue = parseFloat(match?.replace('%', '') || '0');
        if (matchValue >= 90) return 'text-green-600 bg-green-50 border-green-200';
        if (matchValue >= 75) return 'text-blue-600 bg-blue-50 border-blue-200';
        if (matchValue >= 60) return 'text-yellow-600 bg-yellow-50 border-yellow-200';
        return 'text-red-600 bg-red-50 border-red-200';
    };

    return (
        <Dialog open={open} onOpenChange={onOpenChange}>
            <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                    <DialogTitle className="text-2xl flex items-center gap-2">
                        <User className="h-6 w-6" />
                        Candidate Details
                    </DialogTitle>
                    <DialogDescription>
                        Complete analysis and information about the candidate
                    </DialogDescription>
                </DialogHeader>

                {isLoading && (
                    <div className="flex items-center justify-center py-12">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        <span className="ml-2 text-muted-foreground">Loading candidate details...</span>
                    </div>
                )}

                {error && (
                    <div className="text-destructive py-4">
                        Failed to load candidate details. Please try again.
                    </div>
                )}

                {candidate && (
                    <div className="space-y-6">
                        {/* Header Section */}
                        <div className="flex items-start justify-between">
                            <div className="flex-1">
                                <div className="flex items-center gap-3 mb-2">
                                    <h2 className="text-2xl font-bold">{candidate.name}</h2>
                                    {candidate.isTopThree && (
                                        <Badge className="bg-gradient-to-r from-yellow-400 to-amber-500 text-white">
                                            <Award className="h-3 w-3 mr-1" />
                                            Top 3
                                        </Badge>
                                    )}
                                </div>
                                {candidate.email && (
                                    <div className="flex items-center gap-2 text-muted-foreground">
                                        <Mail className="h-4 w-4" />
                                        <span className="text-sm">{candidate.email}</span>
                                    </div>
                                )}
                            </div>
                            <div className="text-right">
                                <div className="text-4xl font-bold text-primary">
                                    {(candidate.rating || 0).toFixed(1)}
                                    <span className="text-lg text-muted-foreground">/10</span>
                                </div>
                                <Badge className={`mt-2 ${getMatchColor(candidate.match)}`}>
                                    {candidate.match} Match
                                </Badge>
                            </div>
                        </div>

                        {/* Progress Bar */}
                        <div>
                            <div className="flex justify-between text-sm mb-2">
                                <span className="text-muted-foreground">Match Score</span>
                                <span className="font-semibold">{candidate.match}</span>
                            </div>
                            <Progress value={parseFloat(candidate.match?.replace('%', '') || '0')} className="h-3" />
                        </div>

                        <Separator />

                        {/* Job Information */}
                        {candidate.job && (
                            <div>
                                <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                                    <Briefcase className="h-5 w-5" />
                                    Position
                                </h3>
                                <div className="bg-muted p-4 rounded-lg space-y-2">
                                    <div>
                                        <span className="text-sm text-muted-foreground">Job Title:</span>
                                        <p className="font-semibold">{candidate.job.title}</p>
                                    </div>
                                    {candidate.job.department && (
                                        <div>
                                            <span className="text-sm text-muted-foreground">Department:</span>
                                            <p className="font-semibold">{candidate.job.department}</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        )}

                        {/* AI Analysis */}
                        {candidate.cv?.parsedAnalysis && (
                            <div>
                                <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                                    <Star className="h-5 w-5" />
                                    AI Justification
                                </h3>
                                <div className="bg-muted p-4 rounded-lg">
                                    <p className="text-sm leading-relaxed">
                                        {(candidate.cv?.parsedAnalysis?.justification as string) || candidate.cv?.response}
                                    </p>
                                </div>
                            </div>
                        )}

                        {/* Strengths and Weaknesses */}
                        <div className="grid md:grid-cols-2 gap-4">
                            <div>
                                <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                                    <TrendingUp className="h-5 w-5 text-green-600" />
                                    Strengths
                                </h3>
                                <div className="space-y-2">
                                    {candidate.cv?.strengths && candidate.cv.strengths.length > 0 ? (
                                        <ul className="space-y-2">
                                            {candidate.cv.strengths.map((strength: string, index: number) => (
                                                <li key={index} className="flex items-start gap-2">
                                                    <span className="text-green-600 mt-1">✓</span>
                                                    <span className="text-sm">{strength}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="text-sm text-muted-foreground">No strengths listed</p>
                                    )}
                                </div>
                            </div>

                            <div>
                                <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                                    <TrendingDown className="h-5 w-5 text-orange-600" />
                                    Areas for Development
                                </h3>
                                <div className="space-y-2">
                                    {candidate.cv?.weaknesses && candidate.cv.weaknesses.length > 0 ? (
                                        <ul className="space-y-2">
                                            {candidate.cv.weaknesses.map((weakness: string, index: number) => (
                                                <li key={index} className="flex items-start gap-2">
                                                    <span className="text-orange-600 mt-1">!</span>
                                                    <span className="text-sm">{weakness}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    ) : (
                                        <p className="text-sm text-muted-foreground">No weaknesses listed</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Experience by Domain */}
                        {(candidate.cv?.parsedAnalysis?.experienceByDomain || candidate.cv?.parsedAnalysis?.experience_by_domain) && (
                            <div>
                                <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                                    <FileText className="h-5 w-5" />
                                    Experience Breakdown
                                </h3>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                    {Object.entries((candidate.cv.parsedAnalysis.experienceByDomain || candidate.cv.parsedAnalysis.experience_by_domain) as Record<string, string | number>).map(([domain, years]) => (
                                        <div key={domain} className="bg-muted p-3 rounded-lg">
                                            <p className="text-xs text-muted-foreground capitalize">{domain}</p>
                                            <p className="font-semibold">{String(years)}</p>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Interviews */}
                        {candidate.interviews && candidate.interviews.length > 0 && (
                            <div>
                                <h3 className="font-semibold text-lg mb-3 flex items-center gap-2">
                                    <Calendar className="h-5 w-5" />
                                    Interview History
                                </h3>
                                <div className="space-y-2">
                                    {candidate.interviews.map((interview) => (
                                        <div key={interview.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                                            <div>
                                                <p className="font-semibold text-sm">{interview.title}</p>
                                                <p className="text-xs text-muted-foreground">
                                                    {new Date(interview.scheduledDate).toLocaleDateString()} - {interview.type}
                                                </p>
                                            </div>
                                            <Badge variant="outline">{interview.status}</Badge>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* CV File Info */}
                        {candidate.cv?.fileName && (
                            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-center justify-between">
                                <div className="flex items-center gap-2 text-blue-900">
                                    <FileText className="h-5 w-5" />
                                    <div>
                                        <p className="text-sm font-semibold">CV File</p>
                                        <p className="text-xs">{candidate.cv.fileName}</p>
                                    </div>
                                </div>
                                <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-blue-600 hover:text-blue-800 hover:bg-blue-100"
                                    onClick={handleDownloadCv}
                                    disabled={isDownloading}
                                >
                                    {isDownloading ? (
                                        <Loader2 className="h-4 w-4 animate-spin mr-2" />
                                    ) : (
                                        <Download className="h-4 w-4 mr-2" />
                                    )}
                                    Download
                                </Button>
                            </div>
                        )}

                        <Separator />

                        {/* Action Buttons */}
                        <div className="flex gap-2 justify-end">
                            <Button variant="outline" onClick={() => onOpenChange(false)}>
                                Close
                            </Button>
                            {onScheduleInterview && (
                                <Button
                                    className="bg-gradient-primary"
                                    onClick={() => {
                                        onScheduleInterview();
                                        onOpenChange(false);
                                    }}
                                >
                                    <Calendar className="h-4 w-4 mr-2" />
                                    Schedule Interview
                                </Button>
                            )}
                        </div>
                    </div>
                )}
            </DialogContent>
        </Dialog>
    );
};

export default CandidateDetailsDialog;
