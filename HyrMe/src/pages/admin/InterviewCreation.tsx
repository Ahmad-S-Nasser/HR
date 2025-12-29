import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import {
  Calendar,
  Clock,
  Users,
  Sparkles,
  Camera,
  Shield,
  Send,
  Save,
  Plus,
  Trash2,
  Eye,
  Loader2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { jobsApi } from '@/services/api/jobsApi';
import { candidatesApi } from '@/services/api/candidatesApi';
import { interviewsApi } from '@/services/api/interviewsApi';
import {
  InterviewType,
  InterviewRound,
  InterviewQuestionType,
  QuestionDifficulty,
  CreateInterviewRequest,
  InterviewQuestionDto,
  InterviewerDto
} from '@/services/api/types';
import { useToast } from '@/hooks/use-toast';

const InterviewCreation: React.FC = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [isGeneratingQuestions, setIsGeneratingQuestions] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [vacancies, setVacancies] = useState<any[]>([]);
  const [candidates, setCandidates] = useState<any[]>([]);
  const [loadingVacancies, setLoadingVacancies] = useState(true);
  const [loadingCandidates, setLoadingCandidates] = useState(false);

  const [formData, setFormData] = useState({
    vacancy: '',
    selectedApplicant: '',
    interviewType: '' as InterviewType,
    interviewRound: '' as InterviewRound,
    date: '',
    time: '',
    duration: '60',
    interviewers: [] as InterviewerDto[],
    aiQuestions: false,
    difficultyLevel: '' as QuestionDifficulty,
    questionType: '' as InterviewQuestionType,
    webcamMonitoring: false,
    idVerification: false,
    instructions: '',
    attachments: [] as string[]
  });

  const [generatedQuestions, setGeneratedQuestions] = useState<InterviewQuestionDto[]>([]);

  useEffect(() => {
    fetchVacancies();
  }, []);

  useEffect(() => {
    if (formData.vacancy) {
      fetchCandidates(formData.vacancy);
    } else {
      setCandidates([]);
    }
  }, [formData.vacancy]);

  const fetchVacancies = async () => {
    try {
      setLoadingVacancies(true);
      const result = await jobsApi.getJobs({ pageNumber: 1, pageSize: 100 });
      if (result.isSuccess && result.data?.items) {
        setVacancies(result.data.items);
      }
    } catch (error) {
      console.error("Error fetching vacancies:", error);
      toast({ title: "Error", description: "Failed to fetch vacancies", variant: "destructive" });
    } finally {
      setLoadingVacancies(false);
    }
  };

  const fetchCandidates = async (jobId: string) => {
    try {
      setLoadingCandidates(true);
      const result = await candidatesApi.getCandidates({ jobId, pageNumber: 1, pageSize: 100 });
      if (result.isSuccess && result.data?.items) {
        setCandidates(result.data.items);
      }
    } catch (error) {
      console.error("Error fetching candidates:", error);
      toast({ title: "Error", description: "Failed to fetch candidates", variant: "destructive" });
    } finally {
      setLoadingCandidates(false);
    }
  };

  const handleInputChange = (field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const addInterviewer = () => {
    const newInterviewer: InterviewerDto = {
      name: '',
      role: '',
      email: ''
    };
    handleInputChange('interviewers', [...formData.interviewers, newInterviewer]);
  };

  const updateInterviewer = (index: number, field: keyof InterviewerDto, value: string) => {
    const updated = formData.interviewers.map((interviewer, i) =>
      i === index ? { ...interviewer, [field]: value } : interviewer
    );
    handleInputChange('interviewers', updated);
  };

  const removeInterviewer = (index: number) => {
    const filtered = formData.interviewers.filter((_, i) => i !== index);
    handleInputChange('interviewers', filtered);
  };

  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      const file = e.target.files[0];
      setSelectedFile(file);
      toast({ title: "File Added", description: `${file.name} ready for upload.` });
    }
  };

  const removeAttachment = () => {
    setSelectedFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const generateQuestions = async () => {
    if (!formData.vacancy || !formData.interviewRound || !formData.difficultyLevel) {
      toast({ title: "Missing Information", description: "Please select vacancy, round, and difficulty level.", variant: "destructive" });
      return;
    }

    setIsGeneratingQuestions(true);
    try {
      const result = await interviewsApi.generateQuestions({
        jobId: formData.vacancy,
        round: formData.interviewRound,
        difficultyLevel: formData.difficultyLevel,
        numberOfQuestions: 5
      });

      if (result.isSuccess && result.questions) {
        setGeneratedQuestions(result.questions);
        toast({ title: "Success", description: "Questions generated successfully!" });
      } else {
        toast({ title: "Error", description: "Failed to generate questions", variant: "destructive" });
      }
    } catch (error) {
      console.error("Error generating questions:", error);
      toast({ title: "Error", description: "An error occurred while generating questions", variant: "destructive" });
    } finally {
      setIsGeneratingQuestions(false);
    }
  };

  const handleSubmit = async (status: string) => {
    if (!formData.vacancy || !formData.selectedApplicant || !formData.date || !formData.time) {
      toast({ title: "Validation Error", description: "Please fill in all required fields.", variant: "destructive" });
      return;
    }

    setIsSubmitting(true);
    try {
      const scheduledDate = new Date(`${formData.date}T${formData.time}`);

      const submitData = new FormData();
      submitData.append('title', `${formData.interviewRound} Interview`);
      submitData.append('jobId', formData.vacancy);
      submitData.append('candidateId', formData.selectedApplicant);
      submitData.append('type', formData.interviewType);
      submitData.append('round', formData.interviewRound);
      submitData.append('scheduledDate', scheduledDate.toISOString());
      submitData.append('duration', formData.duration);
      submitData.append('preparationNotes', formData.instructions);
      submitData.append('enableWebcamMonitoring', String(formData.webcamMonitoring));
      submitData.append('requireIdVerification', String(formData.idVerification));

      if (selectedFile) {
        submitData.append('file', selectedFile);
      }

      formData.interviewers.forEach((interviewer, index) => {
        submitData.append(`interviewers[${index}].name`, interviewer.name);
        submitData.append(`interviewers[${index}].role`, interviewer.role);
        submitData.append(`interviewers[${index}].email`, interviewer.email);
      });

      const result = await interviewsApi.createInterview(submitData);

      if (result.isSuccess) {
        toast({ title: "Success", description: `Interview ${status === 'draft' ? 'saved as draft' : 'scheduled'} successfully!` });
        navigate('/admin/interviews');
      } else {
        toast({ title: "Error", description: result.errors?.join(', ') || "Failed to create interview", variant: "destructive" });
      }
    } catch (error) {
      console.error("Error creating interview:", error);
      toast({ title: "Error", description: "An unexpected error occurred", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <title>Create Interview | Hyrme Admin</title>

      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Header */}
        <header className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Create Interview</h1>
          <p className="text-muted-foreground">Schedule interviews and generate tailored questions</p>
        </header>

        <div className="space-y-6">

          {/* Vacancy Selection */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5" />
                Vacancy & Applicant Selection
              </CardTitle>
              <CardDescription>Choose the vacancy and select candidate to interview</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="vacancy">Select Vacancy *</Label>
                <Select value={formData.vacancy} onValueChange={(value) => handleInputChange('vacancy', value)}>
                  <SelectTrigger>
                    <SelectValue placeholder={loadingVacancies ? "Loading vacancies..." : "Choose a vacancy"} />
                  </SelectTrigger>
                  <SelectContent>
                    {vacancies.map((vacancy) => (
                      <SelectItem key={vacancy.id} value={vacancy.id}>
                        {vacancy.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {formData.vacancy && (
                <div>
                  <Label>Select Applicant *</Label>
                  <Select value={formData.selectedApplicant} onValueChange={(value) => handleInputChange('selectedApplicant', value)}>
                    <SelectTrigger>
                      <SelectValue placeholder={loadingCandidates ? "Loading candidates..." : "Choose a candidate"} />
                    </SelectTrigger>
                    <SelectContent>
                      {candidates.map((candidate) => (
                        <SelectItem key={candidate.id} value={candidate.id}>
                          {candidate.name} (Match: {candidate.match})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Interview Configuration */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5" />
                Interview Configuration
              </CardTitle>
              <CardDescription>Set up the interview details and schedule</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="interviewType">Interview Type *</Label>
                    <Select value={formData.interviewType} onValueChange={(value) => handleInputChange('interviewType', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select type" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.values(InterviewType).map((type) => (
                          <SelectItem key={type} value={type}>{type}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="interviewRound">Interview Round *</Label>
                    <Select value={formData.interviewRound} onValueChange={(value) => handleInputChange('interviewRound', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select round" />
                      </SelectTrigger>
                      <SelectContent>
                        {Object.values(InterviewRound).map((round) => (
                          <SelectItem key={round} value={round}>{round}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="date">Date *</Label>
                    <Input
                      id="date"
                      type="date"
                      value={formData.date}
                      onChange={(e) => handleInputChange('date', e.target.value)}
                    />
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <Label htmlFor="time">Time *</Label>
                    <Input
                      id="time"
                      type="time"
                      value={formData.time}
                      onChange={(e) => handleInputChange('time', e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="duration">Duration (minutes)</Label>
                    <Select value={formData.duration} onValueChange={(value) => handleInputChange('duration', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select duration" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="30">30 minutes</SelectItem>
                        <SelectItem value="45">45 minutes</SelectItem>
                        <SelectItem value="60">1 hour</SelectItem>
                        <SelectItem value="90">1.5 hours</SelectItem>
                        <SelectItem value="120">2 hours</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {formData.interviewType === InterviewType.Online && (
                    <div className="space-y-3 pt-2">
                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-2">
                          <Camera className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">Webcam Monitoring</span>
                        </div>
                        <Switch
                          checked={formData.webcamMonitoring}
                          onCheckedChange={(checked) => handleInputChange('webcamMonitoring', checked)}
                        />
                      </div>

                      <div className="flex items-center justify-between p-3 border rounded-lg">
                        <div className="flex items-center gap-2">
                          <Shield className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">ID Verification</span>
                        </div>
                        <Switch
                          checked={formData.idVerification}
                          onCheckedChange={(checked) => handleInputChange('idVerification', checked)}
                        />
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Interviewers */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>Interviewers</CardTitle>
                  <CardDescription>Add the people who will conduct this interview</CardDescription>
                </div>
                <Button onClick={addInterviewer} variant="outline" size="sm">
                  <Plus className="h-4 w-4 mr-2" />
                  Add Interviewer
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              {formData.interviewers.length === 0 ? (
                <div className="text-center py-6">
                  <p className="text-muted-foreground mb-4">No interviewers added yet</p>
                  <Button onClick={addInterviewer} variant="outline">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Your First Interviewer
                  </Button>
                </div>
              ) : (
                <div className="space-y-4">
                  {formData.interviewers.map((interviewer, index) => (
                    <div key={index} className="flex gap-4 items-end">
                      <div className="flex-1">
                        <Label>Name</Label>
                        <Input
                          placeholder="Interviewer name"
                          value={interviewer.name}
                          onChange={(e) => updateInterviewer(index, 'name', e.target.value)}
                        />
                      </div>
                      <div className="flex-1">
                        <Label>Role</Label>
                        <Input
                          placeholder="e.g., Senior Engineer"
                          value={interviewer.role}
                          onChange={(e) => updateInterviewer(index, 'role', e.target.value)}
                        />
                      </div>
                      <div className="flex-1">
                        <Label>Email</Label>
                        <Input
                          placeholder="email@company.com"
                          value={interviewer.email}
                          onChange={(e) => updateInterviewer(index, 'email', e.target.value)}
                        />
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => removeInterviewer(index)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* AI Interview Setup */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-primary" />
                AI Question Generation
              </CardTitle>
              <CardDescription>Generate tailored interview questions using AI</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between p-4 border rounded-lg">
                <div>
                  <p className="font-medium">Generate Questions with AI</p>
                  <p className="text-sm text-muted-foreground">Create custom questions based on the role</p>
                </div>
                <Switch
                  checked={formData.aiQuestions}
                  onCheckedChange={(checked) => handleInputChange('aiQuestions', checked)}
                />
              </div>

              {formData.aiQuestions && (
                <div className="space-y-4 pt-4 border-t">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Difficulty Level</Label>
                      <Select value={formData.difficultyLevel} onValueChange={(value) => handleInputChange('difficultyLevel', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select difficulty" />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.values(QuestionDifficulty).map((diff) => (
                            <SelectItem key={diff} value={diff}>{diff}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <div>
                      <Label>Question Type</Label>
                      <Select value={formData.questionType} onValueChange={(value) => handleInputChange('questionType', value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.values(InterviewQuestionType).map((type) => (
                            <SelectItem key={type} value={type}>{type}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <Button
                    onClick={generateQuestions}
                    disabled={!formData.difficultyLevel || isGeneratingQuestions}
                    className="w-full bg-gradient-primary"
                  >
                    {isGeneratingQuestions ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Generating Questions...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 mr-2" />
                        Generate Interview Questions
                      </>
                    )}
                  </Button>

                  {generatedQuestions.length > 0 && (
                    <div className="mt-4">
                      <h4 className="font-medium mb-2">Generated Questions:</h4>
                      <div className="space-y-2">
                        {generatedQuestions.map((question, index) => (
                          <div key={index} className="p-3 bg-muted rounded-lg text-sm">
                            <strong>Q{index + 1}:</strong> {question.questionText}
                            <div className="mt-1 flex gap-2">
                              <Badge variant="outline" className="text-xs">{question.questionType}</Badge>
                              <Badge variant="outline" className="text-xs">{question.difficultyLevel}</Badge>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Instructions & Attachments */}
          <Card>
            <CardHeader>
              <CardTitle>Instructions & Attachments</CardTitle>
              <CardDescription>Provide additional information for candidates</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="instructions">Preparation Instructions</Label>
                <Textarea
                  id="instructions"
                  placeholder="Enter preparation notes, dress code, required documents, etc."
                  value={formData.instructions}
                  onChange={(e) => handleInputChange('instructions', e.target.value)}
                  rows={4}
                />
              </div>

              <div>
                <Label>Attachments</Label>
                <div className="mt-2 border-2 border-dashed border-muted-foreground/25 rounded-lg p-6 text-center">
                  <input
                    type="file"
                    ref={fileInputRef}
                    className="hidden"
                    onChange={handleFileSelect}
                    accept=".pdf,.doc,.docx"
                  />
                  <p className="text-sm text-muted-foreground mb-2">
                    Upload interview guides, company profiles, or other documents
                  </p>
                  <Button variant="outline" size="sm" onClick={() => fileInputRef.current?.click()}>
                    Choose Files
                  </Button>
                </div>
                {selectedFile && (
                  <div className="mt-4 space-y-2">
                    <div className="flex items-center justify-between p-2 border rounded bg-muted/50">
                      <span className="text-sm truncate max-w-[200px]">{selectedFile.name}</span>
                      <Button variant="ghost" size="sm" onClick={removeAttachment}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

        </div>

        {/* Actions */}
        <div className="flex justify-end gap-4 pt-6 border-t mt-8">
          <Button variant="outline" onClick={() => navigate('/admin/interviews')}>
            Cancel
          </Button>
          <Button variant="outline" onClick={() => handleSubmit('draft')} disabled={isSubmitting}>
            <Save className="h-4 w-4 mr-2" />
            Save as Draft
          </Button>
          <Button variant="outline" disabled={isSubmitting}>
            <Eye className="h-4 w-4 mr-2" />
            Preview Invitation
          </Button>
          <Button className="bg-gradient-primary" onClick={() => handleSubmit('scheduled')} disabled={isSubmitting}>
            {isSubmitting ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Send className="h-4 w-4 mr-2" />
            )}
            Send Interview Invitation
          </Button>
        </div>
      </main>
    </div>
  );
};

export default InterviewCreation;