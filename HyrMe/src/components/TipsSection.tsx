import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Lightbulb, UserCheck, Target, TrendingUp, ExternalLink } from 'lucide-react';

interface Tip {
  icon: React.ReactNode;
  title: string;
  description: string;
}

const TipsSection: React.FC = () => {
  const navigate = useNavigate();
  const tips: Tip[] = [
    {
      icon: <UserCheck className="w-6 h-6" />,
      title: 'Complete Your Profile',
      description: 'Add skills, experience, and preferences to get better job matches and stand out to employers.'
    },
    {
      icon: <Target className="w-6 h-6" />,
      title: 'Smart Job Suggestions',
      description: 'Our AI analyzes your profile to recommend jobs that match your skills and career goals.'
    },
    {
      icon: <TrendingUp className="w-6 h-6" />,
      title: 'Track Your Applications',
      description: 'Monitor application status, schedule interviews, and get insights on your job search progress.'
    }
  ];

  return (
    <section className="max-w-7xl mx-auto px-6 py-16">
      <div className="text-center mb-12">
        <div className="inline-flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-2xl bg-gradient-secondary flex items-center justify-center">
            <Lightbulb className="w-6 h-6 text-secondary-foreground" />
          </div>
          <h2 className="text-3xl font-bold text-foreground">Getting Started</h2>
        </div>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Follow these simple steps to maximize your job search success
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-12">
        {tips.map((tip, index) => (
          <Card key={index} className="border-border/50 bg-gradient-subtle hover:shadow-md transition-all duration-300">
            <CardHeader className="text-center pb-4">
              <div className="w-16 h-16 rounded-2xl bg-primary-glow/20 flex items-center justify-center mx-auto mb-4">
                <div className="text-primary">
                  {tip.icon}
                </div>
              </div>
              <CardTitle className="text-xl font-semibold text-foreground">
                {tip.title}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground text-center leading-relaxed">
                {tip.description}
              </p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Help Center CTA */}
      <div className="text-center">
        <Card className="inline-block border-accent/40 bg-accent/10">
          <CardContent className="p-8">
            <h3 className="text-xl font-semibold text-foreground mb-3">
              Need More Help?
            </h3>
            <p className="text-muted-foreground mb-6 max-w-md">
              Visit our comprehensive help center for detailed guides, FAQs, and support resources.
            </p>
            <Button variant="accent" size="lg" onClick={() => navigate('/help')}>
              Help Center & FAQ
              <ExternalLink className="ml-2 w-4 h-4" />
            </Button>
          </CardContent>
        </Card>
      </div>
    </section>
  );
};

export default TipsSection;