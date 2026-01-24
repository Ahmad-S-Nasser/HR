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
    // Determine rating range based on filter
    let minRating: number | undefined;
    let maxRating: number | undefined;

    if (filterRating === 'high') minRating = 4;
    else if (filterRating === 'medium') { minRating = 2; maxRating = 4; }
    else if (filterRating === 'low') { maxRating = 2; }

    // Fetch candidates
    const { data, isLoading, error, refetch } = useQuery({
        queryKey: ['candidates', selectedJobId, searchTerm, filterRating], // Add filters to queryKey
        queryFn: async () => {
            const result = await candidatesApi.getCandidates({
                jobId: selectedJobId || undefined,
                pageNumber: 1,
                pageSize: 100,
                searchTerm: searchTerm || undefined,
                minRating,
                maxRating
            });
            return result;
        },
    });

    const candidates: CandidateDto[] = data?.data?.items || [];

    // Filter candidates based on Match (Client side for now as backend requires schema update for string filtering)
    const filteredCandidates = candidates.filter((candidate) => {
        const matchValue = parseInt(candidate.match.toString().replace('%', ''));
        const matchesMatchScore =
            filterMatch === 'all' ||
            (filterMatch === 'excellent' && matchValue >= 90) ||
            (filterMatch === 'good' && matchValue >= 75 && matchValue < 90) ||
            (filterMatch === 'fair' && matchValue >= 50 && matchValue < 75) ||
            (filterMatch === 'poor' && matchValue < 50);

        return matchesMatchScore;
    });

    // Calculate statistics (based on fetched data)
    const totalCandidates = data?.data?.totalCount || candidates.length;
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
        <div className="min-h-screen bg-gray-50/50">

            {/* Header */}
            <div className="bg-white border-b border-border/40 pb-8 pt-6 px-6 md:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight text-foreground bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600">
                                Candidate Database
                            </h1>
                            <p className="text-muted-foreground mt-1 text-lg">
                                Manage and review all candidate applications across your company
                            </p>
                        </div>
                        <div className="flex items-center gap-3">
                            <ExportButton
                                title="Report"
                                data={exportData}
                                fileName={`Candidates_${new Date().toISOString().split('T')[0]}`}
                            />
                        </div>
                    </div>

                    {/* Statistics Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
                        <Card className="border-border/60 shadow-sm bg-white/50 backdrop-blur-sm">
                            <CardContent className="p-4 flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Total Candidates</p>
                                    <p className="text-2xl font-bold mt-1 text-foreground">{totalCandidates}</p>
                                </div>
                                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                    <Users className="h-5 w-5" />
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-border/60 shadow-sm bg-white/50 backdrop-blur-sm">
                            <CardContent className="p-4 flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Top Candidates</p>
                                    <p className="text-2xl font-bold mt-1 text-yellow-600">{topCandidates}</p>
                                </div>
                                <div className="w-10 h-10 rounded-full bg-yellow-50 flex items-center justify-center text-yellow-600">
                                    <Award className="h-5 w-5" />
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-border/60 shadow-sm bg-white/50 backdrop-blur-sm">
                            <CardContent className="p-4 flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Avg Rating</p>
                                    <p className="text-2xl font-bold mt-1 text-blue-600">{avgRating}/10</p>
                                </div>
                                <div className="w-10 h-10 rounded-full bg-blue-50 flex items-center justify-center text-blue-600">
                                    <Star className="h-5 w-5" />
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="border-border/60 shadow-sm bg-white/50 backdrop-blur-sm">
                            <CardContent className="p-4 flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-muted-foreground">Avg Match</p>
                                    <p className="text-2xl font-bold mt-1 text-green-600">{avgMatch}%</p>
                                </div>
                                <div className="w-10 h-10 rounded-full bg-green-50 flex items-center justify-center text-green-600">
                                    <TrendingUp className="h-5 w-5" />
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Filters */}
                    <div className="flex flex-col md:flex-row gap-4">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search by name..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-9 bg-gray-50 border-gray-200 focus:bg-white transition-colors"
                            />
                        </div>

                        <Select value={filterRating} onValueChange={setFilterRating}>
                            <SelectTrigger className="w-[180px] bg-gray-50 border-gray-200">
                                <SelectValue placeholder="Rating" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Ratings</SelectItem>
                                <SelectItem value="high">High (4-5)</SelectItem>
                                <SelectItem value="medium">Medium (2-4)</SelectItem>
                                <SelectItem value="low">Low (0-2)</SelectItem>
                            </SelectContent>
                        </Select>

                        <Select value={filterMatch} onValueChange={setFilterMatch}>
                            <SelectTrigger className="w-[180px] bg-gray-50 border-gray-200">
                                <SelectValue placeholder="Match Score" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Matches</SelectItem>
                                <SelectItem value="excellent">Excellent (90%+)</SelectItem>
                                <SelectItem value="good">Good (75-89%)</SelectItem>
                                <SelectItem value="fair">Fair (50-74%)</SelectItem>
                                <SelectItem value="poor">Poor (&lt;50%)</SelectItem>
                            </SelectContent>
                        </Select>

                        {(searchTerm || filterRating !== 'all' || filterMatch !== 'all') && (
                            <Button
                                variant="ghost"
                                onClick={() => {
                                    setSearchTerm('');
                                    setFilterRating('all');
                                    setFilterMatch('all');
                                }}
                                className="text-muted-foreground hover:text-foreground"
                            >
                                Clear
                            </Button>
                        )}
                    </div>
                </div>
            </div>

            <main className="max-w-7xl mx-auto px-6 py-8">
                {/* Loading State */}
                {isLoading && (
                    <div className="flex flex-col items-center justify-center py-24 text-center">
                        <Loader2 className="h-10 w-10 animate-spin text-primary mb-4" />
                        <h3 className="text-lg font-medium text-foreground">Loading candidates...</h3>
                    </div>
                )}

                {/* Error State */}
                {error && !isLoading && (
                    <div className="flex flex-col items-center justify-center py-24 text-center bg-white rounded-lg border border-red-100 p-8 shadow-sm">
                        <AlertCircle className="h-10 w-10 text-red-500 mb-4" />
                        <h3 className="text-lg font-medium text-destructive mb-2">Error Loading Candidates</h3>
                        <p className="text-muted-foreground mb-6 max-w-md">{data?.errors?.[0] || 'Unknown error occurred'}</p>
                        <Button variant="outline" onClick={() => refetch()}>Try Again</Button>
                    </div>
                )}

                {/* Candidates Table */}
                {!isLoading && !error && (
                    <Card className="border-border/60 shadow-sm overflow-hidden">
                        <div className="p-0">
                            {filteredCandidates.length === 0 ? (
                                <div className="text-center py-24">
                                    <Users className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                                    <h3 className="text-lg font-medium text-gray-900 mb-1">No candidates found</h3>
                                    <p className="text-gray-500">
                                        {candidates.length === 0
                                            ? 'No applications received yet.'
                                            : 'Try adjusting your search or filters.'}
                                    </p>
                                </div>
                            ) : (
                                <Table>
                                    <TableHeader className="bg-gray-50/50">
                                        <TableRow className="border-border/50 hover:bg-transparent">
                                            <TableHead className="font-semibold text-gray-600 pl-6">Candidate</TableHead>
                                            <TableHead className="text-center font-semibold text-gray-600">Rating</TableHead>
                                            <TableHead className="text-center font-semibold text-gray-600">Match</TableHead>
                                            <TableHead className="text-center font-semibold text-gray-600">Status</TableHead>
                                            <TableHead className="text-right font-semibold text-gray-600 pr-6">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {filteredCandidates.map((candidate) => (
                                            <TableRow key={candidate.id} className="border-border/50 hover:bg-gray-50/50 transition-colors">
                                                <TableCell className="pl-6 py-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary/10 to-primary/5 flex items-center justify-center border border-primary/10">
                                                            <span className="font-bold text-primary text-sm">
                                                                {candidate.name.charAt(0).toUpperCase()}
                                                            </span>
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-foreground">{candidate.name}</p>
                                                            {candidate.isTopThree && (
                                                                <div className="flex items-center gap-1 mt-0.5">
                                                                    <Star className="h-3 w-3 text-yellow-500 fill-yellow-500" />
                                                                    <span className="text-xs font-medium text-yellow-600">Top Candidate</span>
                                                                </div>
                                                            )}
                                                        </div>
                                                    </div>
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    <Badge variant="outline" className={`${getRatingColor(candidate.rating)} border-current/20`}>
                                                        {candidate.rating.toFixed(1)}/10
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    <Badge variant="outline" className={`${getMatchColor(candidate.match)} border-current/20`}>
                                                        {candidate.match}%
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-center">
                                                    {candidate.isTopThree ? (
                                                        <Badge className="bg-primary/10 text-primary hover:bg-primary/20 border-primary/20 shadow-none">Top 3</Badge>
                                                    ) : (
                                                        <Badge variant="secondary" className="bg-gray-100 text-gray-600">Active</Badge>
                                                    )}
                                                </TableCell>
                                                <TableCell className="text-right pr-6">
                                                    <div className="flex justify-end gap-2">
                                                        <Button
                                                            variant="ghost"
                                                            size="sm"
                                                            className="text-gray-500 hover:text-primary"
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
                                                            className="text-gray-500 hover:text-primary"
                                                            onClick={() => navigate(`/admin/candidates/${candidate.id}`)}
                                                        >
                                                            <Eye className="h-4 w-4 mr-2" />
                                                            Details
                                                        </Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            )}
                        </div>
                    </Card>
                )}
            </main>
        </div>
    );
};

export default Candidates;
