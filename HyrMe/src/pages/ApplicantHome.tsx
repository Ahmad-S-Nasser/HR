import React from 'react';
import WelcomeHeader from '@/components/WelcomeHeader';
import ActionCards from '@/components/ActionCards';
import ProgressTracker from '@/components/ProgressTracker';
import TipsSection from '@/components/TipsSection';
import ApplicantLayout from '@/layouts/ApplicantLayout';

import GamificationHub from '@/components/gamification/GamificationHub';

const ApplicantHome: React.FC = () => {
  return (
    <ApplicantLayout>
      {/* SEO Meta Tags */}
      <title>Welcome to Hyrme | Find Your Perfect Career</title>
      <meta
        name="description"
        content="Start your job search journey with Hyrme's personalized recommendations, smart profile completion, and comprehensive application tracking."
      />

      {/* Welcome Header */}
      <WelcomeHeader />

      {/* Quick Action Cards */}
      <ActionCards />

      {/* Gamification Hub */}
      <div className="mt-12">
        <GamificationHub />
      </div>

      {/* Progress Tracker */}
      <ProgressTracker />

      {/* Tips & Guidance */}
      <TipsSection />
    </ApplicantLayout>
  );
};

export default ApplicantHome;
