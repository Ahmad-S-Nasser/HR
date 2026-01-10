import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import {
    Search,
    Star,
    Award,
    TrendingUp,
    Users,
    FileText,
    Loader2,
    AlertCircle,
    Eye,
    Filter,
    Download
} from 'lucide-react';
import { candidatesApi, CandidateDto } from '@/services/api';
import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import ExportButton from '@/components/ExportButton';

const Candidates: React.FC = () => {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterRating, setFilterRating] = useState<string>('all');
    const [filterMatch, setFilterMatch] = useState<string>('all');
    const [selectedJobId, setSelectedJobId] = useState<string>('');
    const [downloadingId, setDownloadingId] = useState<string | null>(null);
    // Fetch candidates
    const { data, isLoading, error, refetch } = useQuery({
        queryKey: ['candidates', selectedJobId],
        queryFn: async () => {
            const result = await candidatesApi.getCandidates({
                jobId: selectedJobId || undefined,
                pageNumber: 1,
                pageSize: 100,
            });
            return result;
        },
    });

    const candidates: CandidateDto[] = data?.data?.items || [];

    // Filter candidates based on search and filters
    const filteredCandidates = candidates.filter((candidate) => {
        const matchesSearch = candidate.name.toLowerCase().includes(searchTerm.toLowerCase());

        const matchesRating =
            filterRating === 'all' ||
            (filterRating === 'high' && candidate.rating >= 4) ||
            (filterRating === 'medium' && candidate.rating >= 2 && candidate.rating < 4) ||
            (filterRating === 'low' && candidate.rating < 2);

        const matchValue = parseInt(candidate.match.toString().replace('%', ''));
        const matchesMatchScore =
            filterMatch === 'all' ||
            (filterMatch === 'excellent' && matchValue >= 90) ||
            (filterMatch === 'good' && matchValue >= 75 && matchValue < 90) ||
            (filterMatch === 'fair' && matchValue >= 50 && matchValue < 75) ||
            (filterMatch === 'poor' && matchValue < 50);

        return matchesSearch && matchesRating && matchesMatchScore;
    });

    // Calculate statistics
    const totalCandidates = candidates.length;
    const topCandidates = candidates.filter((c) => c.isTopThree).length;
    const avgRating = candidates.length > 0
        ? (candidates.reduce((sum, c) => sum + c.rating, 0) / candidates.length).toFixed(1)
        : '0';
    const avgMatch = candidates.length > 0
        ? Math.round(candidates.reduce((sum, c) => sum + parseInt(c.match.toString().replace('%', '')), 0) / candidates.length)
        : 0;

    const getRatingColor = (rating: number) => {
        if (rating >= 8) return 'text-green-600 bg-green-50';
        if (rating >= 6) return 'text-yellow-600 bg-yellow-50';
        return 'text-red-600 bg-red-50';
    };

    const handleDownloadCv = async (id: string) => {
        try {
            setDownloadingId(id);
            const result = await candidatesApi.downloadCv(id);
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
        } catch (error: any) {
            const serverError = error.response?.data?.errors?.[0];
            toast.error(serverError || error.message || 'Failed to download CV');
        } finally {
            setDownloadingId(null);
        }
    };

    const getMatchColor = (match: string) => {
        const matchValue = parseInt(match.replace('%', ''));
        if (matchValue >= 90) return 'text-green-600 bg-green-50';
        if (matchValue >= 75) return 'text-blue-600 bg-blue-50';
        if (matchValue >= 60) return 'text-yellow-600 bg-yellow-50';
        return 'text-red-600 bg-red-50';
    };

    const exportData = candidates.map(c => ({
        Name: c.name,
        Rating: c.rating,
        'Match Score': c.match,
        'Job Position': c.job?.title || 'N/A',
        Department: c.job?.department || 'N/A',
        'Top Candidate': c.isTopThree ? 'Yes' : 'No'
    }));

    return (
        <div className="space-y-6">
            {/* Header */}
            <div className="flex items-center justify-between">
                <div>
                    <h1 className="text-3xl font-bold">Candidates</h1>
                    <p className="text-muted-foreground mt-1">
                        Manage and review all candidate applications
                    </p>
                </div>
                <div className="flex gap-3">
                    <ExportButton
                        title="Candidates Report"
                        data={exportData}
                        fileName={`Candidates_${new Date().toISOString().split('T')[0]}`}
                    />
                </div>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Total Candidates</p>
                                <p className="text-3xl font-bold mt-2">{totalCandidates}</p>
                            </div>
                            <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
                                <Users className="h-6 w-6 text-primary" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Top Candidates</p>
                                <p className="text-3xl font-bold mt-2 text-yellow-600">{topCandidates}</p>
                            </div>
                            <div className="w-12 h-12 rounded-lg bg-yellow-50 flex items-center justify-center">
                                <Award className="h-6 w-6 text-yellow-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Avg Rating</p>
                                <p className="text-3xl font-bold mt-2">{avgRating}/10</p>
                            </div>
                            <div className="w-12 h-12 rounded-lg bg-blue-50 flex items-center justify-center">
                                <Star className="h-6 w-6 text-blue-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardContent className="p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-sm text-muted-foreground">Avg Match</p>
                                <p className="text-3xl font-bold mt-2">{avgMatch}%</p>
                            </div>
                            <div className="w-12 h-12 rounded-lg bg-green-50 flex items-center justify-center">
                                <TrendingUp className="h-6 w-6 text-green-600" />
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Filters */}
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                        <Filter className="h-5 w-5" />
                        Filter Candidates
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search by name..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-9"
                            />
                        </div>

                        <Select value={filterRating} onValueChange={setFilterRating}>
                            <SelectTrigger>
                                <SelectValue placeholder="Filter by Rating" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Ratings</SelectItem>
                                <SelectItem value="high">High (4-5)</SelectItem>
                                <SelectItem value="medium">Medium (2-4)</SelectItem>
                                <SelectItem value="low">Low (0-2)</SelectItem>
                            </SelectContent>
                        </Select>

                        <Select value={filterMatch} onValueChange={setFilterMatch}>
                            <SelectTrigger>
                                <SelectValue placeholder="Filter by Match" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Matches</SelectItem>
                                <SelectItem value="excellent">Excellent (90%+)</SelectItem>
                                <SelectItem value="good">Good (75-89%)</SelectItem>
                                <SelectItem value="fair">Fair (50-74%)</SelectItem>
                                <SelectItem value="poor">Poor (&lt;50%)</SelectItem>
                            </SelectContent>
                        </Select>

                        <Button
                            variant="outline"
                            onClick={() => {
                                setSearchTerm('');
                                setFilterRating('all');
                                setFilterMatch('all');
                            }}
                        >
                            Clear Filters
                        </Button>
                    </div>
                </CardContent>
            </Card>

            {/* Loading State */}
            {isLoading && (
                <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-primary mr-2" />
                    <span className="text-muted-foreground">Loading candidates...</span>
                </div>
            )}

            {/* Error State */}
            {error && !isLoading && (
                <Card>
                    <CardContent className="p-6">
                        <div className="flex flex-col items-center justify-center py-12">
                            <AlertCircle className="h-12 w-12 text-destructive mb-4" />
                            <p className="text-destructive mb-4">
                                {data?.errors?.[0] || 'Failed to load candidates'}
                            </p>
                            <Button onClick={() => refetch()}>Try Again</Button>
                        </div>
                    </CardContent>
                </Card>
            )}

            {/* Candidates Table */}
            {!isLoading && !error && (
                <Card>
                    <CardHeader>
                        <CardTitle className="flex items-center justify-between">
                            <span className="flex items-center gap-2">
                                <FileText className="h-5 w-5" />
                                Candidates List
                            </span>
                            <span className="text-sm font-normal text-muted-foreground">
                                Showing {filteredCandidates.length} of {totalCandidates} candidates
                            </span>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        {filteredCandidates.length === 0 ? (
                            <div className="text-center py-12">
                                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                                <p className="text-muted-foreground">
                                    {candidates.length === 0
                                        ? 'No candidates found. Applications will appear here once CVs are analyzed.'
                                        : 'No candidates match your filter criteria.'}
                                </p>
                            </div>
                        ) : (
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Candidate Name</TableHead>
                                        <TableHead className="text-center">Rating</TableHead>
                                        <TableHead className="text-center">Match Score</TableHead>
                                        <TableHead className="text-center">Status</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {filteredCandidates.map((candidate) => (
                                        <TableRow key={candidate.id}>
                                            <TableCell>
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                                                        <span className="font-semibold text-primary">
                                                            {candidate.name.charAt(0).toUpperCase()}
                                                        </span>
                                                    </div>
                                                    <div>
                                                        <p className="font-medium">{candidate.name}</p>
                                                        {candidate.isTopThree && (
                                                            <Badge variant="secondary" className="mt-1">
                                                                <Star className="h-3 w-3 mr-1" />
                                                                Top 3
                                                            </Badge>
                                                        )}
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell className="text-center">
                                                <Badge className={getRatingColor(candidate.rating)}>
                                                    {candidate.rating.toFixed(1)}/10
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-center">
                                                <Badge className={getMatchColor(candidate.match)}>
                                                    {candidate.match}%
                                                </Badge>
                                            </TableCell>
                                            <TableCell className="text-center">
                                                {candidate.isTopThree ? (
                                                    <Badge variant="default">Top Candidate</Badge>
                                                ) : (
                                                    <Badge variant="outline">Active</Badge>
                                                )}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <div className="flex justify-end gap-2">
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => handleDownloadCv(candidate.id)}
                                                        disabled={downloadingId === candidate.id}
                                                    >
                                                        {downloadingId === candidate.id ? (
                                                            <Loader2 className="h-4 w-4 animate-spin" />
                                                        ) : (
                                                            <Download className="h-4 w-4" />
                                                        )}
                                                    </Button>
                                                    <Button
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => navigate(`/admin/candidates/${candidate.id}`)}
                                                    >
                                                        <Eye className="h-4 w-4 mr-2" />
                                                        View Details
                                                    </Button>
                                                </div>
                                            </TableCell>
                                        </TableRow>
                                    ))}
                                </TableBody>
                            </Table>
                        )}
                    </CardContent>
                </Card>
            )}
        </div>
    );
};

export default Candidates;
