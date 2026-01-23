import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Check } from 'lucide-react';

const plans = [
    {
        name: 'Starter',
        price: '$49',
        period: '/month',
        description: 'Perfect for small teams hiring occasionally.',
        features: ['1 Active Job Posting', 'Access to 50 Candidates/mo', 'Basic Analytics', 'Email Support'],
        highlight: false
    },
    {
        name: 'Professional',
        price: '$149',
        period: '/month',
        description: 'For growing companies with regular hiring needs.',
        features: ['5 Active Job Postings', 'Unlimited Candidate Search', 'Advanced Analytics', 'Priority Support', 'AI Matching'],
        highlight: true
    },
    {
        name: 'Enterprise',
        price: 'Custom',
        period: '',
        description: 'Tailored solutions for large organizations.',
        features: ['Unlimited Job Postings', 'Dedicated Account Manager', 'API Access', 'SSO & Custom Integrations', 'White-labeling'],
        highlight: false
    }
];

const SelectPlan: React.FC = () => {
    const navigate = useNavigate();

    const handleSelectPlan = (planName: string) => {
        // Navigate to payment with plan details
        navigate(`/payment?plan=${planName}`);
    };

    return (
        <div className="min-h-screen bg-gray-50/50 flex flex-col items-center py-12 px-4">
            <div className="text-center mb-10 space-y-4">
                <h1 className="text-4xl font-bold tracking-tight">Choose the right plan for your team</h1>
                <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                    Unlock powerful hiring tools to find your next top talent. Simple pricing, cancel anytime.
                </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-7xl w-full">
                {plans.map((plan) => (
                    <Card
                        key={plan.name}
                        className={`flex flex-col relative ${plan.highlight ? 'border-primary shadow-lg scale-105 z-10' : 'border-border'}`}
                    >
                        {plan.highlight && (
                            <div className="absolute -top-4 left-0 right-0 flex justify-center">
                                <span className="bg-primary text-primary-foreground text-sm font-medium px-3 py-1 rounded-full">
                                    Most Popular
                                </span>
                            </div>
                        )}
                        <CardHeader>
                            <CardTitle className="text-2xl">{plan.name}</CardTitle>
                            <CardDescription>{plan.description}</CardDescription>
                        </CardHeader>
                        <CardContent className="flex-1">
                            <div className="mb-6">
                                <span className="text-4xl font-bold">{plan.price}</span>
                                <span className="text-muted-foreground">{plan.period}</span>
                            </div>
                            <ul className="space-y-3">
                                {plan.features.map((feature, i) => (
                                    <li key={i} className="flex items-center gap-2">
                                        <Check className="h-4 w-4 text-green-500 shrink-0" />
                                        <span className="text-sm">{feature}</span>
                                    </li>
                                ))}
                            </ul>
                        </CardContent>
                        <CardFooter>
                            <Button
                                className="w-full"
                                variant={plan.highlight ? 'default' : 'outline'}
                                onClick={() => handleSelectPlan(plan.name)}
                            >
                                {plan.price === 'Custom' ? 'Contact Sales' : 'Get Started'}
                            </Button>
                        </CardFooter>
                    </Card>
                ))}
            </div>
        </div>
    );
};

export default SelectPlan;
