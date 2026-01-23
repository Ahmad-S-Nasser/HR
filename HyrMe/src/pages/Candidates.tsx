import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent } from '@/components/ui/card';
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
    Search,
    Star,
    MapPin,
    ArrowRight,
    Filter,
    Briefcase,
    GraduationCap,
    Loader2,
    BookOpen,
    Users
} from 'lucide-react';
import { candidatesApi, CandidateDto } from '@/services/api';
import { useNavigate } from 'react-router-dom';
import PageHeader from '@/components/PageHeader';
import { Slider } from '@/components/ui/slider';
import { Label } from '@/components/ui/label';

const Candidates = () => {
    const navigate = useNavigate();
    const [searchTerm, setSearchTerm] = useState('');
    const [filterSkill, setFilterSkill] = useState('');
    const [minExperience, setMinExperience] = useState<number>(0);
    const [filterEducation, setFilterEducation] = useState<string>('all');

    // Fetch candidates
    const { data, isLoading } = useQuery({
        queryKey: ['public-candidates'],
        queryFn: async () => {
            // Fetching a larger page size to allow for client-side filtering 
            // until backend supports advanced filtering
            const result = await candidatesApi.getCandidates({ pageNumber: 1, pageSize: 100 });
            return result;
        },
    });

    const candidates: CandidateDto[] = data?.data?.items || [];

    // Helper to calculate approximate years of experience
    const calculateTotalExperience = (experience: any[]) => {
        if (!experience || experience.length === 0) return 0;
        // Simple calculation: robust version would handle overlaps
        // For now, let's just count number of roles or approximate based on dates if available
        // Since dates are strings "MM/YYYY", parsing accurately requires effort.
        // Let's assume each entry is ~1 year if date parsing fails, or try simple parsing.

        // Simpler approach for filtration: Just filter by presence of Senior level roles or count
        // BUT user asked for "Years". Let's try to parse start/end dates.

        let totalMonths = 0;
        experience.forEach(exp => {
            try {
                if (exp.startDate) {
                    const start = new Date(exp.startDate); // Might need format handling
                    const end = exp.endDate && exp.endDate.toLowerCase() !== 'present'
                        ? new Date(exp.endDate)
                        : new Date();

                    if (!isNaN(start.getTime()) && !isNaN(end.getTime())) {
                        const months = (end.getFullYear() - start.getFullYear()) * 12 + (end.getMonth() - start.getMonth());
                        if (months > 0) totalMonths += months;
                    }
                }
            } catch (e) {
                // ignore parsing errors
            }
        });

        return Math.floor(totalMonths / 12);
    };

    // Filter Logic
    const filteredCandidates = candidates.filter(candidate => {
        // 1. Search (Name or Title)
        const matchesSearch = searchTerm === '' ||
            candidate.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
            candidate.title?.toLowerCase().includes(searchTerm.toLowerCase());

        // 2. Skills
        const matchesSkill = filterSkill === '' ||
            candidate.skills?.some(s => s.toLowerCase().includes(filterSkill.toLowerCase()));

        // 3. Experience (Years)
        // If we can't reliably calc years on client without complex logic, 
        // maybe we filter by "Number of roles" as a proxy? 
        // Let's try the calc function above.
        const years = calculateTotalExperience(candidate.experience);
        const matchesExperience = years >= minExperience;

        // 4. Education
        const matchesEducation = filterEducation === 'all' ||
            candidate.education.some(edu => edu.degree.toLowerCase().includes(filterEducation.toLowerCase()));

        return matchesSearch && matchesSkill && matchesExperience && matchesEducation;
    });

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <PageHeader
                title="Browse Candidates"
                description="Find the perfect talent for your open positions."
                showBackButton
            />

            <section className="py-12 container mx-auto px-6">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Filters Sidebar */}
                    <div className="lg:col-span-1 space-y-6">
                        <Card className="sticky top-24">
                            <CardContent className="p-6 space-y-6">
                                <div className="flex items-center gap-2 font-semibold text-lg pb-4 border-b">
                                    <Filter className="w-5 h-5" />
                                    <span>Filters</span>
                                </div>

                                {/* Search */}
                                <div className="space-y-2">
                                    <Label>Search</Label>
                                    <div className="relative">
                                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            placeholder="Name or Job Title"
                                            className="pl-9"
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                        />
                                    </div>
                                </div>

                                {/* Skill */}
                                <div className="space-y-2">
                                    <Label>Skill</Label>
                                    <div className="relative">
                                        <BookOpen className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                                        <Input
                                            placeholder="e.g. React"
                                            className="pl-9"
                                            value={filterSkill}
                                            onChange={(e) => setFilterSkill(e.target.value)}
                                        />
                                    </div>
                                </div>

                                {/* Experience */}
                                <div className="space-y-4">
                                    <div className="flex justify-between">
                                        <Label>Min Experience</Label>
                                        <span className="text-sm text-muted-foreground">{minExperience}+ Years</span>
                                    </div>
                                    <Slider
                                        defaultValue={[0]}
                                        max={15}
                                        step={1}
                                        onValueChange={(vals) => setMinExperience(vals[0])}
                                    />
                                </div>

                                {/* Education */}
                                <div className="space-y-2">
                                    <Label>Education</Label>
                                    <Select value={filterEducation} onValueChange={setFilterEducation}>
                                        <SelectTrigger>
                                            <SelectValue placeholder="Any Degree" />
                                        </SelectTrigger>
                                        <SelectContent>
                                            <SelectItem value="all">Any Degree</SelectItem>
                                            <SelectItem value="bachelor">Bachelor's</SelectItem>
                                            <SelectItem value="master">Master's</SelectItem>
                                            <SelectItem value="phd">PhD</SelectItem>
                                            <SelectItem value="diploma">Diploma</SelectItem>
                                        </SelectContent>
                                    </Select>
                                </div>

                                <Button
                                    variant="outline"
                                    className="w-full"
                                    onClick={() => {
                                        setSearchTerm('');
                                        setFilterSkill('');
                                        setMinExperience(0);
                                        setFilterEducation('all');
                                    }}
                                >
                                    Reset Filters
                                </Button>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Results */}
                    <div className="lg:col-span-3">
                        {isLoading ? (
                            <div className="flex items-center justify-center py-24">
                                <Loader2 className="w-8 h-8 animate-spin text-primary" />
                            </div>
                        ) : filteredCandidates.length === 0 ? (
                            <div className="text-center py-24 bg-muted/30 rounded-lg border-2 border-dashed">
                                <Users className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
                                <h3 className="text-xl font-semibold mb-2">No candidates found</h3>
                                <p className="text-muted-foreground">Try adjusting your filters to see more results.</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                {filteredCandidates.map((candidate) => (
                                    <Card key={candidate.id} className="group hover:shadow-xl transition-all duration-300 overflow-hidden border-muted hover:border-primary/20">
                                        <CardContent className="p-0">
                                            <div className="p-6 flex flex-col h-full bg-card">
                                                <div className="flex items-start justify-between mb-4">
                                                    <div className="flex items-center gap-3">
                                                        <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center text-primary font-bold text-lg">
                                                            {candidate.name.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <h3 className="font-bold text-lg text-foreground group-hover:text-primary transition-colors">
                                                                {candidate.name}
                                                            </h3>
                                                            <p className="text-sm text-muted-foreground">
                                                                {candidate.title || 'Professional'}
                                                            </p>
                                                        </div>
                                                    </div>
                                                    <div className="flex items-center gap-1 text-amber-500 text-sm font-bold bg-amber-500/10 px-2 py-1 rounded-full">
                                                        <Star className="w-3 h-3 fill-current" />
                                                        <span>{candidate.match || 'New'}</span>
                                                    </div>
                                                </div>

                                                <div className="space-y-3 mb-6 flex-1">
                                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                        <MapPin className="w-4 h-4 text-primary/70" />
                                                        {candidate.location || 'Remote'}
                                                    </div>

                                                    {candidate.experience.length > 0 && (
                                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                            <Briefcase className="w-4 h-4 text-primary/70" />
                                                            {candidate.experience[0].position} at {candidate.experience[0].company}
                                                        </div>
                                                    )}

                                                    {candidate.education.length > 0 && (
                                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                                            <GraduationCap className="w-4 h-4 text-primary/70" />
                                                            {candidate.education[0].degree}
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="flex flex-wrap gap-2 mb-6">
                                                    {candidate.skills?.slice(0, 3).map((skill, i) => (
                                                        <Badge key={i} variant="secondary" className="bg-secondary/50">
                                                            {skill}
                                                        </Badge>
                                                    ))}
                                                    {candidate.skills?.length > 3 && (
                                                        <Badge variant="outline" className="text-xs">
                                                            +{candidate.skills.length - 3}
                                                        </Badge>
                                                    )}
                                                </div>

                                                <Button
                                                    className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-all"
                                                    variant="secondary"
                                                    onClick={() => navigate(`/candidate/${candidate.id}`)}
                                                >
                                                    View Profile
                                                    <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                                                </Button>
                                            </div>
                                        </CardContent>
                                    </Card>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            </section>
        </div>
    );
};

export default Candidates;
