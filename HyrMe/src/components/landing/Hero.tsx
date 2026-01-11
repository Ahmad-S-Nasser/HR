import React from 'react';
import { Button } from '@/components/ui/button';
import { ArrowRight, CheckCircle, PlayCircle } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import HeroCarousel from './HeroCarousel';

const Hero = () => {
    const navigate = useNavigate();

    return (
        <section className="relative h-screen min-h-[800px] flex items-center justify-center overflow-hidden">

            {/* Dynamic Background Carousel */}
            <HeroCarousel />

            {/* Content Overlay */}
            <div className="container relative z-10 mx-auto px-6 text-center pt-20">

                <div className="max-w-5xl mx-auto animate-fade-in-up">
                    {/* Badge */}
                    <div className="inline-flex items-center gap-2 bg-white/80 backdrop-blur-md border border-primary/20 px-5 py-2 rounded-full mb-10 shadow-sm hover:border-primary/50 transition-colors cursor-default">
                        <span className="relative flex h-3 w-3">
                            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                            <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
                        </span>
                        <span className="text-sm font-semibold text-primary tracking-wide">AI Recruitment V2.0 is Live</span>
                    </div>

                    {/* Headline */}
                    <h1 className="text-6xl md:text-8xl lg:text-9xl font-bold tracking-tighter mb-8 leading-[0.9] text-foreground drop-shadow-sm">
                        Hire Smarter, <br />
                        <span className="bg-gradient-to-r from-primary via-purple-600 to-secondary bg-clip-text text-transparent">
                            Not Harder.
                        </span>
                    </h1>

                    {/* Subheadline */}
                    <p className="text-xl md:text-3xl text-muted-foreground mb-12 leading-relaxed max-w-3xl mx-auto font-light">
                        Automate sourcing, screening, and interviewing with autonomous AI agents. <span className="text-foreground font-medium">Save 80%</span> of your hiring time.
                    </p>

                    {/* CTAs */}
                    <div className="flex flex-col sm:flex-row items-center justify-center gap-6 mb-16">
                        <Button
                            size="lg"
                            className="h-16 px-12 text-xl rounded-full bg-primary hover:bg-primary/90 text-white shadow-lg hover:shadow-primary/25 hover:scale-105 transition-all duration-300 w-full sm:w-auto"
                            onClick={() => navigate('/register-company')}
                        >
                            Start Free Trial
                            <ArrowRight className="ml-3 w-6 h-6" />
                        </Button>
                        <Button
                            variant="outline"
                            size="lg"
                            className="h-16 px-12 text-xl rounded-full border-2 border-primary/10 bg-white/50 backdrop-blur-sm text-foreground hover:bg-white/80 hover:border-primary/30 w-full sm:w-auto group transition-all"
                            onClick={() => navigate('/login')}
                        >
                            <PlayCircle className="mr-3 w-6 h-6 text-primary group-hover:scale-110 transition-transform" />
                            Watch Demo
                        </Button>
                    </div>

                    {/* Trust Indicators */}
                    <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6 text-sm md:text-base font-medium text-muted-foreground">
                        <div className="flex items-center gap-2.5 bg-foreground text-background backdrop-blur-sm px-4 py-2 rounded-full border border-black/5 hover:bg-foreground/90 transition-colors shadow-md">
                            <CheckCircle className="w-5 h-5 text-success" />
                            <span>No credit card required</span>
                        </div>
                        <div className="flex items-center gap-2.5 bg-foreground text-background backdrop-blur-sm px-4 py-2 rounded-full border border-black/5 hover:bg-foreground/90 transition-colors shadow-md">
                            <CheckCircle className="w-5 h-5 text-success" />
                            <span>14-day free trial</span>
                        </div>
                        <div className="flex items-center gap-2.5 bg-foreground text-background backdrop-blur-sm px-4 py-2 rounded-full border border-black/5 hover:bg-foreground/90 transition-colors shadow-md">
                            <CheckCircle className="w-5 h-5 text-success" />
                            <span>SOC2 Compliant</span>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bottom Gradient Fade to merge with next section */}
            <div className="absolute bottom-0 left-0 w-full h-32 bg-gradient-to-t from-background to-transparent z-10" />
        </section>
    );
};

export default Hero;
