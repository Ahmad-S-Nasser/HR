import React from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Building2, ArrowRight, TrendingUp, Star, Globe, ShieldCheck, Users, Briefcase } from 'lucide-react';

const companies = [
    {
        id: 1,
        name: "TechFlow Systems",
        industry: "Fintech",
        rating: 4.9,
        openRoles: 12,
        hiredCount: 156,
        verified: true,
        logo: "https://images.unsplash.com/photo-1560179707-f14e90ef3dab?auto=format&fit=crop&q=80&w=100&h=100",
        tags: ["Fast Growing", "Remote First"],
        description: "Revolutionizing digital payments for the next billion users."
    },
    {
        id: 2,
        name: "Innovate AI",
        industry: "Artificial Intelligence",
        rating: 5.0,
        openRoles: 24,
        hiredCount: 342,
        verified: true,
        logo: "https://images.unsplash.com/photo-1611162617474-5b21e879e113?auto=format&fit=crop&q=80&w=100&h=100",
        tags: ["Unicorn", "Best Benefits"],
        description: "Building autonomous agents to solve complex problems."
    },
    {
        id: 3,
        name: "GreenEarth Energy",
        industry: "Cleantech",
        rating: 4.7,
        openRoles: 8,
        hiredCount: 89,
        verified: true,
        logo: "https://images.unsplash.com/photo-1599305445671-ac291c95aaa9?auto=format&fit=crop&q=80&w=100&h=100",
        tags: ["Sustainable", "Work-Life Balance"],
        description: "Sustainable energy solutions for a greener planet."
    },
    {
        id: 4,
        name: "CloudScale",
        industry: "SaaS",
        rating: 4.8,
        openRoles: 15,
        hiredCount: 210,
        verified: false,
        logo: "https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&q=80&w=100&h=100",
        tags: ["Global Team", "High Salary"],
        description: "Scalable cloud infrastructure for modern enterprises."
    }
];

const TopCompanies = () => {
    return (
        <section className="py-24 bg-gradient-to-b from-background to-secondary/5 relative overflow-hidden">

            {/* Background Decorations */}
            <div className="absolute top-0 left-0 w-full h-px bg-gradient-to-r from-transparent via-primary/20 to-transparent"></div>
            <div className="absolute -top-40 -right-40 w-96 h-96 bg-primary/5 rounded-full blur-3xl"></div>
            <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-secondary/5 rounded-full blur-3xl"></div>

            <div className="container mx-auto px-6 relative z-10">
                <div className="text-center mb-16 max-w-3xl mx-auto">
                    <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
                        <Building2 className="w-4 h-4" />
                        <span>Verified Employers</span>
                    </div>
                    <h2 className="text-4xl md:text-5xl font-bold mb-6 tracking-tight">
                        Join the World's Best Teams
                    </h2>
                    <p className="text-xl text-muted-foreground">
                        Connect with top-tier companies that prioritize innovation, culture, and growth.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {companies.map((company) => (
                        <Card key={company.id} className="group relative overflow-hidden border-border/50 hover:border-primary/30 transition-all duration-500 hover:shadow-2xl hover:shadow-primary/5 bg-background/50 backdrop-blur-sm">
                            <div className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-transparent via-primary/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />

                            <CardContent className="p-8">
                                <div className="flex items-start gap-6">
                                    <div className="relative">
                                        <div className="w-20 h-20 rounded-2xl bg-white shadow-sm border border-border/50 flex items-center justify-center p-2 shrink-0 group-hover:scale-105 transition-transform duration-500 z-10 relative">
                                            <img src={company.logo} alt={company.name} className="w-full h-full object-contain rounded-xl" />
                                        </div>
                                        <div className="absolute -inset-2 bg-primary/10 rounded-2xl blur-xl opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
                                    </div>

                                    <div className="flex-1 space-y-2">
                                        <div className="flex items-start justify-between">
                                            <div>
                                                <h3 className="text-xl font-bold flex items-center gap-2">
                                                    {company.name}
                                                    {company.verified && (
                                                        <ShieldCheck className="w-4 h-4 text-primary fill-primary/10" />
                                                    )}
                                                </h3>
                                                <p className="text-sm text-muted-foreground flex items-center gap-2 mt-1">
                                                    <Globe className="w-3 h-3" />
                                                    {company.industry}
                                                </p>
                                            </div>
                                            <div className="flex items-center gap-1 bg-amber-50 text-amber-600 px-2 py-1 rounded-md text-sm font-bold border border-amber-100">
                                                <Star className="w-3 h-3 fill-current" />
                                                {company.rating}
                                            </div>
                                        </div>

                                        <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
                                            {company.description}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-8 pt-6 border-t border-border/50 flex flex-col sm:flex-row items-center justify-between gap-4">
                                    <div className="flex flex-wrap gap-2">
                                        {company.tags.map(tag => (
                                            <Badge key={tag} variant="secondary" className="font-normal bg-secondary/50 hover:bg-secondary text-xs">
                                                {tag}
                                            </Badge>
                                        ))}
                                    </div>

                                    <div className="flex items-center gap-4 w-full sm:w-auto">
                                        <div className="flex flex-col sm:flex-row gap-3 sm:items-center text-sm font-medium text-muted-foreground mr-2">
                                            <div className="flex items-center gap-1.5">
                                                <Users className="w-4 h-4 text-primary" />
                                                <span className="text-foreground">{company.hiredCount}</span> hired
                                            </div>
                                            <div className="hidden sm:block w-1 h-1 rounded-full bg-border" />
                                            <div className="flex items-center gap-1.5">
                                                <Briefcase className="w-4 h-4 text-primary" />
                                                <span className="text-foreground">{company.openRoles}</span> open
                                            </div>
                                        </div>
                                        <Button size="sm" className="rounded-full w-full sm:w-auto hover:translate-x-1 transition-transform group-hover:bg-primary ml-auto sm:ml-0">
                                            View Profile
                                            <ArrowRight className="ml-2 w-4 h-4" />
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                </div>

                <div className="mt-16 flex justify-center">
                    <Button variant="outline" size="lg" className="rounded-full px-8 border-primary/20 text-foreground hover:bg-primary/5 hover:border-primary/50 transition-all group">
                        Browse All 500+ Companies
                        <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
                    </Button>
                </div>
            </div>
        </section>
    );
};

export default TopCompanies;
