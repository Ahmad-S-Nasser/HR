import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { ArrowLeft, Users, Plus, X } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { assessmentsApi, candidatesApi, AssessmentVM, CandidateAssignmentVM, CandidateDto } from '@/services/api';
import { toast } from 'sonner';

const AssessmentAssign: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [assessment, setAssessment] = useState<AssessmentVM | null>(null);
    const [assignedCandidates, setAssignedCandidates] = useState<CandidateAssignmentVM[]>([]);
    const [availableCandidates, setAvailableCandidates] = useState<CandidateDto[]>([]);
    const [selectedCandidates, setSelectedCandidates] = useState<string[]>([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const [assigning, setAssigning] = useState(false);

    useEffect(() => {
        const fetchData = async () => {
            if (!id) return;

            try {
                setLoading(true);

                // Fetch assessment details
                const assessmentResult = await assessmentsApi.getAssessment(id);
                if (assessmentResult.isSuccess && assessmentResult.data) {
                    setAssessment(assessmentResult.data);

                    // Fetch candidates for the same job
                    const candidatesResult = await candidatesApi.getCandidates({
                        jobId: assessmentResult.data.jobId,
                        pageNumber: 1,
                        pageSize: 100
                    });

                    if (candidatesResult.isSuccess && candidatesResult.candidates?.items) {
                        setAvailableCandidates(candidatesResult.candidates.items);
                    }
                }

                // Fetch assigned candidates
                const assignedResult = await assessmentsApi.getAssignedCandidates(id);
                if (assignedResult.isSuccess && assignedResult.data) {
                    setAssignedCandidates(assignedResult.data);
                }
            } catch (error) {
                console.error('Error fetching data:', error);
                toast.error('Failed to load data');
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, [id]);

    const isAssigned = (candidateId: string) => {
        return assignedCandidates.some(ac => ac.candidateId === candidateId);
    };

    const toggleCandidate = (candidateId: string) => {
        setSelectedCandidates(prev =>
            prev.includes(candidateId)
                ? prev.filter(id => id !== candidateId)
                : [...prev, candidateId]
        );
    };

    const handleAssign = async () => {
        if (!id || selectedCandidates.length === 0) return;

        try {
            setAssigning(true);
            const result = await assessmentsApi.assignCandidates({
                assessmentId: id,
                candidateIds: selectedCandidates
            });

            if (result.isSuccess) {
                toast.success(`Assigned ${result.assignedCount} candidate(s) successfully`);

                // Refresh assigned candidates
                const assignedResult = await assessmentsApi.getAssignedCandidates(id);
                if (assignedResult.isSuccess && assignedResult.data) {
                    setAssignedCandidates(assignedResult.data);
                }

                setSelectedCandidates([]);
            } else {
                toast.error(result.errors?.[0] || 'Failed to assign candidates');
            }
        } catch (error) {
            console.error('Error assigning candidates:', error);
            toast.error('Failed to assign candidates');
        } finally {
            setAssigning(false);
        }
    };

    const handleUnassign = async (candidateId: string) => {
        if (!id) return;

        try {
            const result = await assessmentsApi.unassignCandidate(id, candidateId);
            if (result.isSuccess) {
                toast.success('Candidate unassigned successfully');
                setAssignedCandidates(prev => prev.filter(ac => ac.candidateId !== candidateId));
            } else {
                toast.error(result.errors?.[0] || 'Failed to unassign candidate');
            }
        } catch (error) {
            console.error('Error unassigning candidate:', error);
            toast.error('Failed to unassign candidate');
        }
    };

    const filteredCandidates = availableCandidates.filter(c =>
        !isAssigned(c.id) &&
        c.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    if (loading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
                    <p className="mt-4 text-muted-foreground">Loading...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            <title>Assign Candidates | Hyrme Admin</title>
            <meta name="description" content="Assign candidates to assessment" />

            <main className="max-w-7xl mx-auto px-6 py-8">
                <Button
                    variant="ghost"
                    onClick={() => navigate(`/admin/assessments/${id}/view`)}
                    className="mb-4">
                    <ArrowLeft className="h-4 w-4 mr-2" />
                    Back to Assessment
                </Button>

                <div className="mb-8">
                    <h1 className="text-3xl font-bold text-foreground mb-2">Assign Candidates</h1>
                    {assessment && (
                        <p className="text-muted-foreground">{assessment.title}</p>
                    )}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Available Candidates */}
                    <Card>
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <Users className="h-5 w-5" />
                                Available Candidates ({filteredCandidates.length})
                            </CardTitle>
                            <CardDescription>
                                Candidates from the same job vacancy
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Input
                                placeholder="Search candidates by name..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="mb-4"
                            />

                            <div className="space-y-2 max-h-[500px] overflow-y-auto">
                                {filteredCandidates.map(candidate => (
                                    <div
                                        key={candidate.id}
                                        className="flex items-center justify-between p-3 border rounded-lg hover:bg-muted/50"
                                    >
                                        <div className="flex items-center gap-3">
                                            <Checkbox
                                                checked={selectedCandidates.includes(candidate.id)}
                                                onCheckedChange={() => toggleCandidate(candidate.id)}
                                            />
                                            <div>
                                                <p className="font-medium text-sm">{candidate.name}</p>
                                                <div className="flex gap-2 mt-1">
                                                    <Badge variant="outline" className="text-xs">
                                                        Rating: {candidate.rating}
                                                    </Badge>
                                                    <Badge variant="outline" className="text-xs">
                                                        Match: {candidate.match}
                                                    </Badge>
                                                    {candidate.isTopThree && (
                                                        <Badge className="text-xs">Top 3</Badge>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                {filteredCandidates.length === 0 && (
                                    <div className="text-center py-8 text-muted-foreground">
                                        {searchTerm ? 'No candidates found matching your search' : 'No available candidates'}
                                    </div>
                                )}
                            </div>

                            {selectedCandidates.length > 0 && (
                                <Button
                                    onClick={handleAssign}
                                    disabled={assigning}
                                    className="w-full mt-4"
                                >
                                    <Plus className="h-4 w-4 mr-2" />
                                    {assigning ? 'Assigning...' : `Assign ${selectedCandidates.length} Candidate(s)`}
                                </Button>
                            )}
                        </CardContent>
                    </Card>

                    {/* Assigned Candidates */}
                    <Card>
                        <CardHeader>
                            <CardTitle>Assigned Candidates ({assignedCandidates.length})</CardTitle>
                            <CardDescription>
                                Candidates currently assigned to this assessment
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <div className="space-y-2 max-h-[500px] overflow-y-auto">
                                {assignedCandidates.map(ac => (
                                    <div
                                        key={ac.candidateId}
                                        className="flex items-center justify-between p-3 border rounded-lg"
                                    >
                                        <div>
                                            <p className="font-medium text-sm">{ac.candidateName}</p>
                                            <div className="flex items-center gap-2 mt-1">
                                                <Badge variant="outline" className="text-xs">{ac.status}</Badge>
                                                <span className="text-xs text-muted-foreground">
                                                    Assigned: {new Date(ac.assignedDate).toLocaleDateString()}
                                                </span>
                                            </div>
                                            {ac.score !== null && ac.score !== undefined && (
                                                <p className="text-xs text-muted-foreground mt-1">
                                                    Score: {ac.score}
                                                </p>
                                            )}
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="sm"
                                            onClick={() => handleUnassign(ac.candidateId)}
                                        >
                                            <X className="h-4 w-4" />
                                        </Button>
                                    </div>
                                ))}

                                {assignedCandidates.length === 0 && (
                                    <div className="text-center py-8 text-muted-foreground">
                                        No candidates assigned yet
                                    </div>
                                )}
                            </div>
                        </CardContent>
                    </Card>
                </div>
            </main>
        </div>
    );
};

export default AssessmentAssign;
