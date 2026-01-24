import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow,
} from '@/components/ui/table';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
    Search,
    Plus,
    Filter,
    MoreHorizontal,
    Calendar,
    Clock,
    Video,
    MapPin,
    Phone,
    Eye,

    Edit,
    ChevronLeft,
    ChevronRight,
    X
} from 'lucide-react';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { interviewsApi } from '@/services/api/interviewsApi';
import { InterviewListVM, InterviewStatus, InterviewRound } from '@/services/api/types';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import ExportButton from '@/components/ExportButton';

const InterviewsList: React.FC = () => {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [interviews, setInterviews] = useState<InterviewListVM[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const [statusFilter, setStatusFilter] = useState<string>('all');
    const [roundFilter, setRoundFilter] = useState<string>('all');
    const [pageNumber, setPageNumber] = useState(1);
    const [totalPages, setTotalPages] = useState(1);

    useEffect(() => {
        fetchInterviews();
    }, [statusFilter, roundFilter, pageNumber]);

    const fetchInterviews = async () => {
        try {
            setLoading(true);
            const request: any = {
                pageNumber: pageNumber,
                pageSize: 10
            };

            if (statusFilter !== 'all') request.status = statusFilter;
            if (roundFilter !== 'all') request.round = roundFilter;

            const result = await interviewsApi.getInterviews(request);
            if (result.isSuccess && result.data?.items) {
                setInterviews(result.data.items);
                setTotalPages(result.data.totalPages);
            } else {
                toast({
                    title: "Error",
                    description: "Failed to fetch interviews",
                    variant: "destructive"
                });
            }
        } catch (error) {
            console.error("Error fetching interviews:", error);
            toast({
                title: "Error",
                description: "An unexpected error occurred",
                variant: "destructive"
            });
        } finally {
            setLoading(false);
        }
    };

    const getStatusBadge = (status: string) => {
        switch (status) {
            case 'Scheduled': return <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">Scheduled</Badge>;
            case 'InProgress': return <Badge variant="outline" className="bg-yellow-50 text-yellow-700 border-yellow-200">In Progress</Badge>;
            case 'Completed': return <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Completed</Badge>;
            case 'Cancelled': return <Badge variant="outline" className="bg-red-50 text-red-700 border-red-200">Cancelled</Badge>;
            default: return <Badge variant="outline">{status}</Badge>;
        }
    };

    const handleClearFilters = () => {
        setSearchTerm('');
        setStatusFilter('all');
        setRoundFilter('all');
        setPageNumber(1);
    };

    const handlePageChange = (newPage: number) => {
        if (newPage >= 1 && newPage <= totalPages) {
            setPageNumber(newPage);
        }
    };

    const getTypeIcon = (type: string) => {
        switch (type) {
            case 'Online': return <Video className="h-4 w-4" />;
            case 'InPerson': return <MapPin className="h-4 w-4" />;
            case 'Phone': return <Phone className="h-4 w-4" />;
            default: return <Video className="h-4 w-4" />;
        }
    };

    const fetchAllInterviewsForExport = async () => {
        try {
            const request: any = {
                pageNumber: 1,
                pageSize: 1000
            };
            if (statusFilter !== 'all') request.status = statusFilter;
            if (roundFilter !== 'all') request.round = roundFilter;

            const result = await interviewsApi.getInterviews(request);
            if (result.isSuccess && result.data?.items) {
                return result.data.items.map(i => ({
                    Title: i.title,
                    'Job Title': i.jobTitle,
                    'Candidate Name': i.candidateName,
                    'Scheduled Date': format(new Date(i.scheduledDate), 'MMM d, yyyy h:mm a'),
                    Duration: `${i.duration}m`,
                    Round: i.round,
                    Type: i.type,
                    Status: i.status
                }));
            }
            return [];
        } catch (error) {
            console.error("Error fetching interviews for export:", error);
            return [];
        }
    };

    const filteredInterviews = interviews.filter(interview =>
        interview.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        interview.candidateName.toLowerCase().includes(searchTerm.toLowerCase()) ||
        interview.jobTitle.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // Extract unique jobs for filter
    const uniqueJobs = Array.from(new Set(interviews.map(i => i.jobTitle).filter(Boolean)));
    const handleFilterChange = (key: string, value: string) => {
        if (key === 'searchTerm') setSearchTerm(value);
        else if (key === 'jobId') {
            // Logic to filter by job can be added here if backend supports it or via local filter override
            // For now let's just keep the UI structure
        }
        else if (key === 'type') setRoundFilter(value); // Mapping UI filter to state
        else if (key === 'status') setStatusFilter(value);
    };

    return (
        <div className="min-h-screen bg-gray-50/50">
            <title>Interviews | Hyrme Admin</title>

            {/* Premium Header */}
            <div className="bg-white border-b border-border/40 pb-8 pt-6 px-6 md:px-8">
                <div className="max-w-7xl mx-auto">
                    <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
                        <div>
                            <h1 className="text-3xl font-bold tracking-tight text-foreground bg-clip-text text-transparent bg-gradient-to-r from-gray-900 to-gray-600">
                                Interviews
                            </h1>
                            <p className="text-muted-foreground mt-1 text-lg">
                                Schedule and manage candidate interviews
                            </p>
                        </div>
                        <div className="flex gap-3">
                            <ExportButton
                                title="Report"
                                fetchData={fetchAllInterviewsForExport}
                                fileName={`Interviews_${new Date().toISOString().split('T')[0]}`}
                            />
                            <Button
                                onClick={() => navigate('/admin/interviews/create')}
                                className="bg-gradient-to-r from-primary to-primary/90 hover:from-primary/90 hover:to-primary shadow-md hover:shadow-lg transition-all"
                            >
                                <Plus className="h-4 w-4 mr-2" />
                                Schedule Interview
                            </Button>
                        </div>
                    </div>

                    {/* Filters */}
                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-1">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search interviews..."
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                                className="pl-10 bg-gray-50 border-gray-200 focus:bg-white transition-colors"
                            />
                        </div>
                        <Select onValueChange={(val) => { /* Implement job filter if needed */ }}>
                            <SelectTrigger className="bg-gray-50 border-gray-200">
                                <Clock className="h-4 w-4 mr-2 text-muted-foreground" />
                                <SelectValue placeholder="Filter by Job" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Jobs</SelectItem>
                                {uniqueJobs.map(job => (
                                    <SelectItem key={job} value={job}>{job}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Select value={roundFilter} onValueChange={setRoundFilter}>
                            <SelectTrigger className="bg-gray-50 border-gray-200">
                                <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
                                <SelectValue placeholder="Filter by Round" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Rounds</SelectItem>
                                {Object.values(InterviewRound).map((round) => (
                                    <SelectItem key={round} value={round}>{round}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                            <SelectTrigger className="bg-gray-50 border-gray-200">
                                <Filter className="h-4 w-4 mr-2 text-muted-foreground" />
                                <SelectValue placeholder="Filter by Status" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="all">All Status</SelectItem>
                                {Object.values(InterviewStatus).map((status) => (
                                    <SelectItem key={status} value={status}>{status}</SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </div>
                </div>
            </div>

            <main className="max-w-7xl mx-auto px-6 py-8">
                {loading ? (
                    <div className="flex flex-col items-center justify-center py-24 text-center">
                        <Button variant="ghost" className="h-10 w-10 animate-spin text-primary mb-4 p-0 pointer-events-none">
                            <Clock className="h-8 w-8" />
                        </Button>
                        <h3 className="text-lg font-medium text-foreground">Loading interviews...</h3>
                    </div>
                ) : (
                    <div className="grid gap-4">
                        {filteredInterviews.length === 0 ? (
                            <div className="text-center py-16 bg-white rounded-xl border border-dashed border-gray-300">
                                <Calendar className="h-12 w-12 text-gray-300 mx-auto mb-3" />
                                <h3 className="text-lg font-medium text-foreground">No interviews found</h3>
                                <p className="text-muted-foreground max-w-sm mx-auto mt-2">
                                    No scheduled interviews match your filters.
                                </p>
                            </div>
                        ) : (
                            filteredInterviews.map((interview) => (
                                <Card key={interview.id} className="hover:shadow-md transition-all duration-200 border-border/60 hover:border-primary/30 group">
                                    <div className="p-6 flex flex-col md:flex-row md:items-center gap-6">
                                        <div className="flex-1">
                                            <div className="flex items-start justify-between md:justify-start gap-4 mb-2">
                                                <h3 className="text-lg font-bold text-foreground group-hover:text-primary transition-colors">
                                                    {interview.title}
                                                </h3>
                                                <Badge variant={
                                                    interview.status === 'Scheduled' ? 'default' :
                                                        interview.status === 'Completed' ? 'secondary' : 'outline'
                                                } className="capitalize">
                                                    {interview.status}
                                                </Badge>
                                            </div>

                                            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground mt-2">
                                                <div className="flex items-center gap-1.5">
                                                    <Clock className="h-3.5 w-3.5" />
                                                    {interview.jobTitle}
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <Plus className="h-3.5 w-3.5" />
                                                    {interview.candidateName}
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <Calendar className="h-3.5 w-3.5" />
                                                    {new Date(interview.scheduledDate).toLocaleString()}
                                                </div>
                                                <div className="flex items-center gap-1.5">
                                                    <Clock className="h-3.5 w-3.5" />
                                                    {interview.duration} mins
                                                </div>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-2 pt-4 md:pt-0 border-t md:border-t-0 border-border/50 shrink-0">
                                            <Button variant="ghost" size="sm" onClick={() => navigate(`/admin/interviews/${interview.id}/view`)}>
                                                <Eye className="h-4 w-4 mr-2" />
                                                View
                                            </Button>
                                            <Button variant="ghost" size="sm" onClick={() => navigate(`/admin/interviews/${interview.id}/edit`)}>
                                                <Video className="h-4 w-4 mr-2" />
                                                Join
                                            </Button>
                                        </div>
                                    </div>
                                </Card>
                            ))
                        )}
                    </div>
                )}
            </main>
        </div>
    );
};

export default InterviewsList;
