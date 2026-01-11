import React from 'react';
import { Bot, Users, Brain, Shield, Clock, Zap } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

const features = [
    {
        icon: Bot,
        title: "AI Candidate Sourcing",
        description: "Our autonomous agents scan over 50+ platforms to find the perfect candidates that match your exact criteria, 24/7."
    },
    {
        icon: Brain,
        title: "Smart CV Analysis",
        description: "Advanced NLP parses resumes, ranks candidates based on potential, and highlights key skills and experience gaps."
    },
    {
        icon: Users,
        title: "Automated Interviews",
        description: "Conduct preliminary video and technical interviews with our AI avatars that adapt questions based on candidate responses."
    },
    {
        icon: Zap,
        title: "Instant Ranking",
        description: "Get a shortlisted, ranked list of top talent within minutes of posting a job, not weeks."
    },
    {
        icon: Shield,
        title: "Bias Elimination",
        description: "Our algorithms are trained to focus purely on skills and merit, ensuring a diverse and fair hiring process."
    },
    {
        icon: Clock,
        title: "Time-to-Hire Reduction",
        description: "Cut your hiring cycle by up to 80% by automating the repetitive screening and scheduling tasks."
    }
];

const Features = () => {
    return (
        <section id="features" className="py-24 bg-muted/30">
            <div className="container mx-auto px-6">
                <div className="text-center max-w-3xl mx-auto mb-16">
                    <h2 className="text-3xl md:text-5xl font-bold mb-6 bg-gradient-to-r from-primary to-purple-600 bg-clip-text text-transparent">
                        Recruitment on Auto-Pilot
                    </h2>
                    <p className="text-xl text-muted-foreground">
                        Replace manual screening with intelligent automation. Our platform handles the heavy lifting so you can focus on closing the deal.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                    {features.map((feature, index) => (
                        <Card key={index} className="border-none shadow-lg hover:shadow-xl transition-all duration-300 bg-background/50 backdrop-blur-sm group hover:-translate-y-1">
                            <CardHeader>
                                <div className="w-14 h-14 rounded-2xl bg-primary/10 flex items-center justify-center mb-4 text-primary group-hover:bg-primary group-hover:text-primary-foreground transition-colors">
                                    <feature.icon className="w-8 h-8" />
                                </div>
                                <CardTitle className="text-xl font-bold">{feature.title}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <CardDescription className="text-base leading-relaxed">
                                    {feature.description}
                                </CardDescription>
                            </CardContent>
                        </Card>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Features;
