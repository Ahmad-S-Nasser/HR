import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import WelcomeHeader from '@/components/WelcomeHeader';
import ActionCards from '@/components/ActionCards';
import ProgressTracker from '@/components/ProgressTracker';
import TipsSection from '@/components/TipsSection';
import Footer from '@/components/Footer';
import Navbar from '@/components/Navbar';

import { useAuth } from '@/context/AuthContext';
import TopCandidates from '@/components/landing/TopCandidates';
import TopCompanies from '@/components/landing/TopCompanies';
import TopVacancies from '@/components/landing/TopVacancies';
import LandingNavbar from '@/components/landing/LandingNavbar';
import Hero from '@/components/landing/Hero';
import Features from '@/components/landing/Features';
import UseCases from '@/components/landing/UseCases';
import ROICalculator from '@/components/landing/ROICalculator';
import Pricing from '@/components/landing/Pricing';

const Index: React.FC = () => {
  const { user, isAuthenticated, hasRole } = useAuth();
  const navigate = useNavigate();
  const firstName = user?.name?.split(' ')[0] || 'Guest';

  useEffect(() => {
    if (isAuthenticated && hasRole('Applicant')) {
      navigate('/welcome');
    }
  }, [isAuthenticated, user, navigate, hasRole]);

  return (
    <div className="min-h-screen bg-background font-sans selection:bg-primary/20">
      <LandingNavbar />

      <main>
        <Hero />
        <TopCompanies />
        <Features />
        <TopCandidates />
        <TopVacancies />
        <UseCases />
        <ROICalculator />
        <Pricing />
      </main>

      <Footer />
    </div>
  );
};

export default Index;
