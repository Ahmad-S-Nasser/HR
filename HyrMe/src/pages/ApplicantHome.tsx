import React from 'react';
import WelcomeHeader from '@/components/WelcomeHeader';
import ActionCards from '@/components/ActionCards';
import ProgressTracker from '@/components/ProgressTracker';
import TipsSection from '@/components/TipsSection';
import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';

const ApplicantHome: React.FC = () => {
  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      {/* SEO Meta Tags */}
      <title>Welcome to Hyrme | Find Your Perfect Career</title>
      <meta 
        name="description" 
        content="Start your job search journey with Hyrme's personalized recommendations, smart profile completion, and comprehensive application tracking." 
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

export default ApplicantHome;
