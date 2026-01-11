import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { ArrowRight, Building2, Globe, Rocket, Users } from 'lucide-react';
import { cn } from '@/lib/utils';

const cases = [
    {
        id: 'startups',
        label: 'Startups',
        icon: Rocket,
        title: "Scale Your Team Fast",
        description: "For high-growth startups that need to hire quality talent yesterday. Automate sourcing and focus on culture fit.",
        stats: ["5x Faster Hiring", "90% Cost Savings", "Day 1 Onboarding"]
    },
    {
        id: 'enterprise',
        label: 'Enterprise',
        icon: Building2,
        title: "Standardize & Streamline",
        description: "Manage high-volume recruitment across global offices with unified standards and bias-free screening.",
        stats: ["Global Compliance", "Bulk Processing", "ATS Integration"]
    },
    {
        id: 'agencies',
        label: 'Agencies',
        icon: Users,
        title: "Supercharge Recruiment",
        description: "Empower your recruiters to handle 10x more requisitions without burnout by automating the sourcing grind.",
        stats: ["10x Pipeline", "Higher Placement Rate", "Happy Recruiters"]
    },
    {
        id: 'remote',
        label: 'Remote Teams',
        icon: Globe,
        title: "Hire Without Borders",
        description: "Source and screen candidates from anywhere in the world. Our AI handles time zones and language barriers.",
        stats: ["24/7 Screening", "Global Reach", "Async Interviews"]
    }
];

const UseCases = () => {
    const [activeCase, setActiveCase] = useState(cases[0]);

    return (
        <section id="use-cases" className="py-32 bg-secondary/5 relative overflow-hidden">
            {/* Dynamic background mesh */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[600px] bg-primary/5 rounded-full blur-[120px] -z-10" />
            <div className="absolute bottom-0 right-0 w-[800px] h-[800px] bg-purple-500/5 rounded-full blur-[100px] -z-10" />

            <div className="container mx-auto px-6 relative z-10">
                <div className="text-center mb-20">
                    <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-border shadow-sm mb-6">
                        <Users className="w-4 h-4 text-primary" />
                        <span className="text-sm font-semibold text-foreground">Versatile Solutions</span>
                    </div>
                    <h2 className="text-4xl md:text-6xl font-bold mb-6 tracking-tight text-foreground">
                        Built for <span className="text-primary italic">Every</span> Hiring Team
                    </h2>
                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                        Whether you're a scrappy startup or a global enterprise, HireMeAI adapts to your scale, culture, and compliance needs.
                    </p>
                </div>

                <div className="grid lg:grid-cols-12 gap-8 lg:gap-12 items-start">
                    {/* Menu - Tabs Style */}
                    <div className="lg:col-span-4 flex flex-col gap-3">
                        {cases.map((useCase) => (
                            <button
                                key={useCase.id}
                                onClick={() => setActiveCase(useCase)}
                                className={cn(
                                    "group flex items-center gap-5 p-5 rounded-2xl text-left transition-all duration-300 border",
                                    activeCase.id === useCase.id
                                        ? "bg-white border-primary/20 shadow-xl shadow-primary/5 scale-105 z-10"
                                        : "bg-white/40 border-transparent hover:bg-white hover:border-black/5 hover:shadow-lg hover:scale-102"
                                )}
                            >
                                <div className={cn(
                                    "p-3.5 rounded-xl transition-all duration-300",
                                    activeCase.id === useCase.id
                                        ? "bg-primary text-white shadow-lg shadow-primary/30"
                                        : "bg-primary/5 text-muted-foreground group-hover:bg-primary/10 group-hover:text-primary"
                                )}>
                                    <useCase.icon className="w-6 h-6" />
                                </div>
                                <div className="flex-1">
                                    <div className={cn(
                                        "font-bold text-lg mb-1 transition-colors",
                                        activeCase.id === useCase.id ? "text-foreground" : "text-muted-foreground group-hover:text-foreground"
                                    )}>
                                        {useCase.label}
                                    </div>
                                    <div className="text-xs font-medium text-muted-foreground uppercase tracking-wider opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                        Explore Solution
                                    </div>
                                </div>
                                {activeCase.id === useCase.id && (
                                    <ArrowRight className="w-5 h-5 text-primary animate-pulse" />
                                )}
                            </button>
                        ))}
                    </div>

                    {/* Content Preview - Glass Card */}
                    <div className="lg:col-span-8">
                        <div className="h-full bg-white rounded-[2.5rem] p-8 md:p-14 shadow-2xl border border-black/5 relative overflow-hidden transition-all duration-500">
                            {/* Accent Gradients within card */}
                            <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-primary/5 to-transparent rounded-full blur-3xl opacity-50 pointer-events-none" />

                            <div className="relative z-10 flex flex-col h-full justify-between">
                                <div>
                                    <div className="flex items-center gap-4 mb-8">
                                        <div className="p-3 bg-primary/10 rounded-2xl">
                                            <activeCase.icon className="w-8 h-8 text-primary" />
                                        </div>
                                        <h3 className="text-3xl md:text-5xl font-bold text-foreground">{activeCase.title}</h3>
                                    </div>

                                    <p className="text-xl md:text-2xl text-muted-foreground mb-12 leading-relaxed font-light">
                                        {activeCase.description}
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                    {activeCase.stats.map((stat, i) => (
                                        <div key={i} className="group bg-primary/5 hover:bg-white border border-transparent hover:border-black/5 rounded-2xl p-6 transition-all duration-300 hover:shadow-xl hover:-translate-y-1">
                                            <div className="flex items-center justify-center w-8 h-8 rounded-full bg-white shadow-sm mb-4 group-hover:bg-primary/10">
                                                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                                            </div>
                                            <span className="block font-bold text-foreground text-lg group-hover:text-primary transition-colors">{stat}</span>
                                        </div>
                                    ))}
                                </div>

                                <div className="mt-12 pt-8 border-t border-black/5 flex justify-end">
                                    <Button size="lg" className="rounded-full px-8 text-lg shadow-lg hover:shadow-primary/20 transition-all">
                                        Learn more about {activeCase.label}
                                        <ArrowRight className="ml-2 w-5 h-5" />
                                    </Button>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default UseCases;
