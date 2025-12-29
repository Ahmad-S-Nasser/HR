import React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { User, Search, BarChart3, ArrowRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface ActionCard {
  title: string;
  description: string;
  icon: React.ReactNode;
  variant: 'primary' | 'secondary' | 'accent';
  action: () => void;
}

const ActionCards: React.FC = () => {
  const navigate = useNavigate();
  
  const actionCards: ActionCard[] = [
    {
      title: 'Complete Your Profile',
      description: 'Review and enhance your parsed CV data to attract the best opportunities.',
      icon: <User className="w-8 h-8" />,
      variant: 'primary',
      action: () => navigate('/profile')
    },
    {
      title: 'Find Jobs',
      description: 'Explore job opportunities with smart filters and personalized recommendations.',
      icon: <Search className="w-8 h-8" />,
      variant: 'secondary',
      action: () => navigate('/jobs')
    },
    {
      title: 'View Dashboard',
      description: 'Access your application history, profile summary, and job suggestions.',
      icon: <BarChart3 className="w-8 h-8" />,
      variant: 'accent',
      action: () => navigate('/dashboard')
    }
  ];

  const getCardStyles = (variant: string) => {
    switch (variant) {
      case 'primary':
        return 'border-primary/20 hover:border-primary/40 hover:shadow-glow bg-gradient-to-br from-card to-primary/5';
      case 'secondary':
        return 'border-secondary/20 hover:border-secondary/40 hover:shadow-lg bg-gradient-to-br from-card to-secondary/5';
      case 'accent':
        return 'border-accent/40 hover:border-accent/60 hover:shadow-md bg-gradient-to-br from-card to-accent/20';
      default:
        return '';
    }
  };

  const getIconStyles = (variant: string) => {
    switch (variant) {
      case 'primary':
        return 'text-primary bg-primary-glow/20';
      case 'secondary':
        return 'text-secondary bg-secondary-glow/20';
      case 'accent':
        return 'text-accent-foreground bg-accent';
      default:
        return '';
    }
  };

  return (
    <section className="max-w-7xl mx-auto px-6 -mt-8 relative z-10">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {actionCards.map((card, index) => (
          <Card 
            key={index} 
            className={`group cursor-pointer transition-all duration-500 hover:scale-105 ${getCardStyles(card.variant)}`}
            onClick={card.action}
          >
            <CardHeader className="pb-4">
              <div className={`w-16 h-16 rounded-2xl flex items-center justify-center mb-4 ${getIconStyles(card.variant)}`}>
                {card.icon}
              </div>
              <CardTitle className="text-xl font-semibold text-foreground group-hover:text-primary transition-colors">
                {card.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4 leading-relaxed">
                {card.description}
              </p>
              <Button variant={card.variant as any} className="group-hover:shadow-md transition-all">
                Get Started
                <ArrowRight className="ml-2 w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </section>
  );
};

export default ActionCards;