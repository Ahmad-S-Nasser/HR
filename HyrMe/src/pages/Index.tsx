import React from 'react';
import WelcomeHeader from '@/components/WelcomeHeader';
import ActionCards from '@/components/ActionCards';
import ProgressTracker from '@/components/ProgressTracker';
import TipsSection from '@/components/TipsSection';
import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';

import { useAuth } from '@/context/AuthContext';

const Index: React.FC = () => {
  const { user } = useAuth();
  const firstName = user?.name?.split(' ')[0] || 'Guest';

  return (
    <div className="min-h-screen bg-background font-sans selection:bg-primary/20">
      {/* SEO Meta Tags */}
      <title>HireMeAI | The Future of Automated Recruitment</title>
      <meta
        name="description"
        content="HireMeAI helps companies save 80% of hiring time with AI-automated sourcing, screening, and interviewing."
      />

      {/* Navbar */}
      <Navbar />

      {/* Welcome Header */}
      <WelcomeHeader applicantName={firstName} />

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
