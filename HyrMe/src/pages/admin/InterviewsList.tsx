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

    return (
        <div className="p-8 space-y-8 bg-gray-50/50 min-h-screen">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight text-gray-900">Interviews</h1>
                    <p className="text-muted-foreground mt-2">Manage and schedule candidate interviews</p>
                </div>
                <div className="flex items-center gap-3">
                    <ExportButton
                        title="Interviews Report"
                        fetchData={fetchAllInterviewsForExport}
                        fileName={`Interviews_${new Date().toISOString().split('T')[0]}`}
                    />
                    <Button onClick={() => navigate('/admin/interviews/create')} className="bg-primary hover:bg-primary/90">
                        <Plus className="mr-2 h-4 w-4" /> Schedule Interview
                    </Button>
                </div>
            </div>

            <Card className="border-none shadow-sm">
                <CardHeader className="pb-4">
                    <div className="flex items-center justify-between gap-4">
                        <div className="relative flex-1 max-w-sm">
                            <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                            <Input
                                placeholder="Search interviews..."
                                className="pl-9"
                                value={searchTerm}
                                onChange={(e) => setSearchTerm(e.target.value)}
                            />
                        </div>
                        <div className="flex items-center gap-2">
                            <Select value={statusFilter} onValueChange={setStatusFilter}>
                                <SelectTrigger className="w-[150px]">
                                    <Filter className="mr-2 h-4 w-4 text-muted-foreground" />
                                    <SelectValue placeholder="Status" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Status</SelectItem>
                                    {Object.values(InterviewStatus).map((status) => (
                                        <SelectItem key={status} value={status}>{status}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>

                            <Select value={roundFilter} onValueChange={setRoundFilter}>
                                <SelectTrigger className="w-[150px]">
                                    <Filter className="mr-2 h-4 w-4 text-muted-foreground" />
                                    <SelectValue placeholder="Round" />
                                </SelectTrigger>
                                <SelectContent>
                                    <SelectItem value="all">All Rounds</SelectItem>
                                    {Object.values(InterviewRound).map((round) => (
                                        <SelectItem key={round} value={round}>{round}</SelectItem>
                                    ))}
                                </SelectContent>
                            </Select>
                        </div>
                        {(statusFilter !== 'all' || roundFilter !== 'all' || searchTerm) && (
                            <Button
                                variant="ghost"
                                onClick={handleClearFilters}
                                className="h-10 px-3 text-muted-foreground hover:text-foreground"
                            >
                                <X className="mr-2 h-4 w-4" />
                                Clear Filters
                            </Button>
                        )}
                    </div>
                </CardHeader>
                <CardContent>
                    <div className="rounded-md border">
                        <Table>
                            <TableHeader>
                                <TableRow className="bg-muted/50">
                                    <TableHead>Interview Details</TableHead>
                                    <TableHead>Candidate</TableHead>
                                    <TableHead>Date & Time</TableHead>
                                    <TableHead>Round</TableHead>
                                    <TableHead>Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {loading ? (
                                    Array.from({ length: 5 }).map((_, index) => (
                                        <TableRow key={index}>
                                            <TableCell><Skeleton className="h-12 w-[200px]" /></TableCell>
                                            <TableCell><Skeleton className="h-4 w-[150px]" /></TableCell>
                                            <TableCell><Skeleton className="h-8 w-[150px]" /></TableCell>
                                            <TableCell><Skeleton className="h-6 w-[100px]" /></TableCell>
                                            <TableCell><Skeleton className="h-6 w-[100px]" /></TableCell>
                                            <TableCell className="text-right"><Skeleton className="h-8 w-8 ml-auto" /></TableCell>
                                        </TableRow>
                                    ))
                                ) : filteredInterviews.length === 0 ? (
                                    <TableRow>
                                        <TableCell colSpan={6} className="h-64 text-center">
                                            <div className="flex flex-col items-center justify-center text-muted-foreground">
                                                <div className="bg-muted/50 p-4 rounded-full mb-4">
                                                    <Search className="h-8 w-8" />
                                                </div>
                                                <p className="text-lg font-medium text-gray-900">No interviews found</p>
                                                <p className="text-sm mt-1">Try adjusting your search or filters</p>
                                                {(statusFilter !== 'all' || roundFilter !== 'all' || searchTerm) && (
                                                    <Button
                                                        variant="link"
                                                        onClick={handleClearFilters}
                                                        className="mt-2 text-primary"
                                                    >
                                                        Clear all filters
                                                    </Button>
                                                )}
                                            </div>
                                        </TableCell>
                                    </TableRow>
                                ) : (
                                    filteredInterviews.map((interview) => (
                                        <TableRow key={interview.id} className="hover:bg-muted/5">
                                            <TableCell>
                                                <div className="flex flex-col">
                                                    <span className="font-medium text-gray-900">{interview.title}</span>
                                                    <span className="text-sm text-muted-foreground">{interview.jobTitle}</span>
                                                    <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                                                        {getTypeIcon(interview.type)}
                                                        <span>{interview.type}</span>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="font-medium">{interview.candidateName}</div>
                                            </TableCell>
                                            <TableCell>
                                                <div className="flex flex-col text-sm">
                                                    <div className="flex items-center gap-2">
                                                        <Calendar className="h-3 w-3 text-muted-foreground" />
                                                        <span>{format(new Date(interview.scheduledDate), 'MMM d, yyyy')}</span>
                                                    </div>
                                                    <div className="flex items-center gap-2 mt-1">
                                                        <Clock className="h-3 w-3 text-muted-foreground" />
                                                        <span>{format(new Date(interview.scheduledDate), 'h:mm a')} ({interview.duration}m)</span>
                                                    </div>
                                                </div>
                                            </TableCell>
                                            <TableCell>
                                                <Badge variant="secondary" className="font-normal">
                                                    {interview.round}
                                                </Badge>
                                            </TableCell>
                                            <TableCell>
                                                {getStatusBadge(interview.status)}
                                            </TableCell>
                                            <TableCell className="text-right">
                                                <DropdownMenu>
                                                    <DropdownMenuTrigger asChild>
                                                        <Button variant="ghost" className="h-8 w-8 p-0">
                                                            <span className="sr-only">Open menu</span>
                                                            <MoreHorizontal className="h-4 w-4" />
                                                        </Button>
                                                    </DropdownMenuTrigger>
                                                    <DropdownMenuContent align="end">
                                                        <DropdownMenuItem onClick={() => navigate(`/admin/interviews/${interview.id}/view`)}>
                                                            <Eye className="mr-2 h-4 w-4" /> View Details
                                                        </DropdownMenuItem>
                                                        <DropdownMenuItem onClick={() => navigate(`/admin/interviews/${interview.id}/edit`)}>
                                                            <Edit className="mr-2 h-4 w-4" /> Edit Interview
                                                        </DropdownMenuItem>
                                                    </DropdownMenuContent>
                                                </DropdownMenu>
                                            </TableCell>
                                        </TableRow>
                                    ))
                                )}
                            </TableBody>
                        </Table>
                    </div>


                    {/* Pagination */}
                    {!loading && totalPages > 1 && (
                        <div className="flex items-center justify-between mt-4">
                            <div className="text-sm text-muted-foreground">
                                Page {pageNumber} of {totalPages}
                            </div>
                            <div className="flex items-center gap-2">
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handlePageChange(pageNumber - 1)}
                                    disabled={pageNumber === 1}
                                >
                                    <ChevronLeft className="h-4 w-4" />
                                    Previous
                                </Button>
                                <Button
                                    variant="outline"
                                    size="sm"
                                    onClick={() => handlePageChange(pageNumber + 1)}
                                    disabled={pageNumber === totalPages}
                                >
                                    Next
                                    <ChevronRight className="h-4 w-4" />
                                </Button>
                            </div>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
    );
};

export default InterviewsList;
