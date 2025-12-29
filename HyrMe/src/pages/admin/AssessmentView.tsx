import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ArrowLeft, Edit, Users, Archive, Clock, CheckCircle, Code, MessageSquare } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { assessmentsApi, AssessmentVM } from '@/services/api';
import { toast } from 'sonner';

const AssessmentView: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [assessment, setAssessment] = useState<AssessmentVM | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchAssessment = async () => {
            if (!id) return;

            try {
                setLoading(true);
                const result = await assessmentsApi.getAssessment(id);
                if (result.isSuccess && result.data) {
                    setAssessment(result.data);
                } else {
                    toast.error(result.errors?.[0] || 'Failed to load assessment');
                    navigate('/admin/assessments');
                }
            } catch (error) {
                console.error('Error fetching assessment:', error);
                toast.error('Failed to load assessment');
                navigate('/admin/assessments');
            } finally {
                setLoading(false);
            }
        };

        fetchAssessment();
    }, [id, navigate]);

    const getTypeIcon = (type: string) => {
        switch (type.toLowerCase()) {
            case 'coding': return <Code className="h-4 w-4" />;
            case 'multichoice': return <CheckCircle className="h-4 w-4" />;
            default: return <MessageSquare className="h-4 w-4" />;
        }
    };

    if (loading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                    <p className="mt-4 text-muted-foreground">Loading assessment...</p>
                </div>
            </div>
        );
    }

    if (!assessment) {
        return null;
    }

    return (
        <div className="min-h-screen bg-background">
            <title>{assessment.title} | Hyrme Admin</title>
            <meta name="description" content={`View details for ${assessment.title}`} />

            <main className="max-w-7xl mx-auto px-6 py-8">
                {/* Header */}
                <div className="mb-8">
                    <Button
                        variant="ghost"
                        onClick={() => navigate('/admin/assessments')}
                        className="mb-4"
                    >
                        <ArrowLeft className="h-4 w-4 mr-2" />
                        Back to Assessments
                    </Button>

                    <div className="flex items-start justify-between">
                        <div>
                            <h1 className="text-3xl font-bold text-foreground mb-2">{assessment.title}</h1>
                            <p className="text-muted-foreground">{assessment.jobTitle}</p>
                        </div>
                        <div className="flex gap-2">
                            <Button
                                variant="outline"
                                onClick={() => navigate(`/admin/assessments/${id}/edit`)}
                            >
                                <Edit className="h-4 w-4 mr-2" />
                                Edit
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => navigate(`/admin/assessments/${id}/assign`)}
                            >
                                <Users className="h-4 w-4 mr-2" />
                                Assign Candidates
                            </Button>
                        </div>
                    </div>
                </div>

                {/* Assessment Info */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm">Type</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Badge>{assessment.type}</Badge>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm">Status</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <Badge variant={assessment.status === 'Active' ? 'default' : 'secondary'}>
                                {assessment.status}
                            </Badge>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm">Duration</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="flex items-center gap-2">
                                <Clock className="h-4 w-4 text-muted-foreground" />
                                <span className="font-medium">{assessment.duration} minutes</span>
                            </div>
                        </CardContent>
                    </Card>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm">Total Questions</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-2xl font-bold">{assessment.totalQuestions}</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm">Candidates Assigned</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-2xl font-bold">{assessment.candidatesAssigned}</p>
                        </CardContent>
                    </Card>

                    <Card>
                        <CardHeader>
                            <CardTitle className="text-sm">Created</CardTitle>
                        </CardHeader>
                        <CardContent>
                            <p className="text-sm">{new Date(assessment.createdDate).toLocaleDateString()}</p>
                            <p className="text-xs text-muted-foreground">by {assessment.createdBy}</p>
                        </CardContent>
                    </Card>
                </div>

                {/* Questions */}
                <Card>
                    <CardHeader>
                        <CardTitle>Questions ({assessment.questions.length})</CardTitle>
                        <CardDescription>All questions included in this assessment</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="space-y-4">
                            {assessment.questions.map((question, index) => {
                                const config = question.configurationJson ? JSON.parse(question.configurationJson) : {};

                                return (
                                    <div key={question.id} className="p-4 border rounded-lg">
                                        <div className="flex items-start justify-between mb-3">
                                            <div className="flex items-center gap-2">
                                                <span className="font-semibold text-sm">Q{index + 1}</span>
                                                <div className="flex items-center gap-1">
                                                    {getTypeIcon(question.type)}
                                                    <Badge variant="outline" className="text-xs">{question.type}</Badge>
                                                </div>
                                                {question.isAIGenerated && (
                                                    <Badge variant="secondary" className="text-xs">AI Generated</Badge>
                                                )}
                                            </div>
                                            <Badge className="text-xs">{question.points} points</Badge>
                                        </div>

                                        <p className="text-sm mb-3">{question.questionText}</p>

                                        {question.type === 'MultiChoice' && config.options && (
                                            <div className="space-y-1 mt-2">
                                                {config.options.map((option: string, optIndex: number) => (
                                                    <div
                                                        key={optIndex}
                                                        className={`text-xs p-2 rounded ${option === config.correctAnswer
                                                            ? 'bg-success/10 text-success border border-success/20'
                                                            : 'bg-muted/50'
                                                            }`}
                                                    >
                                                        {String.fromCharCode(65 + optIndex)}. {option}
                                                        {option === config.correctAnswer && ' ✓'}
                                                    </div>
                                                ))}
                                            </div>
                                        )}

                                        {config.tags && config.tags.length > 0 && (
                                            <div className="flex gap-1 mt-2">
                                                {config.tags.map((tag: string, tagIndex: number) => (
                                                    <Badge key={tagIndex} variant="outline" className="text-xs">
                                                        {tag}
                                                    </Badge>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </CardContent>
                </Card>
            </main>
        </div>
    );
};

export default AssessmentView;
