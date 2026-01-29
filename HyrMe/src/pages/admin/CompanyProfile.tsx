import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Building2, MapPin, Globe, Upload, Loader2, Save, ArrowLeft } from 'lucide-react';
import { companiesApi } from '@/services/api/companiesApi';
import { API_BASE_URL_EXPORT } from '@/services/api/apiClient';
import { toast } from 'sonner';

const CompanyProfile: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  const [companyInfo, setCompanyInfo] = useState({
    name: '',
    industry: '',
    website: '',
    address: '',
    description: '',
    size: '',
    domain: '',
    logoUrl: '',
    isActive: undefined as boolean | undefined,
    id: '' // Add ID to state
  });

  const [logoFile, setLogoFile] = useState<File | null>(null);
  const [logoPreview, setLogoPreview] = useState<string>('');
  const [customIndustry, setCustomIndustry] = useState('');

  const [subscription] = useState({
    plan: 'Professional',
    status: 'Active',
    renewalDate: '2025-03-15',
    vacancies: { used: 12, total: 50 },
    assessments: { used: 45, total: 100 },
    interviews: { used: 28, total: 75 }
  });

  useEffect(() => {
    loadCompanyData();
  }, [id]);

  const loadCompanyData = async () => {
    try {
      setIsLoading(true);
      const result = await companiesApi.getCompany(id);
      if (result && result.isSuccess && result.data) {
        const data = result.data;
        setCompanyInfo({
          name: data.name || '',
          industry: data.industry || '',
          website: data.website || '',
          address: data.address || '',
          description: data.description || '',
          size: data.size || '',
          domain: data.domain || '',
          logoUrl: API_BASE_URL_EXPORT + data.logoUrl || '',
          isActive: data.isActive,
          id: data.id // Store ID from response
        });
        if (data.logoUrl) {
          setLogoPreview(API_BASE_URL_EXPORT + data.logoUrl);
        }
        // Check if industry is a custom value (not in predefined list)
        const predefinedIndustries = ['Technology', 'Healthcare', 'Finance', 'Manufacturing', 'Retail', 'Education', 'Other'];
        if (data.industry && !predefinedIndustries.includes(data.industry)) {
          setCustomIndustry(data.industry);
          setCompanyInfo(prev => ({ ...prev, industry: 'Other' }));
        }
      } else if (result && !result.isSuccess) {
        toast.error(result.errors?.[0] || "Failed to load company profile.");
      }
    } catch (error) {
      console.error("Failed to load company data", error);
      toast.error("Failed to load company profile.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setCompanyInfo(prev => ({ ...prev, [field]: value }));
  };

  const handleLogoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setLogoFile(file);
      // Create preview
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLogoUpload = () => {
    document.getElementById('logo-upload')?.click();
  };

  const validateForm = () => {
    const requiredFields = [
      { key: 'name', label: 'Company Name' },
      { key: 'industry', label: 'Industry' },
      { key: 'size', label: 'Company Size' },
      { key: 'domain', label: 'Domain' },
      { key: 'description', label: 'Company Description' },
      { key: 'website', label: 'Website' },
      { key: 'address', label: 'Address' }
    ];

    for (const field of requiredFields) {
      if (!companyInfo[field.key as keyof typeof companyInfo]) {
        toast.error(`${field.label} is required.`);
        return false;
      }
    }
    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    try {
      setIsSaving(true);

      const targetId = id || companyInfo.id;
      if (!targetId) {
        toast.error("Company ID not found");
        return;
      }

      // Determine the actual industry value to save
      const industryToSave = companyInfo.industry === 'Other' ? customIndustry : companyInfo.industry;

      await companiesApi.updateCompany({
        ...companyInfo,
        industry: industryToSave,
        logoFile: logoFile || undefined,
        id: targetId
      });
      toast.success("Company profile updated successfully.");
      setLogoFile(null); // Clear selected file after save
    } catch (error) {
      console.error("Failed to update company", error);
      toast.error("Failed to update profile.");
    } finally {
      setIsSaving(false);
    }
  };

  const handleToggleActive = async () => {
    const targetId = id || companyInfo.id;
    if (!targetId) return;

    const newActiveState = !companyInfo.isActive;

    try {
      // Optimistic update
      setCompanyInfo(prev => ({ ...prev, isActive: newActiveState }));

      await companiesApi.updateCompany({
        ...companyInfo,
        logoFile: undefined,
        id: targetId,
        isActive: newActiveState
      });

      toast.success(`Company ${newActiveState ? 'activated' : 'deactivated'} successfully`);
    } catch (error) {
      // Revert on failure
      setCompanyInfo(prev => ({ ...prev, isActive: !newActiveState }));
      console.error("Failed to update status", error);
      toast.error("Failed to update company status.");
    }
  };

  const getUsageColor = (used: number, total: number) => {
    const percentage = (used / total) * 100;
    if (percentage >= 90) return 'text-warning';
    if (percentage >= 75) return 'text-primary';
    return 'text-success';
  };

  if (isLoading) {
    return <div className="flex items-center justify-center p-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>;
  }

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center gap-4">
        {id && (
          <Button variant="ghost" size="icon" onClick={() => navigate('/admin/companies')}>
            <ArrowLeft className="h-5 w-5" />
          </Button>
        )}
        <div>
          <h1 className="text-3xl font-bold text-foreground">{id ? 'Edit Company' : 'Company Profile'}</h1>
          <p className="text-muted-foreground mt-2">Manage company information and branding</p>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {/* Company Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Company Information
            </CardTitle>
            <CardDescription>
              Basic company details and branding
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="company-name">Company Name <span className="text-destructive">*</span></Label>
              <Input
                id="company-name"
                value={companyInfo.name}
                onChange={(e) => handleInputChange('name', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="industry">Industry <span className="text-destructive">*</span></Label>
              <Select value={companyInfo.industry} onValueChange={(value) => handleInputChange('industry', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Industry" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Technology">Technology</SelectItem>
                  <SelectItem value="Healthcare">Healthcare</SelectItem>
                  <SelectItem value="Finance">Finance</SelectItem>
                  <SelectItem value="Manufacturing">Manufacturing</SelectItem>
                  <SelectItem value="Retail">Retail</SelectItem>
                  <SelectItem value="Education">Education</SelectItem>
                  <SelectItem value="Other">Other</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {companyInfo.industry === 'Other' && (
              <div className="space-y-2">
                <Label htmlFor="custom-industry">Specify Industry <span className="text-destructive">*</span></Label>
                <Input
                  id="custom-industry"
                  placeholder="Enter your industry"
                  value={customIndustry}
                  onChange={(e) => setCustomIndustry(e.target.value)}
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="size">Company Size <span className="text-destructive">*</span></Label>
              <Select value={companyInfo.size} onValueChange={(value) => handleInputChange('size', value)}>
                <SelectTrigger>
                  <SelectValue placeholder="Select Size" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1-10">1-10 employees</SelectItem>
                  <SelectItem value="11-50">11-50 employees</SelectItem>
                  <SelectItem value="51-200">51-200 employees</SelectItem>
                  <SelectItem value="201-500">201-500 employees</SelectItem>
                  <SelectItem value="500+">500+ employees</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="domain">Domain <span className="text-destructive">*</span></Label>
              <Input
                id="domain"
                value={companyInfo.domain}
                onChange={(e) => handleInputChange('domain', e.target.value)}
              />
            </div>


            <div className="space-y-2">
              <Label htmlFor="description">Company Description <span className="text-destructive">*</span></Label>
              <Textarea
                id="description"
                value={companyInfo.description}
                onChange={(e) => handleInputChange('description', e.target.value)}
                rows={3}
              />
            </div>

            <div className="space-y-2">
              <Label>Company Logo</Label>
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 bg-muted rounded-lg flex items-center justify-center overflow-hidden border-2 border-border">
                  {logoPreview || companyInfo.logoUrl ? (
                    <img
                      src={logoPreview || `${API_BASE_URL_EXPORT}/${companyInfo.logoUrl}`}
                      alt="Company Logo"
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <Building2 className="h-10 w-10 text-muted-foreground" />
                  )}
                </div >
                <div className="flex flex-col gap-2">
                  <input
                    id="logo-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleLogoSelect}
                  />
                  <Button variant="outline" size="sm" onClick={handleLogoUpload}>
                    <Upload className="h-4 w-4 mr-2" />
                    {logoPreview ? 'Change Logo' : 'Upload Logo'}
                  </Button>
                  {logoFile && (
                    <span className="text-xs text-muted-foreground">{logoFile.name}</span>
                  )}
                </div>
              </div >
            </div >
          </CardContent >
        </Card >

        {/* Contact Information */}
        < Card >
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Contact Information
            </CardTitle>
            <CardDescription>
              Contact details and business address
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Removed Email/Phone/City/State/Zip defaults as they are not in Company Entity yet. 
                 Keeping Address and Website corresponding to backend. */}

            <div className="space-y-2">
              <Label htmlFor="website">Website <span className="text-destructive">*</span></Label>
              <Input
                id="website"
                type="url"
                value={companyInfo.website}
                onChange={(e) => handleInputChange('website', e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="address">Address <span className="text-destructive">*</span></Label>
              <Textarea
                id="address"
                value={companyInfo.address}
                onChange={(e) => handleInputChange('address', e.target.value)}
                rows={3}
                placeholder="Full Company Address"
              />
            </div>
          </CardContent>
        </Card >

        {/* Subscription Overview */}
        < Card className="md:col-span-2" >
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Subscription Overview</CardTitle>
                <CardDescription>
                  Current plan and usage statistics
                </CardDescription>
              </div>
              <Badge variant="secondary" className="ml-4">
                Demo Data
              </Badge>
            </div>
          </CardHeader>
          <CardContent>
            <div className="grid gap-6 md:grid-cols-3">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Current Plan</span>
                  <Badge variant="default">{subscription.plan}</Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Status</span>
                  <Badge variant="default" className="bg-success text-success-foreground">
                    {subscription.status}
                  </Badge>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Renewal Date</span>
                  <span className="text-sm">{subscription.renewalDate}</span>
                </div>
              </div>

              <div className="space-y-4">
                <h4 className="font-medium">Usage Statistics</h4>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Vacancies</span>
                    <span className={`text - sm font - medium ${getUsageColor(subscription.vacancies.used, subscription.vacancies.total)} `}>
                      {subscription.vacancies.used}/{subscription.vacancies.total}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Assessments</span>
                    <span className={`text - sm font - medium ${getUsageColor(subscription.assessments.used, subscription.assessments.total)} `}>
                      {subscription.assessments.used}/{subscription.assessments.total}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Interviews</span>
                    <span className={`text - sm font - medium ${getUsageColor(subscription.interviews.used, subscription.interviews.total)} `}>
                      {subscription.interviews.used}/{subscription.interviews.total}
                    </span>
                  </div>
                </div>
              </div>


            </div>
          </CardContent>
        </Card >
      </div >

      {/* Action Buttons */}
      <div className="flex justify-between items-center">
        <div>
          {companyInfo.isActive !== undefined && (
            <Button
              variant={companyInfo.isActive ? "destructive" : "default"}
              onClick={handleToggleActive}
              className={!companyInfo.isActive ? "bg-green-600 hover:bg-green-700" : ""}
            >
              {companyInfo.isActive ? "Deactivate Company" : "Activate Company"}
            </Button>
          )}
        </div>
        <div className="flex gap-3">
          <Button variant="outline" onClick={loadCompanyData} disabled={isSaving}>Cancel Changes</Button>
          <Button onClick={handleSave} disabled={isSaving}>
            {isSaving ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" /> Saving...</> : <><Save className="mr-2 h-4 w-4" /> Save Changes</>}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default CompanyProfile;