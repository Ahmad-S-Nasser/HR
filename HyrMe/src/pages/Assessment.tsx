import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { AlertTriangle, Camera, Clock, Eye, Monitor, CheckCircle, ArrowLeft, ArrowRight } from 'lucide-react';

interface Question {
  id: string;
  type: 'multiple-choice' | 'coding' | 'short-answer';
  question: string;
  options?: string[];
  answer?: string;
}

const Assessment: React.FC = () => {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [timeRemaining, setTimeRemaining] = useState(45 * 60); // 45 minutes in seconds
  const [isMonitoring, setIsMonitoring] = useState(true);
  const [tabSwitchWarning, setTabSwitchWarning] = useState(false);
  const [answers, setAnswers] = useState<Record<string, string>>({});

  const questions: Question[] = [
    {
      id: '1',
      type: 'multiple-choice',
      question: 'Which of the following is the correct way to create a React functional component?',
      options: [
        'function MyComponent() { return <div>Hello</div>; }',
        'const MyComponent = () => { return <div>Hello</div>; }',
        'class MyComponent extends React.Component { render() { return <div>Hello</div>; } }',
        'Both A and B are correct'
      ]
    },
    {
      id: '2',
      type: 'coding',
      question: 'Write a function that takes an array of numbers and returns the sum of all even numbers.',
      options: undefined
    },
    {
      id: '3',
      type: 'short-answer',
      question: 'Explain the difference between controlled and uncontrolled components in React.',
      options: undefined
    }
  ];

  // Timer effect
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeRemaining((prev) => {
        if (prev <= 0) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  // Tab visibility detection
  useEffect(() => {
    const handleVisibilityChange = () => {
      if (document.hidden) {
        setTabSwitchWarning(true);
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    return () => document.removeEventListener('visibilitychange', handleVisibilityChange);
  }, []);

  const formatTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAnswerChange = (questionId: string, answer: string) => {
    setAnswers(prev => ({ ...prev, [questionId]: answer }));
  };

  const progress = ((currentQuestion + 1) / questions.length) * 100;
  const currentQ = questions[currentQuestion];

  return (
    <div className="min-h-screen bg-background">
      {/* SEO Meta Tags */}
      <title>Technical Assessment - Frontend Developer | TechCorp</title>
      <meta 
        name="description" 
        content="Complete your technical assessment for the Frontend Developer position at TechCorp Solutions." 
      />
      
      {/* Header */}
      <header className="bg-gradient-hero border-b border-border/50 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-10 h-10 rounded-xl bg-primary-foreground/20 flex items-center justify-center">
                <Eye className="w-5 h-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-primary-foreground">Frontend Developer Assessment</h1>
                <p className="text-primary-foreground/80">TechCorp Solutions • Technical Round</p>
              </div>
            </div>
            
            {/* Timer */}
            <div className="flex items-center gap-6">
              <div className="flex items-center gap-2 bg-primary-foreground/10 px-4 py-2 rounded-lg">
                <Clock className="w-5 h-5 text-primary-foreground" />
                <div className="text-primary-foreground">
                  <div className="text-sm opacity-80">Time Remaining</div>
                  <div className="text-lg font-mono font-bold">{formatTime(timeRemaining)}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Security & Monitoring Panel */}
      <section className="max-w-7xl mx-auto px-6 py-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Card className={`border-l-4 ${isMonitoring ? 'border-l-success' : 'border-l-destructive'}`}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Camera className={`w-5 h-5 ${isMonitoring ? 'text-success' : 'text-destructive'}`} />
                <div>
                  <p className="font-semibold text-sm">Camera Monitoring</p>
                  <p className="text-xs text-muted-foreground">
                    {isMonitoring ? 'Active - Recording for security' : 'Monitoring disabled'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <Card className={`border-l-4 ${tabSwitchWarning ? 'border-l-destructive' : 'border-l-success'}`}>
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <Monitor className={`w-5 h-5 ${tabSwitchWarning ? 'text-destructive' : 'text-success'}`} />
                <div>
                  <p className="font-semibold text-sm">Tab Detection</p>
                  <p className="text-xs text-muted-foreground">
                    {tabSwitchWarning ? 'Tab switch detected' : 'Staying focused'}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {tabSwitchWarning && (
          <Alert className="mt-4 border-destructive/50 bg-destructive/10">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription className="text-destructive">
              Warning: Tab switching detected. Multiple violations may result in assessment termination.
            </AlertDescription>
          </Alert>
        )}
      </section>

      {/* Assessment Progress */}
      <section className="max-w-7xl mx-auto px-6 py-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-muted-foreground">
              Question {currentQuestion + 1} of {questions.length}
            </span>
            <Badge variant="outline">{currentQ.type.replace('-', ' ')}</Badge>
          </div>
          <div className="text-sm text-muted-foreground">
            {Math.round(progress)}% Complete
          </div>
        </div>
        <Progress value={progress} className="h-2" />
      </section>

      {/* Question Area */}
      <section className="max-w-7xl mx-auto px-6 py-8">
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="text-xl">
              {currentQ.question}
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {currentQ.type === 'multiple-choice' && currentQ.options && (
              <RadioGroup 
                value={answers[currentQ.id] || ''} 
                onValueChange={(value) => handleAnswerChange(currentQ.id, value)}
              >
                {currentQ.options.map((option, index) => (
                  <div key={index} className="flex items-start space-x-3 p-4 rounded-lg border hover:bg-muted/50 transition-colors">
                    <RadioGroupItem value={option} id={`option-${index}`} className="mt-1" />
                    <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer text-sm leading-relaxed">
                      {option}
                    </Label>
                  </div>
                ))}
              </RadioGroup>
            )}

            {currentQ.type === 'coding' && (
              <div className="space-y-4">
                <div className="bg-muted/30 p-4 rounded-lg border">
                  <p className="text-sm text-muted-foreground mb-2">Write your code below:</p>
                  <Textarea
                    placeholder="// Write your solution here
function sumEvenNumbers(numbers) {
  // Your code here
}"
                    className="min-h-[200px] font-mono text-sm"
                    value={answers[currentQ.id] || ''}
                    onChange={(e) => handleAnswerChange(currentQ.id, e.target.value)}
                  />
                </div>
                <div className="text-xs text-muted-foreground">
                  Tip: Make sure your function handles edge cases and returns the correct data type.
                </div>
              </div>
            )}

            {currentQ.type === 'short-answer' && (
              <Textarea
                placeholder="Type your answer here..."
                className="min-h-[150px]"
                value={answers[currentQ.id] || ''}
                onChange={(e) => handleAnswerChange(currentQ.id, e.target.value)}
              />
            )}
          </CardContent>
        </Card>

        {/* Navigation */}
        <div className="flex justify-between items-center">
          <Button 
            variant="outline" 
            onClick={() => setCurrentQuestion(prev => Math.max(0, prev - 1))}
            disabled={currentQuestion === 0}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Previous
          </Button>
          
          <div className="flex gap-2">
            {questions.map((_, index) => (
              <Button
                key={index}
                variant={index === currentQuestion ? "default" : answers[questions[index].id] ? "secondary" : "outline"}
                size="sm"
                className="w-10 h-10"
                onClick={() => setCurrentQuestion(index)}
              >
                {index + 1}
              </Button>
            ))}
          </div>
          
          {currentQuestion < questions.length - 1 ? (
            <Button 
              onClick={() => setCurrentQuestion(prev => Math.min(questions.length - 1, prev + 1))}
            >
              Next
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button className="bg-success text-success-foreground hover:bg-success/90">
              <CheckCircle className="w-4 h-4 mr-2" />
              Submit Assessment
            </Button>
          )}
        </div>
      </section>

      {/* Assessment Rules */}
      <section className="max-w-7xl mx-auto px-6 py-8 border-t border-border/50 mt-8">
        <Card className="bg-muted/30">
          <CardHeader>
            <CardTitle className="text-lg">Assessment Guidelines</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-sm text-muted-foreground">
              <div>
                <h4 className="font-semibold text-foreground mb-2">Security Measures</h4>
                <ul className="space-y-1">
                  <li>• Camera monitoring is active during assessment</li>
                  <li>• Tab switching is monitored and may cause disqualification</li>
                  <li>• Screenshots are taken at random intervals</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-foreground mb-2">Assessment Rules</h4>
                <ul className="space-y-1">
                  <li>• Answer all questions to the best of your ability</li>
                  <li>• You can navigate between questions freely</li>
                  <li>• Submit before time expires to save your answers</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>
      </section>
    </div>
  );
};

export default Assessment;