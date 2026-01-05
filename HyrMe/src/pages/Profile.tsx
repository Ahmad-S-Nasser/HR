import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Briefcase,
  GraduationCap,
  Award,
  Plus,
  Edit,
  Trash2,
  Upload,
  Download,
  Camera,
  CheckCircle,
  AlertCircle,
  ChevronLeft
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import { aiApi } from '@/services/api';
import { useAuth } from '@/context/AuthContext';

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [profileCompletion, setProfileCompletion] = useState(0);
  const [completionItems, setCompletionItems] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const [personalInfo, setPersonalInfo] = useState({
    firstName: 'John',
    lastName: 'Smith',
    email: 'john.smith@email.com',
    phone: '+971 50 123 4567',
    location: 'Dubai, UAE',
    title: 'Frontend Developer',
    summary: 'Passionate frontend developer with 5+ years of experience in building responsive web applications using React, TypeScript, and modern web technologies.'
  });

  const [workExperience] = useState([
    {
      id: 1,
      company: 'TechCorp Solutions',
      position: 'Senior Frontend Developer',
      startDate: '2022-01',
      endDate: 'Present',
      location: 'Dubai, UAE',
      description: 'Led the development of multiple web applications using React and TypeScript. Collaborated with cross-functional teams to deliver high-quality products.',
      skills: ['React', 'TypeScript', 'Node.js', 'AWS']
    },
    {
      id: 2,
      company: 'Digital Agency',
      position: 'Frontend Developer',
      startDate: '2020-03',
      endDate: '2021-12',
      location: 'Abu Dhabi, UAE',
      description: 'Developed responsive websites and web applications for various clients. Worked closely with designers to implement pixel-perfect designs.',
      skills: ['JavaScript', 'React', 'HTML/CSS', 'jQuery']
    }
  ]);

  const [education] = useState([
    {
      id: 1,
      institution: 'University of Technology',
      degree: 'Bachelor of Computer Science',
      startDate: '2016-09',
      endDate: '2020-06',
      location: 'Dubai, UAE',
      gpa: '3.8/4.0'
    }
  ]);

  const [skills] = useState([
    { name: 'React', level: 90, category: 'Frontend' },
    { name: 'TypeScript', level: 85, category: 'Programming' },
    { name: 'JavaScript', level: 95, category: 'Programming' },
    { name: 'Node.js', level: 75, category: 'Backend' },
    { name: 'HTML/CSS', level: 90, category: 'Frontend' },
    { name: 'Git', level: 80, category: 'Tools' },
    { name: 'AWS', level: 70, category: 'Cloud' },
    { name: 'MongoDB', level: 65, category: 'Database' }
  ]);

  const [certifications] = useState([
    {
      id: 1,
      name: 'AWS Certified Developer',
      issuer: 'Amazon Web Services',
      date: '2023-05',
      credentialId: 'AWS-123456'
    },
    {
      id: 2,
      name: 'React Professional Certificate',
      issuer: 'Meta',
      date: '2022-08',
      credentialId: 'META-789012'
    }
  ]);

  useEffect(() => {
    const fetchProfileStats = async () => {
      try {
        setIsLoading(true);
        const result = await aiApi.getApplicantDashboard();
        if (result.isSuccess && result.dashboard) {
          setProfileCompletion(result.dashboard.profile.completeness);
          setCompletionItems(result.dashboard.profile.checklist.map((item: any) => ({
            label: item.label,
            completed: item.isCompleted
          })));
        }
      } catch (err) {
        console.error('Failed to fetch profile stats:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchProfileStats();
  }, []);

  const handlePersonalInfoChange = (field: string, value: string) => {
    setPersonalInfo(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const getSkillColor = (level: number) => {
    if (level >= 85) return 'bg-success';
    if (level >= 70) return 'bg-primary';
    if (level >= 50) return 'bg-warning';
    return 'bg-muted';
  };


  const completedCount = completionItems.filter(item => item.completed).length;

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <title>My Profile | Hyrme Job Portal</title>
      <meta name="description" content="Manage your professional profile, skills, and career information." />

      <main className="max-w-6xl mx-auto px-6 py-8">
        {/* Header */}
        <header className="mb-8">
          <Button
            variant="ghost"
            className="w-fit mb-6 text-muted-foreground hover:text-foreground h-8 px-2 -ml-2"
            onClick={() => navigate(-1)}
          >
            <ChevronLeft className="w-4 h-4 mr-1" />
            Back
          </Button>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl font-bold text-foreground">My Profile</h1>
              <p className="text-muted-foreground mt-2">Manage your professional information and career details</p>
            </div>
            <div className="flex gap-3">
              <Button variant="outline">
                <Download className="h-4 w-4 mr-2" />
                Export CV
              </Button>
              <Button className="bg-gradient-primary">
                <Upload className="h-4 w-4 mr-2" />
                Upload New CV
              </Button>
            </div>
          </div>

          {/* Profile Completion */}
          <Card className="mb-6">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Profile Completion</h3>
                <span className="text-2xl font-bold text-primary">{profileCompletion}%</span>
              </div>

              <Progress value={profileCompletion} className="mb-4" />

              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {completionItems.map((item, index) => (
                  <div key={index} className="flex items-center gap-2 text-sm">
                    {item.completed ? (
                      <CheckCircle className="h-4 w-4 text-success" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-warning" />
                    )}
                    <span className={item.completed ? 'text-foreground' : 'text-muted-foreground'}>
                      {item.label}
                    </span>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </header>

        <Tabs defaultValue="personal" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="personal">Personal</TabsTrigger>
            <TabsTrigger value="experience">Experience</TabsTrigger>
            <TabsTrigger value="education">Education</TabsTrigger>
            <TabsTrigger value="skills">Skills</TabsTrigger>
            <TabsTrigger value="certifications">Certificates</TabsTrigger>
          </TabsList>

          {/* Personal Information Tab */}
          <TabsContent value="personal" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <User className="h-5 w-5" />
                  Personal Information
                </CardTitle>
                <CardDescription>Update your basic profile information</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {/* Profile Photo */}
                  <div className="flex items-center gap-6">
                    <div className="relative">
                      <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center">
                        <User className="h-12 w-12 text-muted-foreground" />
                      </div>
                      <Button size="sm" className="absolute -bottom-2 -right-2 rounded-full h-8 w-8 p-0">
                        <Camera className="h-4 w-4" />
                      </Button>
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">{personalInfo.firstName} {personalInfo.lastName}</h4>
                      <p className="text-muted-foreground">{personalInfo.title}</p>
                      <Button variant="outline" size="sm" className="mt-2">
                        Change Photo
                      </Button>
                    </div>
                  </div>

                  <Separator />

                  {/* Form Fields */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div>
                      <Label htmlFor="firstName">First Name</Label>
                      <Input
                        id="firstName"
                        value={personalInfo.firstName}
                        onChange={(e) => handlePersonalInfoChange('firstName', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="lastName">Last Name</Label>
                      <Input
                        id="lastName"
                        value={personalInfo.lastName}
                        onChange={(e) => handlePersonalInfoChange('lastName', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        value={personalInfo.email}
                        onChange={(e) => handlePersonalInfoChange('email', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="phone">Phone Number</Label>
                      <Input
                        id="phone"
                        value={personalInfo.phone}
                        onChange={(e) => handlePersonalInfoChange('phone', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="location">Location</Label>
                      <Input
                        id="location"
                        value={personalInfo.location}
                        onChange={(e) => handlePersonalInfoChange('location', e.target.value)}
                      />
                    </div>
                    <div>
                      <Label htmlFor="title">Professional Title</Label>
                      <Input
                        id="title"
                        value={personalInfo.title}
                        onChange={(e) => handlePersonalInfoChange('title', e.target.value)}
                      />
                    </div>
                  </div>

                  <div>
                    <Label htmlFor="summary">Professional Summary</Label>
                    <Textarea
                      id="summary"
                      rows={4}
                      value={personalInfo.summary}
                      onChange={(e) => handlePersonalInfoChange('summary', e.target.value)}
                      placeholder="Write a brief summary of your professional background..."
                    />
                  </div>

                  <div className="flex justify-end">
                    <Button className="bg-gradient-primary">
                      Save Changes
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Work Experience Tab */}
          <TabsContent value="experience" className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Work Experience</h3>
              <Button className="bg-gradient-primary">
                <Plus className="h-4 w-4 mr-2" />
                Add Experience
              </Button>
            </div>

            {workExperience.map((exp) => (
              <Card key={exp.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h4 className="text-xl font-semibold text-foreground">{exp.position}</h4>
                      <p className="text-lg text-primary font-medium">{exp.company}</p>
                      <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {exp.startDate} - {exp.endDate}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="h-4 w-4" />
                          {exp.location}
                        </span>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  <p className="text-muted-foreground mb-4">{exp.description}</p>

                  <div className="flex flex-wrap gap-2">
                    {exp.skills.map((skill, index) => (
                      <Badge key={index} variant="secondary">
                        {skill}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* Education Tab */}
          <TabsContent value="education" className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Education</h3>
              <Button className="bg-gradient-primary">
                <Plus className="h-4 w-4 mr-2" />
                Add Education
              </Button>
            </div>

            {education.map((edu) => (
              <Card key={edu.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <div className="flex items-start gap-3">
                        <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center">
                          <GraduationCap className="h-6 w-6 text-primary" />
                        </div>
                        <div>
                          <h4 className="text-xl font-semibold text-foreground">{edu.degree}</h4>
                          <p className="text-lg text-primary font-medium">{edu.institution}</p>
                          <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-4 w-4" />
                              {edu.startDate} - {edu.endDate}
                            </span>
                            <span className="flex items-center gap-1">
                              <MapPin className="h-4 w-4" />
                              {edu.location}
                            </span>
                            {edu.gpa && (
                              <span className="flex items-center gap-1">
                                <Award className="h-4 w-4" />
                                GPA: {edu.gpa}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>

          {/* Skills Tab */}
          <TabsContent value="skills" className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Skills & Expertise</h3>
              <Button className="bg-gradient-primary">
                <Plus className="h-4 w-4 mr-2" />
                Add Skill
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {skills.map((skill, index) => (
                <Card key={index}>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <div>
                        <h4 className="font-semibold text-foreground">{skill.name}</h4>
                        <p className="text-sm text-muted-foreground">{skill.category}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold">{skill.level}%</span>
                        <Button variant="ghost" size="sm">
                          <Edit className="h-3 w-3" />
                        </Button>
                      </div>
                    </div>
                    <div className="w-full bg-muted rounded-full h-2">
                      <div
                        className={`h-2 rounded-full transition-all ${getSkillColor(skill.level)}`}
                        style={{ width: `${skill.level}%` }}
                      />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Certifications Tab */}
          <TabsContent value="certifications" className="space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Certifications & Licenses</h3>
              <Button className="bg-gradient-primary">
                <Plus className="h-4 w-4 mr-2" />
                Add Certification
              </Button>
            </div>

            {certifications.map((cert) => (
              <Card key={cert.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="flex items-start gap-3">
                      <div className="w-12 h-12 bg-success/10 rounded-lg flex items-center justify-center">
                        <Award className="h-6 w-6 text-success" />
                      </div>
                      <div>
                        <h4 className="text-xl font-semibold text-foreground">{cert.name}</h4>
                        <p className="text-lg text-primary font-medium">{cert.issuer}</p>
                        <div className="flex items-center gap-4 text-sm text-muted-foreground mt-2">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-4 w-4" />
                            Issued: {cert.date}
                          </span>
                          <span>Credential ID: {cert.credentialId}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button variant="outline" size="sm">
                        Verify
                      </Button>
                      <Button variant="outline" size="sm">
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm">
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </TabsContent>
        </Tabs>
      </main>
    </div>
  );
};

export default Profile;