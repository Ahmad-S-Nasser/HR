import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Sparkles, RefreshCw, Save, Eye, Send, Loader2 } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { jobsApi, CreateJobRequest, UpdateJobRequest, JobStatus } from '@/services/api';
import { toast } from 'sonner';
import LocationPicker from '@/components/LocationPicker';

const VacancyCreation: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams(); // Get ID from URL for edit mode
  const isEditMode = !!id; // Determine if we're editing
  const [isLoading, setIsLoading] = useState(isEditMode); // Load data if editing
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    jobTitle: '',
    yearsOfExperience: '',
    department: '',
    manager: '',
    additionalNotes: '',
    EmailSubject: '',
    location: ''
  });

  const [generatedContent, setGeneratedContent] = useState({
    aboutThisJob: '',
    responsibilities: [] as string[],
    qualifications: [] as string[]
  });

  // Text areas for editing (concatenated from arrays)
  const [editableContent, setEditableContent] = useState({
    aboutThisJob: '',
    responsibilities: '',
    qualifications: '',
    healthWellness: '',
    workLifeBalance: '',
    professionalGrowth: '',
    financial: ''
  });

  // Load existing job data if in edit mode
  useEffect(() => {
    const loadJobData = async () => {
      if (!id) return;

      setIsLoading(true);
      try {
        const result = await jobsApi.getJob(id);
        if (result.isSuccess && result.data) {
          const job = result.data;
          setFormData({
            jobTitle: job.title || '',
            yearsOfExperience: job.experienceRange || '',
            department: job.department || '',
            manager: job.director || '',
            additionalNotes: job.additionalInfo || '',
            EmailSubject: job.emailSubject || '',
            location: job.location || ''
          });

          setEditableContent({
            aboutThisJob: job.aboutThisJob || '',
            responsibilities: job.responsibilities?.length > 0 ? '• ' + job.responsibilities.join('\n• ') : '',
            qualifications: job.qualifications?.length > 0 ? '• ' + job.qualifications.join('\n• ') : '',
            healthWellness: job.benefits?.healthWellness?.length > 0 ? '• ' + job.benefits.healthWellness.join('\n• ') : '',
            workLifeBalance: job.benefits?.workLifeBalance?.length > 0 ? '• ' + job.benefits.workLifeBalance.join('\n• ') : '',
            professionalGrowth: job.benefits?.professionalGrowth?.length > 0 ? '• ' + job.benefits.professionalGrowth.join('\n• ') : '',
            financial: job.benefits?.financial?.length > 0 ? '• ' + job.benefits.financial.join('\n• ') : ''
          });

          setGeneratedContent({
            aboutThisJob: job.aboutThisJob || '',
            responsibilities: job.responsibilities || [],
            qualifications: job.qualifications || []
          });
        } else {
          toast.error('Failed to load job details');
          navigate('/admin/vacancies');
        }
      } catch (error) {
        console.error('Failed to load job:', error);
        toast.error('Failed to load job details');
        navigate('/admin/vacancies');
      } finally {
        setIsLoading(false);
      }
    };

    loadJobData();
  }, [id, navigate]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleContentChange = (field: string, value: string) => {
    setEditableContent(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const generateJobDescription = async () => {
    if (!formData.jobTitle || !formData.department) {
      toast.error('Please fill in Job Title and Department first');
      return;
    }

    setIsGenerating(true);

    try {
      // Call the backend to generate job description
      const result = await jobsApi.generateJobDescription({
        jdInput: {
          job_title: formData.jobTitle,
          department: formData.department,
          years_of_experience_from: formData.yearsOfExperience.split('-')[0] || '0',
          years_of_experience_to: formData.yearsOfExperience.split('-')[1] || '100', // Handle 8+ case
          email: '', // Optional
          extra_information: formData.additionalNotes,
          language: 'English',
          reporting_line: formData.manager,
          email_subject: formData.EmailSubject
          // Dates are optional for generation
        }
      });

      if (result.isSuccess && result.result?.job) {
        const generated = result.result.job;
        setGeneratedContent({
          aboutThisJob: generated["About this Job"] || '',
          responsibilities: generated.Responsibilities || [],
          qualifications: generated.Qualifications || []
        });

        // Convert arrays to editable text
        setEditableContent(prev => ({
          ...prev,
          aboutThisJob: generated["About this Job"] || '',
          responsibilities: generated.Responsibilities?.join('\n• ')
            ? '• ' + generated.Responsibilities.join('\n• ')
            : '',
          qualifications: generated.Qualifications?.join('\n• ')
            ? '• ' + generated.Qualifications.join('\n• ')
            : ''
        }));

        toast.success('Job description generated successfully!');
      } else {
        toast.error(result.errors?.join(', ') || 'Failed to generate content');
        // If generation failed, use mock data for demo
        // generateMockContent(); 
      }
    } catch (error) {
      console.error('Failed to generate job description:', error);
      toast.error('Failed to generate job description');
      // Fallback to mock generation for demo purposes
      // generateMockContent();
    } finally {
      setIsGenerating(false);
    }
  };

  const generateMockContent = () => {
    const mockAbout = `We are seeking a talented ${formData.jobTitle} with ${formData.yearsOfExperience} years of experience to join our ${formData.department} team. In this role, you will be responsible for building scalable solutions and contributing to our innovative projects.`;

    const mockResponsibilities = [
      `Develop and maintain high-quality ${formData.jobTitle.toLowerCase()} solutions`,
      'Collaborate with cross-functional teams to define, design, and ship new features',
      'Work with product managers to understand requirements and translate them into technical specifications',
      'Conduct code reviews and provide constructive feedback to team members',
      'Stay up-to-date with emerging technologies and industry best practices'
    ];

    const mockQualifications = [
      `${formData.yearsOfExperience} years of relevant experience`,
      'Strong problem-solving and analytical skills',
      'Excellent communication and teamwork abilities',
      'Bachelor\'s degree in relevant field or equivalent experience',
      'Passion for delivering high-quality work'
    ];

    setGeneratedContent({
      aboutThisJob: mockAbout,
      responsibilities: mockResponsibilities,
      qualifications: mockQualifications
    });

    setEditableContent(prev => ({
      ...prev,
      aboutThisJob: mockAbout,
      responsibilities: '• ' + mockResponsibilities.join('\n• '),
      qualifications: '• ' + mockQualifications.join('\n• ')
    }));

    toast.info('Generated mock content (API unavailable)');
  };

  const [regeneratingSections, setRegeneratingSections] = useState<Record<string, boolean>>({});

  const regenerateSection = async (section: keyof typeof editableContent) => {
    if (!formData.jobTitle || !formData.department) {
      toast.error('Please fill in Job Title and Department first');
      return;
    }

    setRegeneratingSections(prev => ({ ...prev, [section]: true }));
    toast.info(`Regenerating ${section}...`);

    try {
      const result = await jobsApi.generateJobDescription({
        jdInput: {
          job_title: formData.jobTitle,
          department: formData.department,
          years_of_experience_from: formData.yearsOfExperience.split('-')[0] || '0',
          years_of_experience_to: formData.yearsOfExperience.split('-')[1] || '100',
          email: '',
          extra_information: formData.additionalNotes,
          language: 'English',
          reporting_line: formData.manager,
          email_subject: formData.EmailSubject
        }
      });

      if (result.isSuccess && result.result?.job) {
        const generated = result.result.job;

        // Update only the requested section
        if (section === 'aboutThisJob') {
          const newValue = generated["About this Job"] || '';
          setGeneratedContent(prev => ({ ...prev, aboutThisJob: newValue }));
          setEditableContent(prev => ({ ...prev, aboutThisJob: newValue }));
        } else if (section === 'responsibilities') {
          const newArray = generated.Responsibilities || [];
          setGeneratedContent(prev => ({ ...prev, responsibilities: newArray }));
          setEditableContent(prev => ({
            ...prev,
            responsibilities: newArray.length > 0 ? '• ' + newArray.join('\n• ') : ''
          }));
        } else if (section === 'qualifications') {
          const newArray = generated.Qualifications || [];
          setGeneratedContent(prev => ({ ...prev, qualifications: newArray }));
          setEditableContent(prev => ({
            ...prev,
            qualifications: newArray.length > 0 ? '• ' + newArray.join('\n• ') : ''
          }));
        }

        toast.success(`${section} regenerated successfully!`);
      } else {
        toast.error(result.errors?.join(', ') || `Failed to regenerate ${section}`);
      }
    } catch (error) {
      console.error(`Failed to regenerate ${section}:`, error);
      toast.error(`Failed to regenerate ${section}`);
    } finally {
      setRegeneratingSections(prev => ({ ...prev, [section]: false }));
    }
  };

  const parseTextToArray = (text: string): string[] => {
    return text
      .split('\n')
      .map(line => line.replace(/^[•\-\*]\s*/, '').trim())
      .filter(line => line.length > 0);
  };

  const handleSubmit = async (publish: boolean = false) => {
    if (!formData.jobTitle || !formData.department) {
      toast.error('Please fill in required fields');
      return;
    }

    setIsSubmitting(true);

    try {
      const request: CreateJobRequest = {
        title: formData.jobTitle,
        experienceRange: formData.yearsOfExperience,
        department: formData.department,
        director: formData.manager,
        additionalInfo: formData.additionalNotes,
        aboutThisJob: editableContent.aboutThisJob,
        responsibilities: parseTextToArray(editableContent.responsibilities),
        qualifications: parseTextToArray(editableContent.qualifications),
        benefits: {
          healthWellness: parseTextToArray(editableContent.healthWellness),
          workLifeBalance: parseTextToArray(editableContent.workLifeBalance),
          professionalGrowth: parseTextToArray(editableContent.professionalGrowth),
          financial: parseTextToArray(editableContent.financial)
        },
        location: formData.location || undefined
      };

      let result;
      if (isEditMode && id) {
        // Update existing job
        const updateRequest: UpdateJobRequest = {
          id: id,
          ...request
        };
        result = await jobsApi.updateJob(updateRequest);

        if (result.isSuccess) {
          if (publish) {
            const publishResult = await jobsApi.changeJobStatus({
              id: id,
              status: JobStatus.Published
            });

            if (publishResult.isSuccess) {
              toast.success('Vacancy updated and published successfully!');
            } else {
              toast.warning('Vacancy updated, but failed to publish: ' + (publishResult.errors?.join(', ') || 'Unknown error'));
            }
          } else {
            toast.success('Vacancy updated successfully!');
          }
          navigate(`/admin/vacancies/${id}`);
        } else {
          toast.error(result.errors?.join(', ') || 'Failed to update vacancy');
        }
      } else {
        // Create new job
        result = await jobsApi.createJob(request);
        if (result.isSuccess) {
          const newId = result.id; // Assuming createJob result contains the new ID

          if (publish && newId) {
            const publishResult = await jobsApi.changeJobStatus({
              id: newId,
              status: JobStatus.Published
            });

            if (publishResult.isSuccess) {
              toast.success('Vacancy created and published!');
            } else {
              toast.warning('Vacancy created but failed to publish.');
            }
          } else {
            toast.success('Vacancy saved as draft!');
          }
          navigate('/admin/vacancies');
        } else {
          toast.error(result.errors?.join(', ') || 'Failed to create vacancy');
        }
      }
    } catch (error) {
      console.error('Failed to save vacancy:', error);
      toast.error(`Failed to ${isEditMode ? 'update' : 'create'} vacancy. Please try again.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <title>{isEditMode ? 'Edit Vacancy' : 'Create New Vacancy'} | Hyrme Admin</title>
      <meta name="description" content="Create and customize job vacancies with AI-powered job descriptions." />

      {isLoading ? (
        <div className="flex items-center justify-center min-h-screen">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <span className="ml-2">Loading job details...</span>
        </div>
      ) : (
        <main className="max-w-6xl mx-auto px-6 py-8">
          {/* Header */}
          <header className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">
              {isEditMode ? 'Edit Vacancy' : 'Create New Vacancy'}
            </h1>
            <p className="text-muted-foreground">Use AI to generate comprehensive job descriptions or create them manually</p>
          </header>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

            {/* Form Section */}
            <div className="space-y-6">

              {/* Basic Info Form */}
              <Card>
                <CardHeader>
                  <CardTitle>Basic Information</CardTitle>
                  <CardDescription>Enter the essential details for this vacancy</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <Label htmlFor="jobTitle">Job Title *</Label>
                    <Input
                      id="jobTitle"
                      placeholder="e.g., Senior Frontend Developer"
                      value={formData.jobTitle}
                      onChange={(e) => handleInputChange('jobTitle', e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="experience">Years of Experience *</Label>
                    <Select value={formData.yearsOfExperience} onValueChange={(value) => handleInputChange('yearsOfExperience', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select experience range" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="0-1">0-1 years (Entry Level)</SelectItem>
                        <SelectItem value="2-3">2-3 years (Junior)</SelectItem>
                        <SelectItem value="3-5">3-5 years (Mid-Level)</SelectItem>
                        <SelectItem value="5-8">5-8 years (Senior)</SelectItem>
                        <SelectItem value="8+">8+ years (Expert)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="department">Department *</Label>
                    <Select value={formData.department} onValueChange={(value) => handleInputChange('department', value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Engineering">Engineering</SelectItem>
                        <SelectItem value="Design">Design</SelectItem>
                        <SelectItem value="Marketing">Marketing</SelectItem>
                        <SelectItem value="Sales">Sales</SelectItem>
                        <SelectItem value="HR">Human Resources</SelectItem>
                        <SelectItem value="Finance">Finance</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div>
                    <Label htmlFor="manager">Manager</Label>
                    <Input
                      id="manager"
                      placeholder="e.g. John Doe"
                      value={formData.manager}
                      onChange={(e) => handleInputChange('manager', e.target.value)}
                    />
                  </div>

                  <div>
                    <Label htmlFor="notes">Additional Notes</Label>
                    <Textarea
                      id="notes"
                      placeholder="Any specific requirements or notes..."
                      value={formData.additionalNotes}
                      onChange={(e) => handleInputChange('additionalNotes', e.target.value)}
                      rows={3}
                    />
                  </div>

                  <div>
                    <Label>Location</Label>
                    <LocationPicker
                      value={formData.location}
                      onChange={(val) => handleInputChange('location', val)}
                      placeholder="Select job location"
                      showRemoteOption={true}
                    />
                  </div>
                </CardContent>
              </Card>

              {/* AI Generator */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="h-5 w-5 text-primary" />
                    AI Job Description Generator
                  </CardTitle>
                  <CardDescription>
                    Generate professional job descriptions based on your inputs
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Button
                    onClick={generateJobDescription}
                    disabled={!formData.jobTitle || !formData.department || isGenerating}
                    className="w-full bg-gradient-primary"
                  >
                    {isGenerating ? (
                      <>
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                        Generating...
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-4 w-4 mr-2" />
                        Generate Job Description
                      </>
                    )}
                  </Button>
                </CardContent>
              </Card>

            </div>

            {/* Generated Content Section */}
            <div className="space-y-6">

              {/* About This Job */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                  <CardTitle className="text-lg">About This Job</CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => regenerateSection('aboutThisJob')}
                    disabled={regeneratingSections['aboutThisJob']}
                  >
                    {regeneratingSections['aboutThisJob'] ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-1" />}
                    Regenerate
                  </Button>
                </CardHeader>
                <CardContent>
                  <Textarea
                    placeholder="Job overview will appear here after generation..."
                    value={editableContent.aboutThisJob}
                    onChange={(e) => handleContentChange('aboutThisJob', e.target.value)}
                    rows={6}
                  />
                </CardContent>
              </Card>

              {/* Responsibilities */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                  <CardTitle className="text-lg">Responsibilities</CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => regenerateSection('responsibilities')}
                    disabled={regeneratingSections['responsibilities']}
                  >
                    {regeneratingSections['responsibilities'] ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-1" />}
                    Regenerate
                  </Button>
                </CardHeader>
                <CardContent>
                  <Textarea
                    placeholder="Responsibilities will appear here after generation..."
                    value={editableContent.responsibilities}
                    onChange={(e) => handleContentChange('responsibilities', e.target.value)}
                    rows={8}
                  />
                </CardContent>
              </Card>

              {/* Qualifications */}
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
                  <CardTitle className="text-lg">Qualifications</CardTitle>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => regenerateSection('qualifications')}
                    disabled={regeneratingSections['qualifications']}
                  >
                    {regeneratingSections['qualifications'] ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-1" />}
                    Regenerate
                  </Button>
                </CardHeader>
                <CardContent>
                  <Textarea
                    placeholder="Qualifications will appear here after generation..."
                    value={editableContent.qualifications}
                    onChange={(e) => handleContentChange('qualifications', e.target.value)}
                    rows={6}
                  />
                </CardContent>
              </Card>


            </div>
          </div>

          {/* Benefits & Perks - Full Width */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Benefits & Perks</CardTitle>
              <CardDescription>Detail the rewards and benefits for this position</CardDescription>
            </CardHeader>
            <CardContent className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div>
                <Label htmlFor="healthWellness">Health & Wellness</Label>
                <Textarea
                  id="healthWellness"
                  placeholder="e.g. Health insurance, Gym membership..."
                  value={editableContent.healthWellness}
                  onChange={(e) => handleContentChange('healthWellness', e.target.value)}
                  rows={4}
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="workLifeBalance">Work-Life Balance</Label>
                <Textarea
                  id="workLifeBalance"
                  placeholder="e.g. Flexible hours, Remote work..."
                  value={editableContent.workLifeBalance}
                  onChange={(e) => handleContentChange('workLifeBalance', e.target.value)}
                  rows={4}
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="professionalGrowth">Professional Growth</Label>
                <Textarea
                  id="professionalGrowth"
                  placeholder="e.g. Training budget, Mentorship..."
                  value={editableContent.professionalGrowth}
                  onChange={(e) => handleContentChange('professionalGrowth', e.target.value)}
                  rows={4}
                  className="mt-2"
                />
              </div>
              <div>
                <Label htmlFor="financial">Financial</Label>
                <Textarea
                  id="financial"
                  placeholder="e.g. Competitive salary, Stock options..."
                  value={editableContent.financial}
                  onChange={(e) => handleContentChange('financial', e.target.value)}
                  rows={4}
                  className="mt-2"
                />
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-end gap-4 mt-8 pt-6 border-t">
            <Button variant="outline" onClick={() => navigate(isEditMode ? `/admin/vacancies/${id}` : '/admin/vacancies')}>
              Cancel
            </Button>
            <Button
              variant="outline"
              onClick={() => handleSubmit(false)}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Save className="h-4 w-4 mr-2" />
              )}
              {isEditMode ? 'Update' : 'Save Draft'}
            </Button>
            <Button
              className="bg-gradient-primary"
              onClick={() => handleSubmit(true)}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <Send className="h-4 w-4 mr-2" />
              )}
              {isEditMode ? 'Update & Publish' : 'Create & Publish'}
            </Button>
          </div>
        </main>
      )}
    </div>
  );
};

export default VacancyCreation;