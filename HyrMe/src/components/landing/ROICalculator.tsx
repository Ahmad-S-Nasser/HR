import React, { useState, useEffect } from 'react';
import { Slider } from '@/components/ui/slider';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Calculator, DollarSign, Clock } from 'lucide-react';

const ROICalculator = () => {
    const [hiresPerYear, setHiresPerYear] = useState([20]);
    const [hoursPerHire, setHoursPerHire] = useState([30]);
    const [recruiterHourlyRate, setRecruiterHourlyRate] = useState([50]);

    const [savings, setSavings] = useState({
        hours: 0,
        money: 0
    });

    useEffect(() => {
        // Assumptions:
        // AI reduces time to hire by 80%
        const currentTotalHours = hiresPerYear[0] * hoursPerHire[0];
        const currentTotalCost = currentTotalHours * recruiterHourlyRate[0];

        const newTotalHours = currentTotalHours * 0.2; // 80% reduction
        const newTotalCost = newTotalHours * recruiterHourlyRate[0];

        setSavings({
            hours: Math.round(currentTotalHours - newTotalHours),
            money: Math.round(currentTotalCost - newTotalCost)
        });
    }, [hiresPerYear, hoursPerHire, recruiterHourlyRate]);

    return (
        <section className="py-24 bg-gradient-to-br from-background to-muted/50">
            <div className="container mx-auto px-6">
                <div className="text-center mb-16">
                    <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full mb-6">
                        <Calculator className="w-5 h-5" />
                        <span className="font-semibold">Savings Estimator</span>
                    </div>
                    <h2 className="text-3xl md:text-5xl font-bold mb-6">Calculate Your ROI</h2>
                    <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
                        See exactly how much time and money HireMeAI can save your recruitment team.
                    </p>
                </div>

                <div className="grid lg:grid-cols-2 gap-12 items-start max-w-6xl mx-auto">
                    {/* Controls */}
                    <Card className="shadow-lg border-muted/50">
                        <CardContent className="p-8 space-y-10">
                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <label className="font-semibold text-lg">Hires Per Year</label>
                                    <span className="bg-muted px-3 py-1 rounded-md font-mono text-primary font-bold">{hiresPerYear}</span>
                                </div>
                                <Slider
                                    value={hiresPerYear}
                                    onValueChange={setHiresPerYear}
                                    max={500}
                                    min={1}
                                    step={1}
                                    className="py-4"
                                />
                                <p className="text-sm text-muted-foreground">Number of new employees you hire annually.</p>
                            </div>

                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <label className="font-semibold text-lg">Hours Per Hire</label>
                                    <span className="bg-muted px-3 py-1 rounded-md font-mono text-primary font-bold">{hoursPerHire} hrs</span>
                                </div>
                                <Slider
                                    value={hoursPerHire}
                                    onValueChange={setHoursPerHire}
                                    max={100}
                                    min={5}
                                    step={1}
                                    className="py-4"
                                />
                                <p className="text-sm text-muted-foreground">Average hours spent screening, scheduling, and interviewing per candidate.</p>
                            </div>

                            <div className="space-y-4">
                                <div className="flex justify-between items-center">
                                    <label className="font-semibold text-lg">Recruiter Cost/Hr</label>
                                    <span className="bg-muted px-3 py-1 rounded-md font-mono text-primary font-bold">${recruiterHourlyRate}</span>
                                </div>
                                <Slider
                                    value={recruiterHourlyRate}
                                    onValueChange={setRecruiterHourlyRate}
                                    max={200}
                                    min={20}
                                    step={5}
                                    className="py-4"
                                />
                                <p className="text-sm text-muted-foreground">Average hourly cost (salary + overhead) of your recruitment team.</p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Results */}
                    <div className="space-y-6">
                        <div className="grid sm:grid-cols-2 gap-6">
                            <Card className="bg-primary text-primary-foreground border-none shadow-xl transform hover:scale-105 transition-transform duration-300">
                                <CardContent className="p-8 text-center">
                                    <div className="w-12 h-12 bg-primary-foreground/20 rounded-full flex items-center justify-center mx-auto mb-4">
                                        <DollarSign className="w-6 h-6" />
                                    </div>
                                    <div className="text-4xl font-bold mb-2">${savings.money.toLocaleString()}</div>
                                    <div className="opacity-90 font-medium">Annual Savings</div>
                                </CardContent>
                            </Card>

                            <Card className="bg-background border-primary/20 shadow-xl dark:bg-muted/10 transform hover:scale-105 transition-transform duration-300">
                                <CardContent className="p-8 text-center">
                                    <div className="w-12 h-12 bg-primary/10 text-primary rounded-full flex items-center justify-center mx-auto mb-4">
                                        <Clock className="w-6 h-6" />
                                    </div>
                                    <div className="text-4xl font-bold mb-2 text-foreground">{savings.hours.toLocaleString()}</div>
                                    <div className="text-muted-foreground font-medium">Hours Saved</div>
                                </CardContent>
                            </Card>
                        </div>

                        <Card className="bg-gradient-to-r from-purple-900 to-indigo-900 text-white border-none shadow-2xl overflow-hidden relative">
                            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-3xl translate-x-1/2 -translate-y-1/2" />
                            <CardContent className="p-8 relative z-10">
                                <h3 className="text-2xl font-bold mb-4">Ready to start saving?</h3>
                                <p className="text-purple-100 mb-6">
                                    Join 500+ companies using HireMeAI to streamline their hiring process.
                                </p>
                                <Button variant="secondary" size="lg" className="w-full font-bold">
                                    Start Your Free Trial
                                </Button>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ROICalculator;
