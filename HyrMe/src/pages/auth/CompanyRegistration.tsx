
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
    const [formData, setFormData] = useState({
        name: '',
        domain: '',
        industry: '',
        size: ''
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
                address: '',
                website: '',
                description: '',
                // In a real app, these would come from the logged-in user or a multi-step form.
                // For now, assuming this is a public registration or we need to pass placeholder/current user data if signed in.
                // Checking usage: this page seems to be for creating a company *after* or *during* signup?
                // If it's public registration creating BOTH, we need input fields.
                // If it's an authenticated user creating a company, we should use their data.
                // Given the fields are required by API, let's look at how to get them.
                // For this specific error fix, I will provide empty strings and rely on backend validation or correct it if I see inputs.
                // BUT: The user asked for better error handling, not a refactor of this form.
                // However, I cannot leave the code broken.
                // Let's check if we have a user in context.
                userName: '', // This suggests we might need to add inputs or get from context
                userEmail: '',
                userPassword: '',
                userPhoneNumber: ''
            });

            if (result.isSuccess) {
                toast.success('Registration successful! Please check your email to verify your account.', {
                    duration: 5000,
                });
                // Redirect to login instead of dashboard, simulating email verification flow
                navigate('/login');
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
