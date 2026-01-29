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
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { Calendar as CalendarComponent } from "@/components/ui/calendar";
import { format } from "date-fns";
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
import ApplicantLayout from '@/layouts/ApplicantLayout';
import PageHeader from '@/components/PageHeader';
import { aiApi, candidatesApi, authApi, CandidateExperienceDto, CandidateEducationDto, CandidateSkillDto, CandidateCertificateDto, CandidateProfileDto } from '@/services/api';
import { API_BASE_URL_EXPORT } from '@/services/api/apiClient';
import { isValidEmail, cn } from '@/lib/utils';
import { PhoneInput } from '@/components/ui/phone-input';
import { validatePhoneNumber, COUNTRIES } from '@/lib/phone-utils';
import {
  validateExperience,
  validateEducation,
  validateSkill,
  validateCertificate
} from '@/lib/validation/candidateValidation';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/ui/use-toast';

const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { toast } = useToast();
  const [profileCompletion, setProfileCompletion] = useState(0);
  const [completionItems, setCompletionItems] = useState<{ label: string, completed: boolean }[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [isImageUploading, setIsImageUploading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const imageInputRef = React.useRef<HTMLInputElement>(null);
  const [selectedImageFile, setSelectedImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [validationErrors, setValidationErrors] = useState<{ email?: string; phone?: string }>({});

  const [personalInfo, setPersonalInfo] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    location: '',
    title: '',
    summary: '',
    imageUrl: ''
  });

  const [workExperience, setWorkExperience] = useState<CandidateExperienceDto[]>([]);
  const [education, setEducation] = useState<CandidateEducationDto[]>([]);
  const [skills, setSkills] = useState<CandidateSkillDto[]>([]);
  const [certifications, setCertifications] = useState<CandidateCertificateDto[]>([]);

  // Experience Modal State
  const [isExpModalOpen, setIsExpModalOpen] = useState(false);
  const [editingExp, setEditingExp] = useState<CandidateExperienceDto | null>(null);
  const [expForm, setExpForm] = useState({
    company: '',
    position: '',
    startDate: '',
    endDate: '',
    location: '',
    description: '',
    skills: '' // Comma separated string for input
  });

  // Education Modal State
  const [isEduModalOpen, setIsEduModalOpen] = useState(false);
  const [editingEdu, setEditingEdu] = useState<CandidateEducationDto | null>(null);
  const [eduForm, setEduForm] = useState({
    institution: '',
    degree: '',
    startDate: '',
    endDate: '',
    location: '',
    gpa: ''
  });

  // Skills Modal State
  const [isSkillModalOpen, setIsSkillModalOpen] = useState(false);
  const [editingSkill, setEditingSkill] = useState<CandidateSkillDto | null>(null);
  const [skillForm, setSkillForm] = useState({
    name: '',
    level: 50,
    category: 'Programming'
  });
  const [customCategory, setCustomCategory] = useState('');

  // Certificate Modal State
  const [isCertModalOpen, setIsCertModalOpen] = useState(false);
  const [editingCert, setEditingCert] = useState<CandidateCertificateDto | null>(null);
  const [certForm, setCertForm] = useState({
    name: '',
    issuer: '',
    date: '',
    credentialId: '',
    url: ''
  });

  // Validation States
  const [expErrors, setExpErrors] = useState<Record<string, string>>({});
  const [eduErrors, setEduErrors] = useState<Record<string, string>>({});
  const [skillErrors, setSkillErrors] = useState<Record<string, string>>({});
  const [certErrors, setCertErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    loadProfile();
    return () => {
      if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    };
  }, [imagePreviewUrl]);

  const loadProfile = async () => {
    try {
      setIsLoading(true);
      const response = await candidatesApi.getCandidateProfile();
      if (response.isSuccess && response.data) {
        const data = response.data;
        // Fix: Update personal info safely
        setPersonalInfo({
          firstName: data.name ? data.name.split(' ')[0] : '',
          lastName: data.name ? data.name.split(' ').slice(1).join(' ') : '',
          email: data.email || '',
          phone: data.phone || '',
          location: data.location || '',
          title: data.title || '',
          summary: data.summary || '',
          imageUrl: data.imageUrl || ''
        });

        // Reset local image state on load
        setSelectedImageFile(null);
        setImagePreviewUrl(null);

        setWorkExperience(data.experience || []);
        setEducation(data.education || []);
        setSkills(data.skills || []);
        setCertifications(data.certificates || []);

        updateCompletionStats(data);
      }
    } catch (error) {
      console.error("Failed to load profile", error);
      toast({
        title: "Error",
        description: "Failed to load profile data.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const updateCompletionStats = (data: CandidateProfileDto) => {
    // Basic info check (excluding email/phone as they are separate steps now)
    const hasBasicInfo = !!(data.name && data.title && data.summary && data.location);
    const hasEmail = !!data.email;
    const hasPhone = !!data.phone;
    const hasExperience = (data.experience && data.experience.length > 0);
    const hasEducation = (data.education && data.education.length > 0);
    const hasSkills = (data.skills && data.skills.length > 0);
    const hasCv = !!data.hasCv;
    const hasApplications = (data.applicationCount > 0);

    const items = [
      { label: 'Basic Information', completed: hasBasicInfo },
      { label: 'Email Verified', completed: hasEmail },
      { label: 'Phone Verified', completed: hasPhone },
      { label: 'CV Uploaded', completed: hasCv },
      { label: 'Work Experience', completed: hasExperience },
      { label: 'Education', completed: hasEducation },
      { label: 'Skills', completed: hasSkills },
      { label: 'First Application', completed: hasApplications }
    ];
    setCompletionItems(items);
    const completed = items.filter(i => i.completed).length;
    setProfileCompletion(Math.round((completed / items.length) * 100));
  };

  const handlePersonalInfoChange = (field: string, value: string) => {
    setPersonalInfo(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    try {
      setIsUploading(true);
      const result = await candidatesApi.uploadCv(file);

      if (result.isSuccess) {
        toast({
          title: "Success",
          description: "CV uploaded successfully.",
        });
        loadProfile(); // Reload to update completion stats
      } else {
        toast({
          title: "Upload Failed",
          description: result.errors?.[0] || "Failed to upload CV.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error("Upload error:", error);
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      // Reset input
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleImageUploadClick = () => {
    imageInputRef.current?.click();
  };

  const handleImageChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    // Show instant preview
    const previewUrl = URL.createObjectURL(file);
    setImagePreviewUrl(previewUrl);
    setSelectedImageFile(file);

    // Reset file input value so same file can be chosen again if needed
    if (imageInputRef.current) {
      imageInputRef.current.value = '';
    }
  };

  const handleExportCV = async () => {
    try {
      setIsExporting(true);
      const result = await candidatesApi.downloadCv();

      if (result.isSuccess && result.data?.cvUrl) {
        window.open(result.data.cvUrl, '_blank');
        toast({
          title: "Success",
          description: "CV download started.",
        });
      } else if (result.errorCode === 'NotFound') {
        toast({
          title: "No CV Found",
          description: "You haven't uploaded a CV yet. Please upload one to export.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Export Failed",
          description: result.errors?.[0] || "Failed to export CV.",
          variant: "destructive",
        });
      }
    } catch (error: unknown) {
      console.error("Export error:", error);
      const err = error as { response?: { data?: { errorCode?: string; errors?: string[] } } };

      if (err.response?.data?.errorCode === 'NotFound') {
        toast({
          title: "No CV Found",
          description: "You haven't uploaded a CV yet. Please upload one to export.",
          variant: "destructive",
        });
      } else {
        toast({
          title: "Error",
          description: err.response?.data?.errors?.[0] || "Failed to export CV.",
          variant: "destructive",
        });
      }
    } finally {
      setIsExporting(false);
    }
  };

  const handleSaveChanges = async () => {
    // Validate email and phone
    const errors: { email?: string; phone?: string } = {};
    if (!isValidEmail(personalInfo.email)) {
      errors.email = "Please enter a valid email address.";
    }
    if (personalInfo.phone) {
      const country = COUNTRIES.find((c) => personalInfo.phone.startsWith(c.dialCode));
      if (country) {
        if (!validatePhoneNumber(personalInfo.phone, country)) {
          errors.phone = `Invalid ${country.name} phone number format.`;
        }
      } else {
        errors.phone = "Please enter a valid phone number.";
      }
    }

    if (Object.keys(errors).length > 0) {
      setValidationErrors(errors);
      toast({
        title: "Validation Error",
        description: "Please fix the errors before saving.",
        variant: "destructive"
      });
      return;
    }
    setValidationErrors({});

    try {
      setIsSaving(true);

      // 1. Upload new image if selected
      if (selectedImageFile) {
        setIsImageUploading(true);
        const imageResult = await authApi.uploadProfileImage(selectedImageFile);
        if (!imageResult.isSuccess) {
          toast({
            title: "Warning",
            description: "Profile photo upload failed, but saving other changes.",
            variant: "destructive"
          });
        }
        setIsImageUploading(false);
      }

      const updateData = {
        firstName: personalInfo.firstName,
        lastName: personalInfo.lastName,
        title: personalInfo.title,
        summary: personalInfo.summary,
        location: personalInfo.location,
        phone: personalInfo.phone
      };

      const result = await candidatesApi.updateProfile(updateData);
      if (result.isSuccess) {
        toast({
          title: "Success",
          description: "Profile updated successfully."
        });
        loadProfile(); // Reload to ensure sync
      } else {
        const errorMsg = result.errorCode === 'DuplicatePhoneNumber'
          ? "This phone number is already registered to another account."
          : result.errorCode === 'DuplicateEmail'
            ? "This email address is already in use."
            : result.errors?.[0] || "Failed to update profile.";

        toast({
          title: "Error",
          description: errorMsg,
          variant: "destructive"
        });
      }
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "An error occurred while saving.",
        variant: "destructive"
      });
    } finally {
      setIsSaving(false);
    }
  };

  const getSkillColor = (level: number) => {
    if (level >= 85) return 'bg-success';
    if (level >= 70) return 'bg-primary';
    if (level >= 50) return 'bg-warning';
    return 'bg-muted';
  };

  // Experience Handlers
  const handleOpenExpModal = (exp?: CandidateExperienceDto) => {
    setExpErrors({});
    if (exp) {
      setEditingExp(exp);
      setExpForm({
        company: exp.company,
        position: exp.position,
        startDate: exp.startDate,
        endDate: exp.endDate,
        location: exp.location,
        description: exp.description,
        skills: exp.skills?.join(', ') || ''
      });
    } else {
      setEditingExp(null);
      setExpForm({
        company: '',
        position: '',
        startDate: '',
        endDate: '',
        location: '',
        description: '',
        skills: ''
      });
    }
    setIsExpModalOpen(true);
  };


  const handleSaveExperience = async () => {
    const expData = {
      ...expForm,
      skills: expForm.skills.split(',').map(s => s.trim()).filter(s => s !== '')
    };

    const validation = validateExperience(expData);
    if (!validation.isValid) {
      setExpErrors(validation.errors);
      return;
    }

    try {
      setIsLoading(true);
      setExpErrors({});

      let result;
      if (editingExp) {
        result = await candidatesApi.updateExperience({ ...expData, id: editingExp.id });
      } else {
        result = await candidatesApi.addExperience(expData);
      }

      if (result.isSuccess) {
        toast({
          title: "Success",
          description: `Experience ${editingExp ? 'updated' : 'added'} successfully.`,
        });
        setIsExpModalOpen(false);
        loadProfile();
      } else {
        // Handle backend validation errors
        if (result.errors) {
          const backendErrors: Record<string, string> = {};
          result.errors.forEach((err: string) => {
            if (err.includes('Position')) backendErrors.position = err;
            if (err.includes('Company')) backendErrors.company = err;
            if (err.includes('Start Date')) backendErrors.startDate = err;
            if (err.includes('End Date')) backendErrors.endDate = err;
          });
          setExpErrors(backendErrors);
        }

        toast({
          title: "Error",
          description: result.errors?.[0] || "Failed to save experience.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteExperience = async (id: string) => {
    if (!confirm('Are you sure you want to delete this experience?')) return;

    try {
      setIsLoading(true);
      const result = await candidatesApi.deleteExperience(id);
      if (result.isSuccess) {
        toast({
          title: "Success",
          description: "Experience deleted successfully.",
        });
        loadProfile();
      } else {
        toast({
          title: "Error",
          description: result.errors?.[0] || "Failed to delete experience.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Education Handlers
  const handleOpenEduModal = (edu?: CandidateEducationDto) => {
    setEduErrors({});
    if (edu) {
      setEditingEdu(edu);
      setEduForm({
        institution: edu.institution,
        degree: edu.degree,
        startDate: edu.startDate,
        endDate: edu.endDate,
        location: edu.location,
        gpa: edu.gpa || ''
      });
    } else {
      setEditingEdu(null);
      setEduForm({
        institution: '',
        degree: '',
        startDate: '',
        endDate: '',
        location: '',
        gpa: ''
      });
    }
    setIsEduModalOpen(true);
  };

  const handleSaveEducation = async () => {
    const validation = validateEducation(eduForm);
    if (!validation.isValid) {
      setEduErrors(validation.errors);
      return;
    }

    try {
      setIsLoading(true);
      setEduErrors({});

      let result;
      if (editingEdu) {
        result = await candidatesApi.updateEducation({ ...eduForm, id: editingEdu.id });
      } else {
        result = await candidatesApi.addEducation(eduForm);
      }

      if (result.isSuccess) {
        toast({
          title: "Success",
          description: `Education ${editingEdu ? 'updated' : 'added'} successfully.`,
        });
        setIsEduModalOpen(false);
        loadProfile();
      } else {
        // Handle backend validation errors
        if (result.errors) {
          const backendErrors: Record<string, string> = {};
          result.errors.forEach((err: string) => {
            if (err.includes('Degree')) backendErrors.degree = err;
            if (err.includes('Institution')) backendErrors.institution = err;
            if (err.includes('Start Date')) backendErrors.startDate = err;
            if (err.includes('End Date')) backendErrors.endDate = err;
          });
          setEduErrors(backendErrors);
        }

        toast({
          title: "Error",
          description: result.errors?.[0] || "Failed to save education.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteEducation = async (id: string) => {
    if (!confirm('Are you sure you want to delete this education entry?')) return;

    try {
      setIsLoading(true);
      const result = await candidatesApi.deleteEducation(id);
      if (result.isSuccess) {
        toast({
          title: "Success",
          description: "Education deleted successfully.",
        });
        loadProfile();
      } else {
        toast({
          title: "Error",
          description: result.errors?.[0] || "Failed to delete education.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenSkillModal = (skill?: CandidateSkillDto) => {
    setSkillErrors({});
    const predefinedCategories = ['Programming', 'Frontend', 'Backend', 'Database', 'Cloud', 'Tools', 'Soft Skills', 'Others'];
    if (skill) {
      setEditingSkill(skill);
      // Check if stored category is a custom one
      if (skill.category && !predefinedCategories.includes(skill.category)) {
        setCustomCategory(skill.category);
        setSkillForm({
          name: skill.name,
          level: skill.level,
          category: 'Others'
        });
      } else {
        setCustomCategory('');
        setSkillForm({
          name: skill.name,
          level: skill.level,
          category: skill.category
        });
      }
    } else {
      setEditingSkill(null);
      setCustomCategory('');
      setSkillForm({
        name: '',
        level: 50,
        category: 'Programming'
      });
    }
    setIsSkillModalOpen(true);
  };

  const handleSaveSkill = async () => {
    const validation = validateSkill(skillForm);
    if (!validation.isValid) {
      setSkillErrors(validation.errors);
      return;
    }

    try {
      setIsLoading(true);
      setSkillErrors({});

      let result;
      // Determine actual category to save
      const categoryToSave = skillForm.category === 'Others' ? customCategory : skillForm.category;
      const skillDataToSave = { ...skillForm, category: categoryToSave };
      if (editingSkill) {
        result = await candidatesApi.updateSkill({ ...skillDataToSave, id: editingSkill.id });
      } else {
        result = await candidatesApi.addSkill(skillDataToSave);
      }

      if (result.isSuccess) {
        toast({
          title: "Success",
          description: `Skill ${editingSkill ? 'updated' : 'added'} successfully.`,
        });
        setIsSkillModalOpen(false);
        loadProfile();
      } else {
        // Handle backend validation errors
        if (result.errors) {
          const backendErrors: Record<string, string> = {};
          result.errors.forEach((err: string) => {
            if (err.includes('Name')) backendErrors.name = err;
            if (err.includes('Level')) backendErrors.level = err;
          });
          setSkillErrors(backendErrors);
        }

        toast({
          title: "Error",
          description: result.errors?.[0] || "Failed to save skill.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteSkill = async (id: string) => {
    if (!confirm('Are you sure you want to delete this skill?')) return;

    try {
      setIsLoading(true);
      const result = await candidatesApi.deleteSkill(id);
      if (result.isSuccess) {
        toast({
          title: "Success",
          description: "Skill deleted successfully.",
        });
        loadProfile();
      } else {
        toast({
          title: "Error",
          description: result.errors?.[0] || "Failed to delete skill.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Certificate Handlers
  const handleOpenCertModal = (cert?: CandidateCertificateDto) => {
    setCertErrors({});
    if (cert) {
      setEditingCert(cert);
      setCertForm({
        name: cert.name,
        issuer: cert.issuer,
        date: cert.date,
        credentialId: cert.credentialId || '',
        url: cert.url || ''
      });
    } else {
      setEditingCert(null);
      setCertForm({
        name: '',
        issuer: '',
        date: '',
        credentialId: '',
        url: ''
      });
    }
    setIsCertModalOpen(true);
  };

  const handleSaveCertificate = async () => {
    const validation = validateCertificate(certForm);
    if (!validation.isValid) {
      setCertErrors(validation.errors);
      return;
    }

    try {
      setIsLoading(true);
      setCertErrors({});

      let result;
      if (editingCert) {
        result = await candidatesApi.updateCertificate({ ...certForm, id: editingCert.id });
      } else {
        result = await candidatesApi.addCertificate(certForm);
      }

      if (result.isSuccess) {
        toast({
          title: "Success",
          description: `Certificate ${editingCert ? 'updated' : 'added'} successfully.`,
        });
        setIsCertModalOpen(false);
        loadProfile();
      } else {
        // Handle backend validation errors
        if (result.errors) {
          const backendErrors: Record<string, string> = {};
          result.errors.forEach((err: string) => {
            if (err.includes('Name')) backendErrors.name = err;
            if (err.includes('Issuer')) backendErrors.issuer = err;
            if (err.includes('Date')) backendErrors.date = err;
          });
          setCertErrors(backendErrors);
        }

        toast({
          title: "Error",
          description: result.errors?.[0] || "Failed to save certificate.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleDeleteCertificate = async (id: string) => {
    if (!confirm('Are you sure you want to delete this certificate?')) return;

    try {
      setIsLoading(true);
      const result = await candidatesApi.deleteCertificate(id);
      if (result.isSuccess) {
        toast({
          title: "Success",
          description: "Certificate deleted successfully.",
        });
        loadProfile();
      } else {
        toast({
          title: "Error",
          description: result.errors?.[0] || "Failed to delete certificate.",
          variant: "destructive",
        });
      }
    } catch (error) {
      console.error(error);
      toast({
        title: "Error",
        description: "An unexpected error occurred.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCertificate = (url?: string) => {
    if (url && url !== '#') {
      window.open(url, '_blank');
    } else {
      toast({
        title: "Info",
        description: "No verification URL provided for this certificate.",
      });
    }
  };


  const completedCount = completionItems.filter(item => item.completed).length;

  return (
    <ApplicantLayout>

      <title>My Profile | Hyrme Job Portal</title>
      <meta name="description" content="Manage your professional profile, skills, and career information." />


      <PageHeader
        title="My Profile"
        description="Manage your professional information and career details"
        showBackButton
      >
        <input
          type="file"
          ref={fileInputRef}
          className="hidden"
          accept=".pdf,.doc,.docx"
          onChange={handleFileChange}
        />
        <Button
          variant="outline"
          onClick={handleExportCV}
          disabled={isExporting}
          className="border-white/20 text-white bg-white/10 hover:bg-white/20"
        >
          <Download className="h-4 w-4 mr-2" />
          {isExporting ? 'Exporting...' : 'Export CV'}
        </Button>
        <Button
          className="bg-white text-primary hover:bg-white/90"
          onClick={handleUploadClick}
          disabled={isUploading}
        >
          <Upload className="h-4 w-4 mr-2" />
          {isUploading ? 'Uploading...' : 'Upload New CV'}
        </Button>
      </PageHeader>

      <main className="max-w-6xl mx-auto px-6 py-8">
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
                      <div className="w-24 h-24 bg-muted rounded-full flex items-center justify-center overflow-hidden">
                        {(imagePreviewUrl || personalInfo.imageUrl) ? (
                          <img
                            src={imagePreviewUrl || (personalInfo.imageUrl.startsWith('http') ? personalInfo.imageUrl : `${API_BASE_URL_EXPORT}${personalInfo.imageUrl}`)}
                            alt="Profile"
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <User className="h-12 w-12 text-muted-foreground" />
                        )}
                      </div>
                      <Button size="sm" className="absolute -bottom-2 -right-2 rounded-full h-8 w-8 p-0" onClick={handleImageUploadClick} disabled={isImageUploading || isSaving}>
                        <Camera className="h-4 w-4" />
                      </Button>
                    </div>
                    <div>
                      <h4 className="font-semibold text-foreground">{personalInfo.firstName} {personalInfo.lastName}</h4>
                      <p className="text-muted-foreground">{personalInfo.title}</p>

                      <input
                        type="file"
                        ref={imageInputRef}
                        className="hidden"
                        accept="image/*"
                        onChange={handleImageChange}
                      />
                      <Button variant="outline" size="sm" className="mt-2" onClick={handleImageUploadClick} disabled={isImageUploading}>
                        {isImageUploading ? 'Uploading...' : 'Change Photo'}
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
                        className={cn(validationErrors.email && "border-destructive focus-visible:ring-destructive")}
                        value={personalInfo.email}
                        onChange={(e) => {
                          handlePersonalInfoChange('email', e.target.value);
                          if (validationErrors.email) setValidationErrors(prev => ({ ...prev, email: undefined }));
                        }}
                      />
                      {validationErrors.email && <p className="text-xs text-destructive mt-1">{validationErrors.email}</p>}
                    </div>
                    <div>
                      <Label htmlFor="phone">Phone Number</Label>
                      <PhoneInput
                        value={personalInfo.phone}
                        onChange={(value, isValid) => {
                          handlePersonalInfoChange('phone', value);
                          if (validationErrors.phone) setValidationErrors(prev => ({ ...prev, phone: undefined }));
                        }}
                        error={!!validationErrors.phone}
                      />
                      {validationErrors.phone && <p className="text-xs text-destructive mt-1">{validationErrors.phone}</p>}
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
                    <Button
                      className="bg-gradient-primary"
                      onClick={handleSaveChanges}
                      disabled={isSaving || isImageUploading}
                    >
                      {(isSaving || isImageUploading) ? 'Saving...' : 'Save Changes'}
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
              <Button className="bg-gradient-primary" onClick={() => handleOpenExpModal()}>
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
                      <Button variant="outline" size="sm" onClick={() => handleOpenExpModal(exp)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDeleteExperience(exp.id)} className="text-destructive hover:bg-destructive/10">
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
              <Button className="bg-gradient-primary" onClick={() => handleOpenEduModal()}>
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
                      <Button variant="outline" size="sm" onClick={() => handleOpenEduModal(edu)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDeleteEducation(edu.id)} className="text-destructive hover:bg-destructive/10">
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
              <Button className="bg-gradient-primary" onClick={() => handleOpenSkillModal()}>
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
                        <Button variant="ghost" size="sm" onClick={() => handleOpenSkillModal(skill)}>
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => handleDeleteSkill(skill.id)} className="text-destructive">
                          <Trash2 className="h-3 w-3" />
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
              <Button className="bg-gradient-primary" onClick={() => handleOpenCertModal()}>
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

                      <Button variant="outline" size="sm" onClick={() => handleOpenCertModal(cert)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleDeleteCertificate(cert.id)} className="text-destructive hover:bg-destructive/10">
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

      {/* Experience Modal */}
      <Dialog open={isExpModalOpen} onOpenChange={setIsExpModalOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{editingExp ? 'Edit Experience' : 'Add Experience'}</DialogTitle>
            <DialogDescription>
              {editingExp ? 'Update your' : 'Add a new'} work experience entry to your profile.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="position" className="text-right">Position</Label>
              <Input
                id="position"
                value={expForm.position}
                onChange={(e) => setExpForm({ ...expForm, position: e.target.value })}
                className={cn("col-span-3", expErrors.position && "border-destructive focus-visible:ring-destructive")}
                placeholder="e.g. Senior Frontend Developer"
              />
              {expErrors.position && <p className="col-start-2 col-span-3 text-xs text-destructive">{expErrors.position}</p>}
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="company" className="text-right">Company</Label>
              <Input
                id="company"
                value={expForm.company}
                onChange={(e) => setExpForm({ ...expForm, company: e.target.value })}
                className={cn("col-span-3", expErrors.company && "border-destructive focus-visible:ring-destructive")}
                placeholder="e.g. TechCorp Solutions"
                maxLength={100}
              />
              {expErrors.company && <p className="col-start-2 col-span-3 text-xs text-destructive">{expErrors.company}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid grid-cols-2 items-center gap-4">
                <Label className="text-right">Start Date</Label>
                <div className="col-span-1 relative">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-auto min-w-fit justify-start text-left font-normal px-2",
                          !expForm.startDate && "text-muted-foreground",
                          expErrors.startDate && "border-destructive"
                        )}
                      >
                        <Calendar className="mr-2 h-4 w-4 shrink-0" />
                        {expForm.startDate ? format(new Date(expForm.startDate), "PPP") : <span>Pick date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <CalendarComponent
                        mode="single"
                        selected={expForm.startDate ? new Date(expForm.startDate) : undefined}
                        onSelect={(date) => {
                          if (date) setExpForm({ ...expForm, startDate: format(date, "yyyy-MM-dd") });
                        }}
                        disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  {expErrors.startDate && <p className="absolute -bottom-5 left-0 text-xs text-destructive truncate max-w-full">{expErrors.startDate}</p>}
                </div>
              </div>
              <div className="grid grid-cols-2 items-center gap-4">
                <Label className="text-right">End Date</Label>
                <div className="col-span-1 relative">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-auto min-w-fit justify-start text-left font-normal px-2",
                          !expForm.endDate && "text-muted-foreground",
                          expErrors.endDate && "border-destructive"
                        )}
                      >
                        <Calendar className="mr-2 h-4 w-4 shrink-0" />
                        {expForm.endDate ? format(new Date(expForm.endDate), "PPP") : <span>Pick date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <CalendarComponent
                        mode="single"
                        selected={expForm.endDate ? new Date(expForm.endDate) : undefined}
                        onSelect={(date) => {
                          if (date) {
                            if (expForm.startDate && date < new Date(expForm.startDate)) {
                              // Should be prevented by disabled prop, but keep as fallback
                              setExpErrors({ ...expErrors, endDate: "Invalid date range" });
                              return;
                            }
                            // Clear error if valid
                            const newErrors = { ...expErrors };
                            delete newErrors.endDate;
                            setExpErrors(newErrors);

                            setExpForm({ ...expForm, endDate: format(date, "yyyy-MM-dd") });
                          }
                        }}
                        disabled={(date) =>
                          date > new Date() ||
                          date < new Date("1900-01-01") ||
                          (!!expForm.startDate && date < new Date(expForm.startDate))
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  {expErrors.endDate && <p className="absolute -bottom-5 left-0 text-xs text-destructive truncate max-w-full">{expErrors.endDate}</p>}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="location" className="text-right">Location</Label>
              <Input
                id="location"
                value={expForm.location}
                onChange={(e) => setExpForm({ ...expForm, location: e.target.value })}
                className="col-span-3"
                placeholder="e.g. Dubai, UAE"
                maxLength={100}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="description" className="text-right">Description</Label>
              <Textarea
                id="description"
                value={expForm.description}
                onChange={(e) => setExpForm({ ...expForm, description: e.target.value })}
                className="col-span-3"
                placeholder="Describe your role and accomplishments..."
                maxLength={2000}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="skills" className="text-right">Skills</Label>
              <Input
                id="skills"
                value={expForm.skills}
                onChange={(e) => setExpForm({ ...expForm, skills: e.target.value })}
                className="col-span-3"
                placeholder="e.g. React, TypeScript (comma separated)"
                maxLength={200}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsExpModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveExperience} disabled={isLoading}>
              {isLoading ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Education Modal */}
      <Dialog open={isEduModalOpen} onOpenChange={setIsEduModalOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>{editingEdu ? 'Edit Education' : 'Add Education'}</DialogTitle>
            <DialogDescription>
              {editingEdu ? 'Update your' : 'Add a new'} education entry to your profile.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="degree" className="text-right">Degree</Label>
              <Input
                id="degree"
                value={eduForm.degree}
                onChange={(e) => setEduForm({ ...eduForm, degree: e.target.value })}
                className={cn("col-span-3", eduErrors.degree && "border-destructive focus-visible:ring-destructive")}
                placeholder="e.g. Bachelor of Computer Science"
                maxLength={100}
              />
              {eduErrors.degree && <p className="col-start-2 col-span-3 text-xs text-destructive">{eduErrors.degree}</p>}
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="institution" className="text-right">Institution</Label>
              <Input
                id="institution"
                value={eduForm.institution}
                onChange={(e) => setEduForm({ ...eduForm, institution: e.target.value })}
                className={cn("col-span-3", eduErrors.institution && "border-destructive focus-visible:ring-destructive")}
                placeholder="e.g. University of Technology"
                maxLength={100}
              />
              {eduErrors.institution && <p className="col-start-2 col-span-3 text-xs text-destructive">{eduErrors.institution}</p>}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="grid grid-cols-2 items-center gap-4">
                <Label className="text-right">Start Date</Label>
                <div className="col-span-1 relative">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-auto min-w-fit justify-start text-left font-normal px-2",
                          !eduForm.startDate && "text-muted-foreground",
                          eduErrors.startDate && "border-destructive"
                        )}
                      >
                        <Calendar className="mr-2 h-4 w-4 shrink-0" />
                        {eduForm.startDate ? format(new Date(eduForm.startDate), "PPP") : <span>Pick date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <CalendarComponent
                        mode="single"
                        selected={eduForm.startDate ? new Date(eduForm.startDate) : undefined}
                        onSelect={(date) => {
                          if (date) setEduForm({ ...eduForm, startDate: format(date, "yyyy-MM-dd") });
                        }}
                        disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  {eduErrors.startDate && <p className="absolute -bottom-5 left-0 text-xs text-destructive truncate max-w-full">{eduErrors.startDate}</p>}
                </div>
              </div>
              <div className="grid grid-cols-2 items-center gap-4">
                <Label className="text-right">End Date</Label>
                <div className="col-span-1">
                  <Popover>
                    <PopoverTrigger asChild>
                      <Button
                        variant={"outline"}
                        className={cn(
                          "w-auto min-w-fit justify-start text-left font-normal px-2",
                          !eduForm.endDate && "text-muted-foreground",
                          eduErrors.endDate && "border-destructive"
                        )}
                      >
                        <Calendar className="mr-2 h-4 w-4" />
                        {eduForm.endDate ? format(new Date(eduForm.endDate), "PPP") : <span>Pick date</span>}
                      </Button>
                    </PopoverTrigger>
                    <PopoverContent className="w-auto p-0" align="start">
                      <CalendarComponent
                        mode="single"
                        selected={eduForm.endDate ? new Date(eduForm.endDate) : undefined}
                        onSelect={(date) => {
                          if (date) {
                            if (eduForm.startDate && date < new Date(eduForm.startDate)) {
                              setEduErrors({ ...eduErrors, endDate: "End date cannot be before start date" });
                              return;
                            }
                            // Clear error
                            const newErrors = { ...eduErrors };
                            delete newErrors.endDate;
                            setEduErrors(newErrors);
                            setEduForm({ ...eduForm, endDate: format(date, "yyyy-MM-dd") });
                          }
                        }}
                        disabled={(date) =>
                          date > new Date() ||
                          date < new Date("1900-01-01") ||
                          (!!eduForm.startDate && date < new Date(eduForm.startDate))
                        }
                        initialFocus
                      />
                    </PopoverContent>
                  </Popover>
                  {eduErrors.endDate && <p className="absolute -bottom-5 left-0 text-xs text-destructive truncate max-w-full">{eduErrors.endDate}</p>}
                </div>
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="eduLocation" className="text-right">Location</Label>
              <Input
                id="eduLocation"
                value={eduForm.location}
                onChange={(e) => setEduForm({ ...eduForm, location: e.target.value })}
                className="col-span-3"
                placeholder="e.g. Dubai, UAE"
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="gpa" className="text-right">GPA</Label>
              <Input
                id="gpa"
                value={eduForm.gpa}
                onChange={(e) => setEduForm({ ...eduForm, gpa: e.target.value })}
                className="col-span-3"
                placeholder="e.g. 3.8/4.0"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsEduModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveEducation} disabled={isLoading}>
              {isLoading ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Skills Modal */}
      <Dialog open={isSkillModalOpen} onOpenChange={setIsSkillModalOpen}>
        <DialogContent className="sm:max-w-[400px]">
          <DialogHeader>
            <DialogTitle>{editingSkill ? 'Edit Skill' : 'Add Skill'}</DialogTitle>
            <DialogDescription>
              {editingSkill ? 'Update your' : 'Add a new'} skill to your profile.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="skillName" className="text-right">Skill Name</Label>
              <Input
                id="skillName"
                value={skillForm.name}
                onChange={(e) => setSkillForm({ ...skillForm, name: e.target.value })}
                className={cn("col-span-3", skillErrors.name && "border-destructive focus-visible:ring-destructive")}
                placeholder="e.g. React"
                maxLength={50}
              />
              {skillErrors.name && <p className="col-start-2 col-span-3 text-xs text-destructive">{skillErrors.name}</p>}
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="skillCategory" className="text-right">Category</Label>
              <Select
                value={skillForm.category}
                onValueChange={(val) => setSkillForm({ ...skillForm, category: val })}
              >
                <SelectTrigger className="col-span-3">
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Programming">Programming</SelectItem>
                  <SelectItem value="Frontend">Frontend</SelectItem>
                  <SelectItem value="Backend">Backend</SelectItem>
                  <SelectItem value="Database">Database</SelectItem>
                  <SelectItem value="Cloud">Cloud</SelectItem>
                  <SelectItem value="Tools">Tools</SelectItem>
                  <SelectItem value="Soft Skills">Soft Skills</SelectItem>
                  <SelectItem value="Others">Others</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {skillForm.category === 'Others' && (
              <div className="grid grid-cols-4 items-center gap-4">
                <Label htmlFor="customCategory" className="text-right">Specify Category</Label>
                <Input
                  id="customCategory"
                  value={customCategory}
                  onChange={(e) => setCustomCategory(e.target.value)}
                  className="col-span-3"
                  placeholder="Enter custom category"
                  maxLength={50}
                />
              </div>
            )}
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="skillLevel" className="text-right">Level (%)</Label>
              <Input
                id="skillLevel"
                type="number"
                min="0"
                max="100"
                value={skillForm.level}
                onChange={(e) => setSkillForm({ ...skillForm, level: parseInt(e.target.value) || 0 })}
                className={cn("col-span-3", skillErrors.level && "border-destructive focus-visible:ring-destructive")}
              />
              {skillErrors.level && <p className="col-start-2 col-span-3 text-xs text-destructive">{skillErrors.level}</p>}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsSkillModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveSkill} disabled={isLoading}>
              {isLoading ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Certificate Modal */}
      <Dialog open={isCertModalOpen} onOpenChange={setIsCertModalOpen}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>{editingCert ? 'Edit Certificate' : 'Add Certificate'}</DialogTitle>
            <DialogDescription>
              {editingCert ? 'Update your' : 'Add a new'} certification or license.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="certName" className="text-right">Name</Label>
              <Input
                id="certName"
                value={certForm.name}
                onChange={(e) => setCertForm({ ...certForm, name: e.target.value })}
                className={cn("col-span-3", certErrors.name && "border-destructive focus-visible:ring-destructive")}
                placeholder="e.g. AWS Certified Developer"
                maxLength={100}
              />
              {certErrors.name && <p className="col-start-2 col-span-3 text-xs text-destructive">{certErrors.name}</p>}
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="issuer" className="text-right">Issuer</Label>
              <Input
                id="issuer"
                value={certForm.issuer}
                onChange={(e) => setCertForm({ ...certForm, issuer: e.target.value })}
                className={cn("col-span-3", certErrors.issuer && "border-destructive focus-visible:ring-destructive")}
                placeholder="e.g. Amazon Web Services"
                maxLength={100}
              />
              {certErrors.issuer && <p className="col-start-2 col-span-3 text-xs text-destructive">{certErrors.issuer}</p>}
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label className="text-right">Date</Label>
              <div className="col-span-3 relative">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button
                      variant={"outline"}
                      className={cn(
                        "w-auto min-w-fit justify-start text-left font-normal px-2",
                        !certForm.date && "text-muted-foreground",
                        certErrors.date && "border-destructive"
                      )}
                    >
                      <Calendar className="mr-2 h-4 w-4 shrink-0" />
                      {certForm.date ? format(new Date(certForm.date), "PPP") : <span>Pick date</span>}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <CalendarComponent
                      mode="single"
                      selected={certForm.date ? new Date(certForm.date) : undefined}
                      onSelect={(date) => {
                        if (date) setCertForm({ ...certForm, date: format(date, "yyyy-MM-dd") });
                      }}
                      disabled={(date) => date > new Date() || date < new Date("1900-01-01")}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
                {certErrors.date && <p className="absolute -bottom-5 left-0 text-xs text-destructive truncate max-w-full">{certErrors.date}</p>}
              </div>
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="credentialId" className="text-right">Credential ID</Label>
              <Input
                id="credentialId"
                value={certForm.credentialId}
                onChange={(e) => setCertForm({ ...certForm, credentialId: e.target.value })}
                className="col-span-3"
                maxLength={100}
              />
            </div>
            <div className="grid grid-cols-4 items-center gap-4">
              <Label htmlFor="certUrl" className="text-right">Url</Label>
              <Input
                id="certUrl"
                value={certForm.url}
                onChange={(e) => setCertForm({ ...certForm, url: e.target.value })}
                className="col-span-3"
                placeholder="https://..."
                maxLength={500}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsCertModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSaveCertificate} disabled={isLoading}>
              {isLoading ? 'Saving...' : 'Save Changes'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </ApplicantLayout>
  );
};

export default Profile;