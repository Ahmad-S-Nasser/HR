import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, Circle } from 'lucide-react';

interface ProgressStep {
  id: string;
  label: string;
  completed: boolean;
}

const ProgressTracker: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const steps: ProgressStep[] = [
    { id: 'account', label: 'Account Activated', completed: isAuthenticated },
    { id: 'verification', label: 'Email & Phone Verified', completed: false }, // Assume false if just registered or guest
    { id: 'profile', label: 'Profile Completed', completed: false },
    { id: 'application', label: 'First Application Submitted', completed: false },
  ];

  // If authenticated, we might want to fetch real progress from backend, but for now we'll stick to this mock logic slightly improved
  // If not authenticated, completedSteps is 0 (or handled below specifically)

  const completedSteps = isAuthenticated ? steps.filter(step => step.completed).length : 0;
  const progressPercentage = (completedSteps / steps.length) * 100;

  return (
    <section className="max-w-7xl mx-auto px-6 py-16">
      <Card className="bg-gradient-subtle border-border/50">
        <CardHeader>
          <CardTitle className="text-2xl font-semibold text-foreground flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-primary flex items-center justify-center">
              <Check className="w-5 h-5 text-primary-foreground" />
            </div>
            Your Progress
          </CardTitle>
          <p className="text-muted-foreground">
            {isAuthenticated
              ? `You've completed ${completedSteps} of ${steps.length} onboarding steps`
              : "Sign in to track your job application progress"}
          </p>
        </CardHeader>
        <CardContent>
          {/* Progress Bar */}
          <div className="mb-8">
            <div className="flex justify-between text-sm text-muted-foreground mb-2">
              <span>Progress</span>
              <span>{Math.round(progressPercentage)}% complete</span>
            </div>
            <div className="h-3 bg-muted rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-primary transition-all duration-700 ease-out"
                style={{ width: `${progressPercentage}%` }}
              />
            </div>
          </div>

          {/* Steps List */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {steps.map((step, index) => (
              <div
                key={step.id}
                className="flex items-center gap-3 p-4 rounded-lg bg-card/50 border border-border/30"
              >
                <div className={`flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center ${step.completed
                  ? 'bg-success text-success-foreground'
                  : 'bg-muted text-muted-foreground border-2 border-border'
                  }`}>
                  {step.completed ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Circle className="w-3 h-3 fill-current" />
                  )}
                </div>
                <span className={`text-sm font-medium ${step.completed ? 'text-foreground' : 'text-muted-foreground'
                  }`}>
                  {step.label}
                </span>
              </div>
            ))}
          </div>

          {!isAuthenticated && (
            <div className="mt-8 flex justify-center">
              <Button onClick={() => navigate('/login')} className="w-full sm:w-auto">
                Sign In or Register to Start
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </section>
  );
};

export default ProgressTracker;