import React from 'react';
import { Check, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';

const pricingPlans = [
    {
        name: "Starter",
        price: "$299",
        description: "Perfect for growing startups hiring 1-5 roles per month.",
        features: [
            "5 Active Jobs",
            "AI Candidate Sourcing",
            "Smart CV Parsing",
            "Email Support",
            "1 Team Member"
        ],
        missing: ["AI Video Interviews", "API Access", "Custom Branding"],
        popular: false
    },
    {
        name: "Scale",
        price: "$599",
        description: "For scaling teams needing specialized screening tools.",
        features: [
            "15 Active Jobs",
            "AI Candidate Sourcing",
            "Smart CV Parsing",
            "AI Video Interviews (50/mo)",
            "Priority Support",
            "5 Team Members"
        ],
        missing: ["API Access", "Custom Branding", "Dedicated Account Manager"],
        popular: true
    },
    {
        name: "Enterprise",
        price: "Custom",
        description: "Full recruiting automation for large organizations.",
        features: [
            "Unlimited Active Jobs",
            "AI Candidate Sourcing",
            "Smart CV Parsing",
            "Unlimited AI Interviews",
            "24/7 Dedicated Support",
            "Unlimited Team Members",
            "API Access",
            "Custom Branding"
        ],
        missing: [],
        popular: false
    }
];

const Pricing = () => {
    const navigate = useNavigate();

    return (
        <section id="pricing" className="py-24">
            <div className="container mx-auto px-6">
                <div className="text-center mb-16">
                    <h2 className="text-3xl md:text-5xl font-bold mb-6">Simple, Transparent Pricing</h2>
                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                        Choose the plan that fits your hiring needs. No hidden fees.
                    </p>
                </div>

                <div className="grid md:grid-cols-3 gap-8 max-w-7xl mx-auto">
                    {pricingPlans.map((plan, index) => (
                        <Card
                            key={index}
                            className={cn(
                                "relative flex flex-col border shadow-lg hover:shadow-xl transition-all duration-300",
                                plan.popular ? "border-primary shadow-primary/10 scale-105 z-10" : "border-muted"
                            )}
                        >
                            {plan.popular && (
                                <div className="absolute -top-4 left-1/2 -translate-x-1/2 bg-primary text-primary-foreground px-4 py-1 rounded-full text-sm font-bold shadow-lg">
                                    Most Popular
                                </div>
                            )}

                            <CardHeader>
                                <CardTitle className="text-2xl font-bold">{plan.name}</CardTitle>
                                <div className="mt-4 mb-2">
                                    <span className="text-4xl font-bold">{plan.price}</span>
                                    {plan.price !== "Custom" && <span className="text-muted-foreground">/month</span>}
                                </div>
                                <CardDescription className="h-12">{plan.description}</CardDescription>
                            </CardHeader>

                            <CardContent className="flex-1">
                                <ul className="space-y-4">
                                    {plan.features.map((feature, i) => (
                                        <li key={i} className="flex items-start gap-3">
                                            <Check className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                                            <span className="text-sm">{feature}</span>
                                        </li>
                                    ))}
                                    {plan.missing.map((feature, i) => (
                                        <li key={i} className="flex items-start gap-3 text-muted-foreground/50">
                                            <X className="w-5 h-5 shrink-0 mt-0.5" />
                                            <span className="text-sm">{feature}</span>
                                        </li>
                                    ))}
                                </ul>
                            </CardContent>

                            <CardFooter>
                                <Button
                                    className={cn("w-full", plan.popular ? "bg-gradient-primary" : "")}
                                    variant={plan.popular ? "default" : "outline"}
                                    size="lg"
                                    onClick={() => navigate('/register-company-admin')}
                                >
                                    {plan.price === "Custom" ? "Contact Sales" : "Get Started"}
                                </Button>
                            </CardFooter>
                        </Card>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default Pricing;
