import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { MapPin, DollarSign, Clock, ArrowUpRight, ArrowRight, Users, Briefcase } from 'lucide-react';

const vacancies = [
    {
        id: 1,
        title: "Senior React Developer",
        company: "TechFlow Systems",
        location: "Remote",
        salary: "$120k - $150k",
        type: "Full-time",
        category: "Engineering",
        posted: "2 days ago",
        applicants: 45,
        skills: ["React", "TypeScript", "Redux"],
        logo: "https://images.unsplash.com/photo-1560179707-f14e90ef3dab?auto=format&fit=crop&q=80&w=100&h=100",
        hot: true
    },
    {
        id: 2,
        title: "Product Designer",
        company: "Creative Co.",
        location: "Berlin, DE",
        salary: "€60k - €80k",
        type: "Hybrid",
        category: "Design",
        posted: "8 days ago",
        applicants: 12,
        skills: ["Figma", "UI/UX", "Prototyping"],
        logo: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&q=80&w=100&h=100",
        hot: true
    },
    {
        id: 3,
        title: "Machine Learning Engineer",
        company: "Innovate AI",
        location: "San Francisco, CA",
        salary: "$160k - $200k",
        type: "On-site",
        category: "Engineering",
        posted: "3 weeks ago",
        applicants: 89,
        skills: ["Python", "PyTorch", "AWS"],
        logo: "https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?auto=format&fit=crop&q=80&w=100&h=100",
        hot: false
    },
    {
        id: 4,
        title: "Marketing Manager",
        company: "Growth Hacking Ltd",
        location: "London, UK",
        salary: "£50k - £70k",
        type: "Remote",
        category: "Marketing",
        posted: "1 month ago",
        applicants: 156,
        skills: ["SEO", "Content Strategy", "Analytics"],
        logo: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=100&h=100",
        hot: false
    }
];

const getFreshnessColor = (posted: string) => {
    if (posted.includes("hour") || posted.includes("day")) {
        // Less than week check (simple heuristic for "days ago")
        if (posted.includes("8 days") || posted.includes("9 days")) return "#f97316"; // Orange (approx. > 1 week)
        const days = parseInt(posted);
        // Default catch-all for days: if it says "days", and not "8/9/etc", assume < 7 for now unless parsed > 7
        if (!isNaN(days) && days > 7) return "#f97316"; // Orange
        return "#22c55e"; // Green (< 1 week)
    }
    if (posted.includes("week")) {
        const weeks = parseInt(posted);
        if (weeks === 1 || (weeks >= 1 && weeks < 2)) return "#f97316"; // Orange (1-2 weeks)
        // >= 2 weeks -> Burgundy
        return "#881337";
    }
    if (posted.includes("month") || posted.includes("year")) {
        return "#881337"; // Burgundy (> 2 weeks)
    }
    return "#22c55e"; // Default Green
};

const TopVacancies = () => {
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
                    {vacancies.map((job) => {
                        const freshnessColor = getFreshnessColor(job.posted);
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
                                                <img src={job.logo} alt={job.company} className="w-full h-full object-contain rounded-md" />
                                            </div>
                                            <div>
                                                <h3 className="text-xl font-bold group-hover:text-primary transition-colors mb-1">{job.title}</h3>
                                                <p className="text-muted-foreground font-medium">{job.company}</p>
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end gap-2">
                                            {job.hot && (
                                                <Badge variant="secondary" className="bg-orange-100 text-orange-700 hover:bg-orange-100 border-orange-200">
                                                    Hot
                                                </Badge>
                                            )}
                                            <Badge variant="outline" className="text-xs bg-white/50 backdrop-blur-sm">
                                                {job.category}
                                            </Badge>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-2 mb-6">
                                        {job.skills.map((skill) => (
                                            <Badge key={skill} variant="secondary" className="font-normal bg-[#3b82f614] text-primary hover:bg-[#3b82f614]/80 text-xs">
                                                {skill}
                                            </Badge>
                                        ))}
                                    </div>

                                    <div className="flex flex-wrap gap-y-2 gap-x-6 text-sm text-foreground/80 mb-6 bg-white/40 p-4 rounded-lg backdrop-blur-sm border border-black/5">
                                        <div className="flex items-center gap-1.5">
                                            <MapPin className="w-4 h-4 text-muted-foreground" />
                                            {job.location}
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <DollarSign className="w-4 h-4 text-muted-foreground" />
                                            {job.salary}
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <Users className="w-4 h-4 text-muted-foreground" />
                                            {job.applicants} applicants
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between mt-auto pt-2">
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <Clock className="w-4 h-4" />
                                            {job.posted}
                                            <span className="mx-1 text-border">|</span>
                                            <span className="text-foreground/70">{job.type}</span>
                                        </div>
                                        <Button size="sm" className="rounded-full text-white bg-primary hover:bg-primary/90 group-hover:px-6 transition-all duration-300">
                                            Apply Now
                                            <ArrowUpRight className="ml-2 w-4 h-4" />
                                        </Button>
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
