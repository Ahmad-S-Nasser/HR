import React, { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, DollarSign, Clock, ArrowUpRight, ArrowRight, Users, Briefcase, CheckCircle2, Loader2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { applicationsApi } from '@/services/api';
import { toast } from 'sonner';
import { jobsApi } from '@/services/api/jobsApi';
import { JobListVM } from '@/services/api/types';
import { useNavigate } from 'react-router-dom';

const getFreshnessColor = (posted: string) => {
    if (!posted) return "#22c55e";
    // Check if date
    const date = new Date(posted);
    if (!isNaN(date.getTime())) {
        const diffDays = Math.floor((new Date().getTime() - date.getTime()) / (1000 * 3600 * 24));
        if (diffDays < 7) return "#22c55e"; // Green
        if (diffDays < 14) return "#f97316"; // Orange
        return "#881337"; // Burgundy
    }
    // Fallback text check
    if (posted.includes("hour") || posted.includes("day")) {
        if (posted.includes("8 days") || posted.includes("9 days")) return "#f97316";
        const days = parseInt(posted);
        if (!isNaN(days) && days > 7) return "#f97316";
        return "#22c55e";
    }
    if (posted.includes("week")) {
        const weeks = parseInt(posted);
        if (weeks === 1 || (weeks >= 1 && weeks < 2)) return "#f97316";
        return "#881337";
    }
    return "#881337";
};

const TopVacancies = () => {
    const navigate = useNavigate();
    const { isAuthenticated } = useAuth();
    const [jobs, setJobs] = useState<JobListVM[]>([]);
    const [loading, setLoading] = useState(true);
    const [applyingJobId, setApplyingJobId] = useState<string | null>(null);

    useEffect(() => {
        const fetchJobs = async () => {
            try {
                const response = await jobsApi.getJobs({ pageNumber: 1, pageSize: 4, publishedOnly: true });
                if (response.data && response.data.items) {
                    setJobs(response.data.items);
                }
            } catch (error) {
                console.error("Failed to fetch jobs", error);
            } finally {
                setLoading(false);
            }
        };
        fetchJobs();
    }, []);

    const handleFastApply = async (e: React.MouseEvent, jobId: string) => {
        e.stopPropagation(); // Prevent card click
        if (!isAuthenticated) {
            toast.info("Please login to apply for this job.");
            navigate('/login');
            return;
        }

        try {
            setApplyingJobId(jobId);
            const result = await applicationsApi.applyJob({ jobId });
            if (result.isSuccess) {
                toast.success('Application submitted successfully!');
                setJobs(currentJobs =>
                    currentJobs.map(job =>
                        job.id === jobId ? { ...job, isApplied: true } : job
                    )
                );
            } else {
                toast.error(result.errors?.join(', ') || 'Failed to submit application');
            }
        } catch (error) {
            console.error("Apply error:", error);
            toast.error('An error occurred while applying');
        } finally {
            setApplyingJobId(null);
        }
    };

    if (loading) {
        return <div className="py-24 text-center">Loading trending opportunities...</div>;
    }

    return (
        <section className="py-24 bg-background">
            <div className="container mx-auto px-6">
                <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
                    <div>
                        <h2 className="text-3xl md:text-5xl font-bold mb-4">Trending Opportunities</h2>
                        <p className="text-xl text-muted-foreground">
                            The most visited and applied-to roles this week.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {jobs.map((job) => {
                        const postedStr = job.createdDate ? new Date(job.createdDate).toLocaleDateString() : 'Recently';
                        const freshnessColor = getFreshnessColor(job.createdDate || '');

                        return (
                            <Card
                                key={job.id}
                                className="group hover:border-primary/50 transition-all duration-300 hover:shadow-md cursor-pointer overflow-hidden border-border/60"
                                style={{
                                    borderLeft: `5px solid ${freshnessColor}`
                                }}
                            >
                                <CardContent className="p-6">
                                    <div className="flex justify-between items-start mb-6">
                                        <div className="flex gap-4">
                                            <div className="w-14 h-14 rounded-xl bg-white shadow-sm border border-border/50 flex items-center justify-center p-2 shrink-0">
                                                <Briefcase className="text-primary w-8 h-8" />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-bold group-hover:text-primary transition-colors mb-1">{job.title}</h3>
                                                <p className="text-muted-foreground font-medium">{job.department || 'Top Company'}</p>
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end gap-2">
                                            <Badge variant="outline" className="text-xs bg-white/50 backdrop-blur-sm">
                                                {job.jobType ? job.jobType.toString() : 'Full-Time'}
                                            </Badge>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-2 mb-6 h-auto min-h-[3rem]">
                                        {job.qualifications && job.qualifications.slice(0, 3).map((skill) => (
                                            <Badge key={skill} variant="secondary" className="font-normal bg-[#3b82f614] text-primary hover:bg-[#3b82f614]/80 text-xs">
                                                {skill}
                                            </Badge>
                                        ))}
                                    </div>

                                    <div className="flex flex-wrap gap-y-2 gap-x-6 text-sm text-foreground/80 mb-6 bg-white/40 p-4 rounded-lg backdrop-blur-sm border border-black/5">
                                        <div className="flex items-center gap-1.5">
                                            <MapPin className="w-4 h-4 text-muted-foreground" />
                                            {job.location || 'Remote'}
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <DollarSign className="w-4 h-4 text-muted-foreground" />
                                            {job.price ? `$${job.price}` : 'Competitive'}
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <Users className="w-4 h-4 text-muted-foreground" />
                                            15+ applicants
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between mt-auto pt-2">
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <Clock className="w-4 h-4" />
                                            {postedStr}
                                            <span className="mx-1 text-border">|</span>
                                            <span className="text-foreground/70">{job.status}</span>
                                        </div>
                                        {job.isApplied ? (
                                            <Button
                                                size="sm"
                                                variant="secondary"
                                                className="rounded-full bg-success/20 text-success-foreground hover:bg-success/30 cursor-default"
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                Applied
                                                <CheckCircle2 className="ml-2 w-4 h-4" />
                                            </Button>
                                        ) : (
                                            <Button
                                                size="sm"
                                                className="rounded-full text-white bg-primary hover:bg-primary/90 group-hover:px-6 transition-all duration-300"
                                                onClick={(e) => handleFastApply(e, job.id)}
                                                disabled={applyingJobId === job.id}
                                            >
                                                {applyingJobId === job.id ? (
                                                    <>Applying <Loader2 className="ml-2 w-4 h-4 animate-spin" /></>
                                                ) : (
                                                    <>Apply Now <ArrowUpRight className="ml-2 w-4 h-4" /></>
                                                )}
                                            </Button>
                                        )}
                                    </div>
                                </CardContent>
                            </Card>
                        );
                    })}
                </div>

                <div className="mt-12 text-center">
                    <Button
                        size="lg"
                        variant="ghost"
                        className="rounded-full px-12 h-14 text-lg border-2 border-primary/20 hover:border-primary hover:bg-primary/5 hover:text-primary transition-all group"
                        onClick={() => navigate('/jobs')}
                    >
                        Search All Vacancies
                        <ArrowRight className="ml-2 w-5 h-5 group-hover:ml-3 transition-all" />
                    </Button>
                </div>
            </div>
        </section>
    );
};

export default TopVacancies;
