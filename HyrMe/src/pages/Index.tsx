import React from 'react';
import LandingNavbar from '@/components/landing/LandingNavbar';
import Hero from '@/components/landing/Hero';
import Footer from '@/components/Footer';
import Features from '@/components/landing/Features';
import UseCases from '@/components/landing/UseCases';
import ROICalculator from '@/components/landing/ROICalculator';
import Pricing from '@/components/landing/Pricing';

const Index: React.FC = () => {
  return (
    <div className="min-h-screen bg-background font-sans selection:bg-primary/20">
      {/* SEO Meta Tags */}
      <title>HireMeAI | The Future of Automated Recruitment</title>
      <meta
        name="description"
        content="HireMeAI helps companies save 80% of hiring time with AI-automated sourcing, screening, and interviewing."
      />
      
      {/* Welcome Header */}
      <WelcomeHeader applicantName="John" />
      
      {/* Quick Action Cards */}
      <ActionCards />
      
      {/* Progress Tracker */}
      <ProgressTracker />
      
      {/* Tips & Guidance */}
      <TipsSection />
      
      {/* Footer */}
      <Footer />
    </div>
  );
};

export default Index;
