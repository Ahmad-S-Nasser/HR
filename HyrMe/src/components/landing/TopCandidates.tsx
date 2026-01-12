import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Star, MapPin, Briefcase, CheckCircle2, ArrowRight } from 'lucide-react';

const candidates = [
    {
        id: 1,
        name: "Sarah Jenkins",
        role: "Senior UX Designer",
        rating: 4.9,
        location: "New York, NY",
        skills: ["Figma", "User Research", "Prototyping"],
        status: "Available",
        image: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=200&h=200"
    },
    {
        id: 2,
        name: "David Chen",
        role: "Full Stack Developer",
        rating: 5.0,
        location: "San Francisco, CA",
        skills: ["React", "Node.js", "TypeScript"],
        status: "Available",
        image: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=200&h=200"
    },
    {
        id: 3,
        name: "Elena Rodriguez",
        role: "Product Manager",
        rating: 4.8,
        location: "London, UK",
        skills: ["Agile", "Strategy", "Analytics"],
        status: "Interviewing",
        image: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&q=80&w=200&h=200"
    },
    {
        id: 4,
        name: "James Wilson",
        role: "DevOps Engineer",
        rating: 4.9,
        location: "Remote",
        skills: ["AWS", "Docker", "Kubernetes"],
        status: "Available",
        image: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?auto=format&fit=crop&q=80&w=200&h=200"
    }
];

const TopCandidates = () => {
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
                    <Button variant="outline" className="rounded-full px-6 group">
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
                                        <img
                                            src={candidate.image}
                                            alt={candidate.name}
                                            className="w-24 h-24 rounded-full object-cover border-4 border-background shadow-lg group-hover:scale-105 transition-transform duration-500"
                                        />
                                        <div className="absolute bottom-0 right-0 bg-white rounded-full p-1 shadow-sm border border-border">
                                            <div className="bg-green-500 w-3 h-3 rounded-full animate-pulse" />
                                        </div>
                                    </div>
                                    <h3 className="font-bold text-lg text-foreground mb-1">{candidate.name}</h3>
                                    <p className="text-primary font-medium text-sm mb-3">{candidate.role}</p>
                                    <div className="flex items-center justify-center gap-1 text-amber-500 text-sm font-bold">
                                        <Star className="w-4 h-4 fill-current" />
                                        <span>{candidate.rating}</span>
                                    </div>
                                </div>
                                <div className="p-6">
                                    <div className="flex items-center gap-2 text-muted-foreground text-sm mb-4">
                                        <MapPin className="w-4 h-4" />
                                        {candidate.location}
                                    </div>
                                    <div className="flex flex-wrap gap-2 mb-6">
                                        {candidate.skills.slice(0, 3).map((skill) => (
                                            <Badge key={skill} variant="secondary" className="font-normal bg-secondary/50 hover:bg-secondary">
                                                {skill}
                                            </Badge>
                                        ))}
                                    </div>
                                    <Button className="w-full rounded-xl group-hover:bg-primary group-hover:text-primary-foreground transition-colors" variant="secondary">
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
