import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, Trash2, ArrowRight, Bookmark, Building, MapPin, Clock } from 'lucide-react';
import { bookmarksApi, BookmarkedJobVM } from '@/services/api/bookmarksApi';
import { toast } from 'sonner';
import { API_BASE_URL_EXPORT } from '@/services/api/apiClient';

const BookmarkedVacancies: React.FC = () => {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(true);
    const [bookmarks, setBookmarks] = useState<BookmarkedJobVM[]>([]);
    const [totalCount, setTotalCount] = useState(0);

    const fetchBookmarks = async () => {
        try {
            setIsLoading(true);
            const result = await bookmarksApi.getBookmarks(1, 50); // Fetch up to 50 for now
            if (result.isSuccess && result.data) {
                setBookmarks(result.data.items);
                setTotalCount(result.data.totalCount);
            } else {
                toast.error("Failed to load saved jobs.");
            }
        } catch (error) {
            console.error("Failed to fetch bookmarks", error);
            toast.error("An error occurred while loading bookmarks.");
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchBookmarks();
    }, []);

    const handleRemoveBookmark = async (e: React.MouseEvent, jobId: string) => {
        e.stopPropagation();
        try {
            const result = await bookmarksApi.deleteBookmark(jobId);
            if (result.isSuccess) {
                toast.success("Job removed from bookmarks.");
                // Optimistically update UI
                setBookmarks(prev => prev.filter(b => b.id !== jobId));
                setTotalCount(prev => prev - 1);
            } else {
                toast.error("Failed to remove bookmark.");
            }
        } catch (error) {
            console.error("Failed to remove bookmark", error);
            toast.error("An error occurred.");
        }
    };

    const getTypeName = (type: any) => {
        if (!type) return null;
        switch (String(type)) {
            case '1': return 'Full-time';
            case '2': return 'Part-time';
            case '3': return 'Contract';
            case '4': return 'Internship';
            case '5': return 'Freelance';
            default: return String(type);
        }
    };

    return (
        <div className="min-h-screen bg-background">
            <Navbar />

            <main className="max-w-7xl mx-auto px-6 py-8">
                <div className="flex items-center justify-between mb-8">
                    <div>
                        <h1 className="text-3xl font-bold text-foreground flex items-center gap-3">
                            <Bookmark className="h-8 w-8 text-primary" />
                            Saved Jobs
                        </h1>
                        <p className="text-muted-foreground mt-2">
                            Manage the vacancies you have bookmarked for later.
                        </p>
                    </div>
                    <Badge variant="outline" className="px-4 py-1.5 text-sm">
                        {totalCount} {totalCount === 1 ? 'Job' : 'Jobs'} Saved
                    </Badge>
                </div>

                {isLoading ? (
                    <div className="flex items-center justify-center py-20">
                        <Loader2 className="h-8 w-8 animate-spin text-primary" />
                    </div>
                ) : bookmarks.length > 0 ? (
                    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                        {bookmarks.map((job) => (
                            <Card
                                key={job.id}
                                className="group hover:shadow-lg transition-all cursor-pointer border-border/60"
                                onClick={() => navigate(`/job/${job.id}`)}
                            >
                                <CardHeader>
                                    <div className="flex items-start justify-between gap-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center overflow-hidden border border-border">
                                                {job.companyLogoUrl ? (
                                                    <img
                                                        src={`${API_BASE_URL_EXPORT}/${job.companyLogoUrl}`}
                                                        alt={job.companyName}
                                                        className="w-full h-full object-contain"
                                                    />
                                                ) : (
                                                    <Building className="h-5 w-5 text-muted-foreground" />
                                                )}
                                            </div>
                                            <div>
                                                <CardTitle className="text-lg line-clamp-1">{job.title}</CardTitle>
                                                <CardDescription className="line-clamp-1">{job.companyName}</CardDescription>
                                            </div>
                                        </div>
                                        <Button
                                            variant="ghost"
                                            size="icon"
                                            className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 -mt-2 -mr-2"
                                            onClick={(e) => handleRemoveBookmark(e, job.id)}
                                            title="Remove Bookmark"
                                        >
                                            <Trash2 className="h-4 w-4" />
                                        </Button>
                                    </div>
                                </CardHeader>
                                <CardContent>
                                    <div className="space-y-4">
                                        <div className="flex flex-wrap gap-2 text-sm text-muted-foreground">
                                            {job.location && (
                                                <div className="flex items-center gap-1.5 bg-muted/50 px-2 py-1 rounded">
                                                    <MapPin className="h-3.5 w-3.5" />
                                                    {job.location}
                                                </div>
                                            )}
                                            {getTypeName(job.jobType) && (
                                                <div className="flex items-center gap-1.5 bg-muted/50 px-2 py-1 rounded">
                                                    <Clock className="h-3.5 w-3.5" />
                                                    {getTypeName(job.jobType)}
                                                </div>
                                            )}
                                        </div>

                                        <div className="pt-2 flex items-center justify-between text-xs text-muted-foreground mt-auto">
                                            <span>Saved {new Date(job.bookmarkedDate).toLocaleDateString()}</span>
                                            <span className="flex items-center text-primary font-medium group-hover:underline">
                                                View Details <ArrowRight className="h-3 w-3 ml-1" />
                                            </span>
                                        </div>
                                    </div>
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20 rounded-xl border border-dashed border-border bg-muted/30">
                        <Bookmark className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
                        <h3 className="text-lg font-medium text-foreground">No saved jobs yet</h3>
                        <p className="text-muted-foreground mt-2 max-w-sm mx-auto">
                            When you find a job you're interested in, click the bookmark icon to save it here.
                        </p>
                        <Button
                            className="mt-6"
                            onClick={() => navigate('/jobs')}
                        >
                            Browse Jobs
                        </Button>
                    </div>
                )}
            </main>
        </div>
    );
};

export default BookmarkedVacancies;
