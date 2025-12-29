import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Sparkles,
  RefreshCw,
  Save,
  Eye,
  Send,
  Plus,
  Trash2,
  Clock,
  Camera,
  Code,
  MessageSquare,
  CheckCircle,
  Edit
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { assessmentsApi, jobsApi, AssessmentType, QuestionType } from '@/services/api';
import { toast } from 'sonner';

// Type mapping between UI and backend
const mapUITypeToBackend = (uiType: string): QuestionType => {
  switch (uiType) {
    case 'text': return QuestionType.Text;
    case 'coding': return QuestionType.Coding;
    case 'multiple_choice': return QuestionType.MultiChoice;
    case 'scenario': return QuestionType.ScenarioBased;
    default: return QuestionType.Text;
  }
};

const mapBackendTypeToUI = (backendType: string): 'text' | 'coding' | 'multiple_choice' | 'scenario' => {
  switch (backendType) {
    case 'Text': return 'text';
    case 'Coding': return 'coding';
    case 'MultiChoice': return 'multiple_choice';
    case 'ScenarioBased': return 'scenario';
    default: return 'text';
  }
};

interface Question {
  id: string;
  question: string;
  type: 'multiple_choice' | 'coding' | 'text' | 'scenario';
  difficulty?: 'easy' | 'medium' | 'hard';
  points: number;
  options?: string[];
  correctAnswer?: string;
  tags: string[];
  isAIGenerated?: boolean;
  section?: string; // Added section property
  // Additional fields for different types
  language?: string;
  timeLimit?: string;
  starterCode?: string;
  testCases?: string;
  maxLength?: string;
  minWords?: string;
  placeholder?: string;
  scenarioText?: string;
  followUpQuestions?: string;
  responseLength?: string;
}

const AssessmentGenerator: React.FC = () => {
  const navigate = useNavigate();
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [isCreating, setIsCreating] = useState(false);
  const [selectedTab, setSelectedTab] = useState('basic');
  const [assessmentId, setAssessmentId] = useState<string | null>(null);
  const [jobs, setJobs] = useState<any[]>([]);

  const [formData, setFormData] = useState({
    title: '',
    vacancy: '',
    type: '',
    duration: '',
    webcamEnabled: false,
    notes: ''
  });

  const [aiInputs, setAiInputs] = useState({
    roleTitle: '',
    skills: '',
    experienceLevel: '',
    numberOfQuestions: '10'
  });

  const [generatedQuestions, setGeneratedQuestions] = useState<Question[]>([]);
  const [manualQuestions, setManualQuestions] = useState<Question[]>([]);
  const [editingQuestionId, setEditingQuestionId] = useState<string | null>(null);

  // Fetch jobs on mount
  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const result = await jobsApi.getJobs({ pageNumber: 1, pageSize: 100 });
        if (result.isSuccess && result.data?.items) {
          setJobs(result.data.items);
        }
      } catch (error) {
        console.error('Error fetching jobs:', error);
        toast.error('Failed to load vacancies');
      }
    };
    fetchJobs();
  }, []);

  const handleInputChange = (field: string, value: string | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAiInputChange = (field: string, value: string) => {
    setAiInputs(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const createAssessmentDraft = async () => {
    try {
      if (!formData.title || !formData.vacancy || !formData.type || !formData.duration) {
        toast.error('Please fill in all required fields');
        return null;
      }

      const typeMapping: Record<string, AssessmentType> = {
        'technical': AssessmentType.Technical,
        'behavioral': AssessmentType.Behavioral,
        'creative': AssessmentType.Creative
      };

      const result = await assessmentsApi.createAssessment({
        title: formData.title,
        jobId: formData.vacancy,
        type: typeMapping[formData.type] || AssessmentType.Technical,
        duration: parseInt(formData.duration)
      });

      if (result.isSuccess && result.id) {
        setAssessmentId(result.id);
        toast.success('Assessment draft created');
        return result.id;
      } else {
        toast.error(result.errors?.[0] || 'Failed to create assessment');
        return null;
      }
    } catch (error) {
      console.error('Error creating assessment:', error);
      toast.error('Failed to create assessment');
      return null;
    }
  };

  const generateAssessment = async () => {
    setIsGenerating(true);

    try {
      // Validate that vacancy and type are selected
      if (!formData.vacancy || !formData.type) {
        toast.error('Please select a vacancy and assessment type in the Basic Info tab first');
        setIsGenerating(false);
        return;
      }

      // Call AI generation API directly without creating assessment first
      const result = await assessmentsApi.generateAIQuestions({
        jobId: formData.vacancy,
        assessmentType: formData.type,
        numberOfQuestions: parseInt(aiInputs.numberOfQuestions) || 10,
        additionalContext: `Role: ${aiInputs.roleTitle}, Skills: ${aiInputs.skills}, Experience: ${aiInputs.experienceLevel}`
      });

      if (result.isSuccess && result.generatedQuestions) {
        // Map backend questions to UI format
        const mappedQuestions: Question[] = result.generatedQuestions.map(q => {
          const config = JSON.parse(q.configurationJson || '{}');
          return {
            id: q.id,
            question: q.questionText,
            type: mapBackendTypeToUI(q.type),
            points: q.points,
            tags: config.tags || [],
            isAIGenerated: true,
            options: config.options,
            correctAnswer: config.correctAnswer,
            difficulty: config.difficulty || 'medium',
            section: q.section, // Map section
            ...config
          };
        });

        setGeneratedQuestions(mappedQuestions);
        toast.success(`Generated ${result.generatedQuestions.length} questions`);
        setSelectedTab('questions');
      } else {
        toast.error(result.errors?.[0] || 'Failed to generate questions');
      }
    } catch (error) {
      console.error('Error generating questions:', error);
      toast.error('Failed to generate questions');
    } finally {
      setIsGenerating(false);
    }
  };

  const updateGeneratedQuestion = (id: string, updates: any) => {
    setGeneratedQuestions(prev =>
      prev.map(q => q.id === id ? { ...q, ...updates } : q)
    );
  };

  const deleteGeneratedQuestion = (id: string) => {
    setGeneratedQuestions(prev => prev.filter(q => q.id !== id));
  };

  const addManualQuestion = () => {
    const newQuestion: Question = {
      id: Date.now().toString(),
      question: '',
      type: 'text',
      points: 10,
      tags: [],
      options: [],
      isAIGenerated: false
    };
    setManualQuestions(prev => [...prev, newQuestion]);
  };

  const updateManualQuestion = (id: string, updates: any) => {
    setManualQuestions(prev =>
      prev.map(q => q.id === id ? { ...q, ...updates } : q)
    );
  };

  const deleteManualQuestion = (id: string) => {
    setManualQuestions(prev => prev.filter(q => q.id !== id));
  };

  const saveManualQuestions = async () => {
    try {
      if (!assessmentId) {
        const id = await createAssessmentDraft();
        if (!id) return;
      }

      setIsSaving(true);

      for (const question of manualQuestions) {
        if (question.isAIGenerated) continue; // Skip AI-generated questions

        const config: any = {
          tags: question.tags,
          difficulty: question.difficulty
        };

        // Add type-specific config
        if (question.type === 'multiple_choice') {
          config.options = question.options;
          config.correctAnswer = question.correctAnswer;
          config.multiSelect = false;
        } else if (question.type === 'coding') {
          config.language = question.language || 'javascript';
          config.timeLimit = question.timeLimit;
          config.starterCode = question.starterCode;
          config.testCases = question.testCases;
        } else if (question.type === 'text') {
          config.maxLength = question.maxLength;
          config.minWords = question.minWords;
          config.placeholder = question.placeholder;
        } else if (question.type === 'scenario') {
          config.scenarioText = question.scenarioText;
          config.followUpQuestions = question.followUpQuestions;
          config.responseLength = question.responseLength;
        }

        await assessmentsApi.addQuestion({
          assessmentId: assessmentId!,
          type: mapUITypeToBackend(question.type),
          questionText: question.question,
          points: question.points,
          configurationJson: JSON.stringify(config)
        });
      }

      toast.success('Questions saved successfully');
    } catch (error) {
      console.error('Error saving questions:', error);
      toast.error('Failed to save questions');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCreateAssessment = async () => {
    try {
      setIsCreating(true);

      // Create assessment first
      const currentAssessmentId = await createAssessmentDraft();
      if (!currentAssessmentId) {
        setIsCreating(false);
        return;
      }

      // Save all questions (both AI-generated and manual)
      const allQuestions = [...generatedQuestions, ...manualQuestions];

      if (allQuestions.length > 0) {
        for (const question of allQuestions) {
          const config: any = {
            tags: question.tags,
            difficulty: question.difficulty
          };

          // Add type-specific config
          if (question.type === 'multiple_choice') {
            config.options = question.options;
            config.correctAnswer = question.correctAnswer;
            config.multiSelect = false;
          } else if (question.type === 'coding') {
            config.language = question.language || 'javascript';
            config.timeLimit = question.timeLimit;
            config.starterCode = question.starterCode;
            config.testCases = question.testCases;
          } else if (question.type === 'text') {
            config.maxLength = question.maxLength;
            config.minWords = question.minWords;
            config.placeholder = question.placeholder;
          } else if (question.type === 'scenario') {
            config.scenarioText = question.scenarioText;
            config.followUpQuestions = question.followUpQuestions;
            config.responseLength = question.responseLength;
          }

          await assessmentsApi.addQuestion({
            assessmentId: currentAssessmentId,
            type: mapUITypeToBackend(question.type),
            questionText: question.question,
            points: question.points,
            configurationJson: JSON.stringify(config)
          });
        }
      }

      // Change status to Active
      await assessmentsApi.changeAssessmentStatus({
        id: currentAssessmentId,
        status: 'Active' as any
      });

      toast.success('Assessment created and activated!');
      navigate('/admin/assessments');
    } catch (error) {
      console.error('Error creating assessment:', error);
      toast.error('Failed to create assessment');
    } finally {
      setIsCreating(false);
    }
  };

  const getDifficultyColor = (difficulty?: string) => {
    switch (difficulty) {
      case 'easy': return 'text-success';
      case 'medium': return 'text-warning';
      case 'hard': return 'text-destructive';
      default: return 'text-muted-foreground';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'multiple_choice': return <CheckCircle className="h-4 w-4" />;
      case 'coding': return <Code className="h-4 w-4" />;
      case 'text': return <MessageSquare className="h-4 w-4" />;
      case 'scenario': return <MessageSquare className="h-4 w-4" />;
      default: return <MessageSquare className="h-4 w-4" />;
    }
  };

  const renderQuestionForm = (question: Question, isEditable: boolean, updateFn: (id: string, updates: any) => void) => {
    const isEditing = editingQuestionId === question.id;

    return (
      <div key={question.id} className="p-4 border rounded-lg space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            {getTypeIcon(question.type)}
            {question.difficulty && (
              <Badge variant="outline" className={getDifficultyColor(question.difficulty)}>
                {question.difficulty}
              </Badge>
            )}
            {question.isAIGenerated && (
              <Badge variant="secondary" className="text-xs">
                <Sparkles className="h-3 w-3 mr-1" />
                AI Generated
              </Badge>
            )}
          </div>
          <div className="flex gap-2">
            {question.isAIGenerated && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setEditingQuestionId(isEditing ? null : question.id)}
              >
                <Edit className="h-4 w-4 mr-1" />
                {isEditing ? 'Done' : 'Edit'}
              </Button>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={() => question.isAIGenerated ? deleteGeneratedQuestion(question.id) : deleteManualQuestion(question.id)}
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          </div>
        </div>

        {/* Question Text */}
        <div>
          <Label>Question</Label>
          {isEditing || !question.isAIGenerated ? (
            <Textarea
              placeholder="Enter your question..."
              value={question.question}
              onChange={(e) => updateFn(question.id, { question: e.target.value })}
              rows={2}
            />
          ) : (
            <p className="text-sm mt-1">{question.question}</p>
          )}
        </div>

        {(isEditing || !question.isAIGenerated) && (
          <>
            {/* Type and Difficulty */}
            <div className="grid grid-cols-3 gap-4">
              <div>
                <Label>Type</Label>
                <Select
                  value={question.type}
                  onValueChange={(value) => updateFn(question.id, { type: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="text">Text Answer</SelectItem>
                    <SelectItem value="multiple_choice">Multiple Choice</SelectItem>
                    <SelectItem value="coding">Coding Challenge</SelectItem>
                    <SelectItem value="scenario">Scenario Based</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Difficulty</Label>
                <Select
                  value={question.difficulty || 'medium'}
                  onValueChange={(value) => updateFn(question.id, { difficulty: value })}
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="easy">Easy</SelectItem>
                    <SelectItem value="medium">Medium</SelectItem>
                    <SelectItem value="hard">Hard</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Points</Label>
                <Input
                  type="number"
                  placeholder="10"
                  value={question.points}
                  onChange={(e) => updateFn(question.id, { points: parseInt(e.target.value) || 10 })}
                />
              </div>
            </div>

            {/* Type-specific fields */}
            {question.type === 'multiple_choice' && (
              <div className="space-y-3 p-4 bg-muted/30 rounded-lg">
                <Label className="text-sm font-medium">Multiple Choice Options</Label>
                <div className="space-y-2">
                  {[0, 1, 2, 3].map((optIndex) => (
                    <div key={optIndex} className="flex gap-2">
                      <span className="text-sm font-medium w-6 flex items-center">
                        {String.fromCharCode(65 + optIndex)}.
                      </span>
                      <Input
                        placeholder={`Option ${String.fromCharCode(65 + optIndex)}`}
                        value={question.options?.[optIndex] || ''}
                        onChange={(e) => {
                          const newOptions = [...(question.options || ['', '', '', ''])];
                          newOptions[optIndex] = e.target.value;
                          updateFn(question.id, { options: newOptions });
                        }}
                      />
                    </div>
                  ))}
                </div>
                <div>
                  <Label className="text-sm">Correct Answer</Label>
                  <Select
                    value={question.correctAnswer || ''}
                    onValueChange={(value) => updateFn(question.id, { correctAnswer: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select correct answer" />
                    </SelectTrigger>
                    <SelectContent>
                      {question.options?.map((option, idx) => (
                        option && (
                          <SelectItem key={idx} value={option}>
                            {String.fromCharCode(65 + idx)}. {option}
                          </SelectItem>
                        )
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
            )}

            {question.type === 'coding' && (
              <div className="space-y-3 p-4 bg-muted/30 rounded-lg">
                <Label className="text-sm font-medium">Coding Challenge Details</Label>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm">Programming Language</Label>
                    <Select
                      value={question.language || 'javascript'}
                      onValueChange={(value) => updateFn(question.id, { language: value })}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="javascript">JavaScript</SelectItem>
                        <SelectItem value="python">Python</SelectItem>
                        <SelectItem value="java">Java</SelectItem>
                        <SelectItem value="csharp">C#</SelectItem>
                        <SelectItem value="typescript">TypeScript</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-sm">Time Limit (minutes)</Label>
                    <Input
                      type="number"
                      placeholder="30"
                      value={question.timeLimit || ''}
                      onChange={(e) => updateFn(question.id, { timeLimit: e.target.value })}
                    />
                  </div>
                </div>
                <div>
                  <Label className="text-sm">Starter Code (optional)</Label>
                  <Textarea
                    placeholder="function solution() {&#10;  // Your code here&#10;}"
                    value={question.starterCode || ''}
                    onChange={(e) => updateFn(question.id, { starterCode: e.target.value })}
                    rows={4}
                    className="font-mono text-sm"
                  />
                </div>
              </div>
            )}

            {question.type === 'text' && (
              <div className="space-y-3 p-4 bg-muted/30 rounded-lg">
                <Label className="text-sm font-medium">Text Answer Configuration</Label>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm">Max Characters</Label>
                    <Input
                      type="number"
                      placeholder="500"
                      value={question.maxLength || ''}
                      onChange={(e) => updateFn(question.id, { maxLength: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label className="text-sm">Minimum Words (optional)</Label>
                    <Input
                      type="number"
                      placeholder="50"
                      value={question.minWords || ''}
                      onChange={(e) => updateFn(question.id, { minWords: e.target.value })}
                    />
                  </div>
                </div>
              </div>
            )}

            {question.type === 'scenario' && (
              <div className="space-y-3 p-4 bg-muted/30 rounded-lg">
                <Label className="text-sm font-medium">Scenario Details</Label>
                <div>
                  <Label className="text-sm">Scenario Description</Label>
                  <Textarea
                    placeholder="Describe the scenario..."
                    value={question.scenarioText || ''}
                    onChange={(e) => updateFn(question.id, { scenarioText: e.target.value })}
                    rows={4}
                  />
                </div>
              </div>
            )}

            {/* Tags */}
            <div>
              <Label>Tags (comma separated)</Label>
              <Input
                placeholder="e.g., React, TypeScript, JavaScript"
                value={question.tags.join(', ')}
                onChange={(e) => updateFn(question.id, {
                  tags: e.target.value.split(',').map(tag => tag.trim())
                })}
              />
            </div>
          </>
        )}

        {/* Display options for non-editable AI questions */}
        {!isEditing && question.isAIGenerated && question.options && (
          <div className="space-y-1 mb-3">
            {question.options.map((option, optIndex) => (
              <div key={optIndex} className="text-xs text-muted-foreground pl-4">
                {String.fromCharCode(65 + optIndex)}. {option}
              </div>
            ))}
          </div>
        )}

        {!isEditing && question.isAIGenerated && question.tags.length > 0 && (
          <div className="flex gap-1">
            {question.tags.map((tag, tagIndex) => (
              <Badge key={tagIndex} variant="secondary" className="text-xs">
                {tag}
              </Badge>
            ))}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-background">
      <title>Create Assessment | Hyrme Admin</title>
      <meta name="description" content="Create comprehensive candidate assessments with AI assistance." />

      <main className="max-w-7xl mx-auto px-6 py-8">
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Create Assessment</h1>
          <p className="text-muted-foreground">Generate AI-powered assessments or build them manually</p>
        </header>

        <Tabs value={selectedTab} onValueChange={setSelectedTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="basic">Basic Info</TabsTrigger>
            <TabsTrigger value="generator">AI Generator</TabsTrigger>
            <TabsTrigger value="questions">Questions ({generatedQuestions.length + manualQuestions.length})</TabsTrigger>
            <TabsTrigger value="preview">Preview</TabsTrigger>
          </TabsList>

          {/* Basic Info Tab */}
          <TabsContent value="basic" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Assessment Information</CardTitle>
                <CardDescription>Configure the basic settings for your assessment</CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="title">Assessment Title *</Label>
                      <Input
                        id="title"
                        placeholder="e.g., Frontend Developer Technical Test"
                        value={formData.title}
                        onChange={(e) => handleInputChange('title', e.target.value)}
                      />
                    </div>

                    <div>
                      <Label htmlFor="vacancy">Linked Vacancy *</Label>
                      <Select value={formData.vacancy} onValueChange={(value) => handleInputChange('vacancy', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select a vacancy" />
                        </SelectTrigger>
                        <SelectContent>
                          {jobs.map(job => (
                            <SelectItem key={job.id} value={job.id}>
                              {job.title}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label htmlFor="type">Assessment Type *</Label>
                      <Select value={formData.type} onValueChange={(value) => handleInputChange('type', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select assessment type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="technical">Technical</SelectItem>
                          <SelectItem value="behavioral">Behavioral</SelectItem>
                          <SelectItem value="creative">Creative</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <Label htmlFor="duration">Duration (minutes) *</Label>
                      <Input
                        id="duration"
                        type="number"
                        placeholder="90"
                        value={formData.duration}
                        onChange={(e) => handleInputChange('duration', e.target.value)}
                      />
                    </div>

                    <div className="flex items-center justify-between p-4 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <Camera className="h-5 w-5 text-muted-foreground" />
                        <div>
                          <p className="font-medium">Webcam Monitoring</p>
                          <p className="text-sm text-muted-foreground">Monitor candidates during assessment</p>
                        </div>
                      </div>
                      <Switch
                        checked={formData.webcamEnabled}
                        onCheckedChange={(checked) => handleInputChange('webcamEnabled', checked)}
                      />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* AI Generator Tab */}
          <TabsContent value="generator" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-primary" />
                  AI Assessment Generator
                </CardTitle>
                <CardDescription>
                  Generate tailored questions based on role requirements
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <Label htmlFor="roleTitle">Role Title *</Label>
                    <Input
                      id="roleTitle"
                      placeholder="e.g., Senior Frontend Developer"
                      value={aiInputs.roleTitle}
                      onChange={(e) => handleAiInputChange('roleTitle', e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="skills">Skills Required *</Label>
                    <Input
                      id="skills"
                      placeholder="e.g., React, TypeScript, Node.js"
                      value={aiInputs.skills}
                      onChange={(e) => handleAiInputChange('skills', e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="experienceLevel">Experience Level *</Label>
                    <Select value={aiInputs.experienceLevel} onValueChange={(value) => handleAiInputChange('experienceLevel', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select level" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="entry">Entry Level (0-2 years)</SelectItem>
                        <SelectItem value="mid">Mid Level (2-5 years)</SelectItem>
                        <SelectItem value="senior">Senior Level (5-8 years)</SelectItem>
                        <SelectItem value="expert">Expert Level (8+ years)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="numberOfQuestions">Number of Questions</Label>
                    <Input
                      id="numberOfQuestions"
                      type="number"
                      placeholder="10"
                      value={aiInputs.numberOfQuestions}
                      onChange={(e) => handleAiInputChange('numberOfQuestions', e.target.value)}
                    />
                  </div>
                </div>

                <Button
                  onClick={generateAssessment}
                  disabled={!aiInputs.roleTitle || !aiInputs.skills || isGenerating}
                  className="w-full bg-gradient-primary"
                  size="lg"
                >
                  {isGenerating ? (
                    <>
                      <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                      Generating Questions...
                    </>
                  ) : (
                    <>
                      <Sparkles className="h-4 w-4 mr-2" />
                      Generate Assessment Questions
                    </>
                  )}
                </Button>

                {generatedQuestions.length > 0 && (
                  <div className="text-center text-sm text-muted-foreground">
                    ✅ Generated {generatedQuestions.length} questions. Check the Questions tab to review and edit.
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Questions Tab */}
          <TabsContent value="questions" className="space-y-6">
            {/* Generated Questions */}
            {generatedQuestions.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                    AI Generated Questions ({generatedQuestions.length})
                  </CardTitle>
                  <CardDescription>Review and customize the AI-generated questions</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {Object.entries(
                      generatedQuestions.reduce((acc, q) => {
                        const section = q.section || 'General';
                        if (!acc[section]) acc[section] = [];
                        acc[section].push(q);
                        return acc;
                      }, {} as Record<string, Question[]>)
                    ).map(([sectionName, questions]) => (
                      <div key={sectionName} className="space-y-4 mb-6">
                        <h3 className="font-semibold text-lg text-primary border-b pb-2 mb-4">{sectionName}</h3>
                        {questions.map((question) => renderQuestionForm(question, true, updateGeneratedQuestion))}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Manual Questions */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle>Manual Questions ({manualQuestions.length})</CardTitle>
                    <CardDescription>Add custom questions manually</CardDescription>
                  </div>
                  <Button onClick={addManualQuestion} variant="outline">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Question
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {manualQuestions.length === 0 ? (
                  <div className="text-center py-8">
                    <p className="text-muted-foreground mb-4">No manual questions added yet</p>
                    <Button onClick={addManualQuestion} variant="outline">
                      <Plus className="h-4 w-4 mr-2" />
                      Add Your First Question
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {manualQuestions.map((question) => renderQuestionForm(question, false, updateManualQuestion))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Preview Tab */}
          <TabsContent value="preview" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Eye className="h-5 w-5" />
                  Assessment Preview
                </CardTitle>
                <CardDescription>Preview how candidates will see this assessment</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="border rounded-lg p-6 bg-muted/50">
                  <div className="mb-6">
                    <h2 className="text-2xl font-bold mb-2">{formData.title || 'Assessment Title'}</h2>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        Duration: {formData.duration || '0'} minutes
                      </span>
                      {formData.webcamEnabled && (
                        <span className="flex items-center gap-1">
                          <Camera className="h-4 w-4" />
                          Webcam monitoring enabled
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-4">
                    <p className="text-sm text-muted-foreground">
                      This assessment contains {generatedQuestions.length + manualQuestions.length} questions.
                    </p>

                    {(generatedQuestions.length > 0 || manualQuestions.length > 0) && (
                      <div>
                        <h3 className="font-medium mb-2">Question Overview:</h3>
                        <div className="grid grid-cols-4 gap-4 text-center">
                          <div className="p-3 border rounded">
                            <div className="text-lg font-bold">{generatedQuestions.length + manualQuestions.length}</div>
                            <div className="text-xs text-muted-foreground">Total Questions</div>
                          </div>
                          <div className="p-3 border rounded">
                            <div className="text-lg font-bold text-success">
                              {[...generatedQuestions, ...manualQuestions].filter(q => q.difficulty === 'easy').length}
                            </div>
                            <div className="text-xs text-muted-foreground">Easy</div>
                          </div>
                          <div className="p-3 border rounded">
                            <div className="text-lg font-bold text-warning">
                              {[...generatedQuestions, ...manualQuestions].filter(q => q.difficulty === 'medium').length}
                            </div>
                            <div className="text-xs text-muted-foreground">Medium</div>
                          </div>
                          <div className="p-3 border rounded">
                            <div className="text-lg font-bold text-destructive">
                              {[...generatedQuestions, ...manualQuestions].filter(q => q.difficulty === 'hard').length}
                            </div>
                            <div className="text-xs text-muted-foreground">Hard</div>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Actions */}
        <div className="flex justify-end gap-4 pt-6 border-t">
          <Button variant="outline" onClick={() => navigate('/admin/assessments')}>
            Cancel
          </Button>
          <Button
            variant="outline"
            onClick={createAssessmentDraft}
            disabled={isSaving || !formData.title}
          >
            <Save className="h-4 w-4 mr-2" />
            Save as Draft
          </Button>
          <Button
            className="bg-gradient-primary"
            onClick={handleCreateAssessment}
            disabled={isCreating || (generatedQuestions.length === 0 && manualQuestions.length === 0)}
          >
            {isCreating ? (
              <>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Send className="h-4 w-4 mr-2" />
                Create & Activate
              </>
            )}
          </Button>
        </div>
      </main>
    </div>
  );
};

export default AssessmentGenerator;