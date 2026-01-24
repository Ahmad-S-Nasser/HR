
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Loader2, Building2 } from 'lucide-react';
import { companiesApi } from '@/services/api/companiesApi';
import { toast } from 'sonner';

const CompanyRegistration: React.FC = () => {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [logoFile, setLogoFile] = useState<File | null>(null);
    const [formData, setFormData] = useState({
        name: '',
        domain: '',
        industry: '',
        size: '',
        address: '',
        website: '',
        description: ''
    });

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.id]: e.target.value
        });
    };

    const handleSelectChange = (field: string, value: string) => {
        setFormData(prev => ({
            ...prev,
            [field]: value
        }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            const result = await companiesApi.createCompany({
                name: formData.name,
                domain: formData.domain,
                industry: formData.industry,
                size: formData.size,
                address: formData.address,
                website: formData.website,
                description: formData.description,
                logoFile: logoFile || undefined,
                // User is already authenticated, backend gets currentUser
            });

            if (result.isSuccess) {
                toast.success('Organization created successfully! Please select a subscription plan.', {
                    duration: 5000,
                });
                navigate('/select-plan');
            } else {
                toast.error('Failed to create company. Please try again.');
            }
        } catch (error: any) {
            console.error('Error creating company:', error);

            // Extract backend error message
            let errorMessage = error.message || 'An unexpected error occurred.';
            if (error.response?.data) {
                const backendError = error.response.data;
                if (backendError.errors && Array.isArray(backendError.errors) && backendError.errors.length > 0) {
                    errorMessage = backendError.errors.join(', ');
                } else if (backendError.title) {
                    errorMessage = backendError.title;
                }
            }

            toast.error(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-background px-4 py-8">
            <Card className="w-full max-w-lg">
                <CardHeader className="space-y-1">
                    <div className="flex items-center gap-2 mb-2">
                        <Building2 className="h-6 w-6 text-primary" />
                        <CardTitle className="text-2xl font-bold">Register Company</CardTitle>
                    </div>
                    <CardDescription>
                        Set up your organization profile to start hiring
                    </CardDescription>
                </CardHeader>
                <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Company Name *</Label>
                            <Input
                                id="name"
                                placeholder="Acme Corp"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="domain">Company Domain</Label>
                            <Input
                                id="domain"
                                placeholder="acmecorp.com"
                                value={formData.domain}
                                onChange={handleChange}
                            />
                            <p className="text-xs text-muted-foreground">Used for verifying employee emails</p>
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="logo">Company Logo</Label>
                            <Input
                                id="logo"
                                type="file"
                                accept="image/*"
                                onChange={(e) => {
                                    if (e.target.files && e.target.files[0]) {
                                        setLogoFile(e.target.files[0]);
                                    }
                                }}
                            />
                        </div>


                        <div className="grid grid-cols-2 gap-4">
                            <div className="space-y-2">
                                <Label htmlFor="industry">Industry *</Label>
                                <Select
                                    value={formData.industry}
                                    onValueChange={(val) => handleSelectChange('industry', val)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select industry" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="Technology">Technology</SelectItem>
                                        <SelectItem value="Finance">Finance</SelectItem>
                                        <SelectItem value="Healthcare">Healthcare</SelectItem>
                                        <SelectItem value="Education">Education</SelectItem>
                                        <SelectItem value="Retail">Retail</SelectItem>
                                        <SelectItem value="Manufacturing">Manufacturing</SelectItem>
                                        <SelectItem value="Other">Other</SelectItem>
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="size">Company Size *</Label>
                                <Select
                                    value={formData.size}
                                    onValueChange={(val) => handleSelectChange('size', val)}
                                >
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select size" />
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
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="website">Website *</Label>
                            <Input
                                id="website"
                                placeholder="https://acmecorp.com"
                                value={formData.website}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="address">Address *</Label>
                            <Input
                                id="address"
                                placeholder="123 Corporate Blvd, City, Country"
                                value={formData.address}
                                onChange={handleChange}
                                required
                            />
                        </div>

                        <div className="space-y-2">
                            <Label htmlFor="description">Description *</Label>
                            <textarea
                                id="description"
                                className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                placeholder="Tell us about your company..."
                                value={formData.description}
                                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                                required
                            />
                        </div>
                    </CardContent>
                    <CardFooter>
                        <Button className="w-full bg-gradient-primary" type="submit" disabled={isLoading}>
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Creating Organization...
                                </>
                            ) : (
                                'Create Organization'
                            )}
                        </Button>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
};

export default CompanyRegistration;
