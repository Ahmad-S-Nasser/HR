import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Check, Circle, Loader2 } from 'lucide-react';
import { candidatesApi } from '@/services/api';

interface ProgressStep {
  id: string;
  label: string;
  completed: boolean;
}

const ProgressTracker: React.FC = () => {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [steps, setSteps] = useState<ProgressStep[]>([
    { id: 'basic', label: 'Basic Information', completed: false },
    { id: 'email', label: 'Email Verified', completed: false },
    { id: 'phone', label: 'Phone Verified', completed: false },
    { id: 'cv', label: 'CV Uploaded', completed: false },
    { id: 'experience', label: 'Work Experience', completed: false },
    { id: 'education', label: 'Education', completed: false },
    { id: 'skills', label: 'Skills', completed: false },
    { id: 'application', label: 'First Application', completed: false },
  ]);

  useEffect(() => {
    const fetchProgress = async () => {
      if (!isAuthenticated) {
        setLoading(false);
        return;
      }

      try {
        const response = await candidatesApi.getCandidateProfile();
        if (response.isSuccess && response.data) {
          const data = response.data;
          const hasBasicInfo = !!(data.name && data.title && data.summary && data.location);
          const hasEmail = !!data.email;
          const hasPhone = !!data.phone;
          const hasExperience = (data.experience && data.experience.length > 0);
          const hasEducation = (data.education && data.education.length > 0);
          const hasSkills = (data.skills && data.skills.length > 0);
          const hasCv = !!data.hasCv;
          const hasApplications = (data.applicationCount > 0);

          setSteps([
            { id: 'basic', label: 'Basic Information', completed: hasBasicInfo },
            { id: 'email', label: 'Email Verified', completed: hasEmail },
            { id: 'phone', label: 'Phone Verified', completed: hasPhone },
            { id: 'cv', label: 'CV Uploaded', completed: hasCv },
            { id: 'experience', label: 'Work Experience', completed: hasExperience },
            { id: 'education', label: 'Education', completed: hasEducation },
            { id: 'skills', label: 'Skills', completed: hasSkills },
            { id: 'application', label: 'First Application', completed: hasApplications },
          ]);
        }
      } catch (error) {
        console.error("Failed to load progress", error);
      } finally {
        setLoading(false);
      }
    };

    fetchProgress();
  }, [isAuthenticated]);

  const completedSteps = steps.filter(step => step.completed).length;
  const progressPercentage = (completedSteps / steps.length) * 100;

  if (loading) {
    return (
      <section className="max-w-7xl mx-auto px-6 py-8">
        <div className="flex justify-center p-8">
          <Loader2 className="animate-spin text-primary" />
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-7xl mx-auto px-6 py-8">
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
            {steps.map((step) => (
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