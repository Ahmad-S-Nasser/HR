import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Building2, MapPin, User, ArrowLeft, Save } from 'lucide-react';
import { companiesApi } from '@/services/api/companiesApi';
import { API_BASE_URL_EXPORT } from '@/services/api/apiClient';
import { toast } from 'sonner';
import { isValidEmail, isValidPhone, cn } from '@/lib/utils';

const CompanyCreate: React.FC = () => {
    const navigate = useNavigate();
    const [isSaving, setIsSaving] = useState(false);
    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [logoPreview, setLogoPreview] = useState<string>('');

    const [companyData, setCompanyData] = useState({
        // Company Information
        name: '',
        industry: '',
        size: '',
        domain: '',
        description: '',
        logoUrl: '',
        // Contact Information
        website: '',
        address: '',
        // Admin User Information
        userName: '',
        userEmail: '',
        userPassword: '',
        userPhoneNumber: ''
    });
    const [validationErrors, setValidationErrors] = useState<{ userEmail?: string; userPhoneNumber?: string }>({});

    const handleInputChange = (field: string, value: string) => {
        setCompanyData(prev => ({ ...prev, [field]: value }));
    };

    const handleLogoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setLogoFile(file);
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

    const handleSave = async () => {
        // Validate required fields
        if (!companyData.name || !companyData.userEmail || !companyData.userPassword) {
            toast.error('Company name, user email, and password are required');
            return;
        }

        const errors: { userEmail?: string; userPhoneNumber?: string } = {};
        if (!isValidEmail(companyData.userEmail)) {
            errors.userEmail = "Please enter a valid email address.";
        }
        if (companyData.userPhoneNumber && !isValidPhone(companyData.userPhoneNumber)) {
            errors.userPhoneNumber = "Please enter a valid phone number.";
        }

        if (Object.keys(errors).length > 0) {
            setValidationErrors(errors);
            toast.error('Please fix the invalid fields before saving.');
            return;
        }
        setValidationErrors({});

        try {
            setIsSaving(true);

            const result = await companiesApi.createCompany({
                ...companyData,
                logoFile: logoFile || undefined
            });

            if (result.isSuccess) {
                toast.success('Company and admin user created successfully');
                navigate('/admin/company-profile');
            } else {
                toast.error(result.errors?.join(', ') || 'Failed to create company');
            }
        } catch (error) {
            console.error('Failed to create company', error);
            toast.error('Failed to create company');
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="p-6 space-y-6">
            <div className="flex items-center gap-4">
                <Button variant="ghost" size="icon" onClick={() => navigate('/admin/company-profile')}>
                    <ArrowLeft className="h-5 w-5" />
                </Button>
                <div>
                    <h1 className="text-3xl font-bold text-foreground">Create New Company</h1>
                    <p className="text-muted-foreground mt-2">Set up a new company and admin user account</p>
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
                            <Label htmlFor="company-name">Company Name *</Label>
                            <Input
                                id="company-name"
                                value={companyData.name}
                                onChange={(e) => handleInputChange('name', e.target.value)}
                                placeholder="Enter company name"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="industry">Industry</Label>
                            <Select value={companyData.industry} onValueChange={(value) => handleInputChange('industry', value)}>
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

                        <div className="space-y-2">
                            <Label htmlFor="size">Company Size</Label>
                            <Select value={companyData.size} onValueChange={(value) => handleInputChange('size', value)}>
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
                            <Label htmlFor="domain">Domain</Label>
                            <Input
                                id="domain"
                                value={companyData.domain}
                                onChange={(e) => handleInputChange('domain', e.target.value)}
                                placeholder="e.g., technology"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Company Description</Label>
                            <Textarea
                                id="description"
                                value={companyData.description}
                                onChange={(e) => handleInputChange('description', e.target.value)}
                                rows={3}
                                placeholder="Brief company description"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label>Company Logo</Label>
                            <div className="flex items-center gap-4">
                                <div className="w-20 h-20 bg-muted rounded-lg flex items-center justify-center overflow-hidden border-2 border-border">
                                    {logoPreview ? (
                                        <img
                                            src={logoPreview}
                                            alt="Company Logo"
                                            className="w-full h-full object-contain"
                                        />
                                    ) : (
                                        <Building2 className="h-10 w-10 text-muted-foreground" />
                                    )}
                                </div>
                                <div className="flex flex-col gap-2">
                                    <input
                                        id="logo-upload"
                                        type="file"
                                        accept="image/*"
                                        className="hidden"
                                        onChange={handleLogoSelect}
                                    />
                                    <Button variant="outline" size="sm" onClick={handleLogoUpload} type="button">
                                        <Building2 className="h-4 w-4 mr-2" />
                                        {logoPreview ? 'Change Logo' : 'Upload Logo'}
                                    </Button>
                                    {logoFile && (
                                        <span className="text-xs text-muted-foreground">{logoFile.name}</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                {/* Contact Information */}
                <Card>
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
                        <div className="space-y-2">
                            <Label htmlFor="website">Website</Label>
                            <Input
                                id="website"
                                type="url"
                                value={companyData.website}
                                onChange={(e) => handleInputChange('website', e.target.value)}
                                placeholder="https://example.com"
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="address">Address</Label>
                            <Textarea
                                id="address"
                                value={companyData.address}
                                onChange={(e) => handleInputChange('address', e.target.value)}
                                rows={3}
                                placeholder="Full Company Address"
                            />
                        </div>
                    </CardContent>
                </Card>

                {/* Admin User Information */}
                <Card className="md:col-span-2">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2">
                            <User className="h-5 w-5" />
                            Company Admin User
                        </CardTitle>
                        <CardDescription>
                            Create the initial admin user for this company (HR role)
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="grid gap-4 md:grid-cols-2">
                            <div className="space-y-2">
                                <Label htmlFor="userName">Name</Label>
                                <Input
                                    id="userName"
                                    value={companyData.userName}
                                    onChange={(e) => handleInputChange('userName', e.target.value)}
                                    placeholder="Admin name"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="userEmail">Email *</Label>
                                <Input
                                    id="userEmail"
                                    type="email"
                                    className={cn(validationErrors.userEmail && "border-destructive focus-visible:ring-destructive")}
                                    value={companyData.userEmail}
                                    onChange={(e) => {
                                        handleInputChange('userEmail', e.target.value);
                                        if (validationErrors.userEmail) setValidationErrors(prev => ({ ...prev, userEmail: undefined }));
                                    }}
                                    placeholder="admin@company.com"
                                />
                                {validationErrors.userEmail && <p className="text-xs text-destructive mt-1">{validationErrors.userEmail}</p>}
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="userPassword">Password *</Label>
                                <Input
                                    id="userPassword"
                                    type="password"
                                    value={companyData.userPassword}
                                    onChange={(e) => handleInputChange('userPassword', e.target.value)}
                                    placeholder="Minimum 6 characters"
                                />
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="userPhoneNumber">Phone Number</Label>
                                <Input
                                    id="userPhoneNumber"
                                    className={cn(validationErrors.userPhoneNumber && "border-destructive focus-visible:ring-destructive")}
                                    value={companyData.userPhoneNumber}
                                    onChange={(e) => {
                                        handleInputChange('userPhoneNumber', e.target.value);
                                        if (validationErrors.userPhoneNumber) setValidationErrors(prev => ({ ...prev, userPhoneNumber: undefined }));
                                    }}
                                    placeholder="+1234567890"
                                />
                                {validationErrors.userPhoneNumber && <p className="text-xs text-destructive mt-1">{validationErrors.userPhoneNumber}</p>}
                            </div>
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Action Buttons */}
            <div className="flex justify-end gap-4">
                <Button variant="outline" onClick={() => navigate('/admin/company-profile')}>
                    Cancel
                </Button>
                <Button onClick={handleSave} disabled={isSaving}>
                    <Save className="h-4 w-4 mr-2" />
                    {isSaving ? 'Creating...' : 'Create Company'}
                </Button>
            </div>
        </div>
    );
};

export default CompanyCreate;
