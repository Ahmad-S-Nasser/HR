import React, { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Star, MapPin, ArrowRight, User } from 'lucide-react';
import { candidatesApi } from '@/services/api/candidatesApi';
import { CandidateDto } from '@/services/api/types';
import { useNavigate } from 'react-router-dom';

const TopCandidates = () => {
    const navigate = useNavigate();
    const [candidates, setCandidates] = useState<CandidateDto[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchCandidates = async () => {
            try {
                // Fetch top candidates, assume paginated 1, 4
                const response = await candidatesApi.getCandidates({ pageNumber: 1, pageSize: 4 });
                if (response.data && response.data.items) {
                    setCandidates(response.data.items);
                }
            } catch (error) {
                console.error("Failed to fetch candidates", error);
            } finally {
                setLoading(false);
            }
        };
        fetchCandidates();
    }, []);

    if (loading) {
        return <div className="py-24 text-center">Loading top talent...</div>;
    }

    return (
        <section className="py-24 bg-background relative overflow-hidden">
            <div className="container mx-auto px-6 relative z-10">
                <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-6">
                    <div className="max-w-2xl">
                        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-4">
                            <Star className="w-4 h-4 fill-primary" />
                            <span>Top 1% Talent</span>
                        </div>
                        <h2 className="text-3xl md:text-5xl font-bold mb-4 tracking-tight">
                            Hire the World's Best
                        </h2>
                        <p className="text-xl text-muted-foreground">
                            Pre-vetted, highly skilled professionals ready to join your team today.
                        </p>
                    </div>
                    <Button variant="outline" className="rounded-full px-6 group" onClick={() => navigate('/candidates')}>
                        View All Candidates
                        <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {candidates.map((candidate) => (
                        <Card key={candidate.id} className="group hover:shadow-xl transition-all duration-300 border-muted hover:border-primary/20 overflow-hidden bg-card/50 backdrop-blur-sm">
                            <CardContent className="p-0">
                                <div className="p-6 text-center border-b border-border/50 bg-gradient-to-b from-primary/5 to-transparent">
                                    <div className="relative inline-block mb-4">
                                        {/* Use a default image if none provided */}
                                        <div className="w-24 h-24 rounded-full border-4 border-background shadow-lg mx-auto flex items-center justify-center bg-muted">
                                            <User className="w-12 h-12 text-muted-foreground/50" />
                                        </div>

                                        <div className="absolute bottom-0 right-0 bg-white rounded-full p-1 shadow-sm border border-border">
                                            <div className="bg-green-500 w-3 h-3 rounded-full animate-pulse" />
                                        </div>
                                    </div>
                                    <h3 className="font-bold text-lg text-foreground mb-1">{candidate.name}</h3>
                                    <p className="text-primary font-medium text-sm mb-3">{candidate.cv?.jobTitle || 'Professional'}</p>
                                    <div className="flex items-center justify-center gap-1 text-amber-500 text-sm font-bold">
                                        <Star className="w-4 h-4 fill-current" />
                                        <span>{(candidate.match || 0) + '%'}</span>
                                    </div>
                                </div>
                                <div className="p-6">
                                    <div className="flex items-center gap-2 text-muted-foreground text-sm mb-4">
                                        <MapPin className="w-4 h-4" />
                                        Remote {/* Location not in DTO */}
                                    </div>
                                    <div className="flex flex-wrap gap-2 mb-6 h-auto min-h-[3rem]">
                                        {candidate.cv?.strengths && candidate.cv.strengths.slice(0, 3).map((skill) => (
                                            <Badge key={skill} variant="secondary" className="font-normal bg-secondary/50 hover:bg-secondary">
                                                {skill}
                                            </Badge>
                                        ))}
                                    </div>
                                    <Button
                                        className="w-full rounded-xl group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
                                        variant="secondary"
                                        onClick={() => navigate(`/candidate/${candidate.id}`)}
                                    >
                                        View Profile
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default TopCandidates;
