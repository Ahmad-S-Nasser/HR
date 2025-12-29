import React from 'react';

interface WelcomeHeaderProps {
  applicantName?: string;
}

const WelcomeHeader: React.FC<WelcomeHeaderProps> = ({ applicantName = "John" }) => {
  return (
    <header className="relative bg-gradient-hero overflow-hidden">
      <div className="absolute inset-0 bg-gradient-subtle opacity-10" />
      <div className="relative max-w-7xl mx-auto px-6 py-16 sm:py-24">
        <div className="text-center">
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-primary-foreground mb-4">
            Welcome, {applicantName}!
          </h1>
          <p className="text-xl sm:text-2xl text-primary-foreground/90 max-w-3xl mx-auto leading-relaxed">
            Let's help you find the perfect job. Start by completing your profile or exploring opportunities.
          </p>
        </div>
      </div>
      
      {/* Decorative elements */}
      <div className="absolute top-0 left-0 w-32 h-32 bg-primary-glow/20 rounded-full -translate-x-16 -translate-y-16" />
      <div className="absolute bottom-0 right-0 w-48 h-48 bg-secondary-glow/20 rounded-full translate-x-24 translate-y-24" />
    </header>
  );
};

export default WelcomeHeader;