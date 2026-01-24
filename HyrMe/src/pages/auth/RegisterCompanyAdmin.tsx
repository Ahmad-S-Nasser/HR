
import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Loader2, Building2 } from 'lucide-react';
import { authApi } from '@/services/api/authApi';
import { toast } from 'sonner';
import { PhoneInput } from '@/components/ui/phone-input';
import { validatePhoneNumber, COUNTRIES } from '@/lib/phone-utils';

const RegisterCompanyAdmin: React.FC = () => {
    const navigate = useNavigate();
    const [isLoading, setIsLoading] = useState(false);
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        phoneNumber: '',
        confirmPassword: ''
    });
    const [phoneError, setPhoneError] = useState('');

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.id]: e.target.value
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        if (formData.password !== formData.confirmPassword) {
            toast.error("Passwords do not match");
            return;
        }

        if (phoneError) {
            toast.error("Please enter a valid phone number");
            return;
        }

        // Final validation for phone presence and format
        if (!formData.phoneNumber) {
            toast.error("Phone number is required");
            return;
        }
        // Optional: strict check before submit
        const country = COUNTRIES.find(c => formData.phoneNumber.startsWith(c.dialCode));
        if (country && !validatePhoneNumber(formData.phoneNumber, country)) {
            toast.error(`Invalid phone number format for ${country.name}`);
            return;
        }


        setIsLoading(true);

        try {
            const result = await authApi.registerCompanyAdmin({
                name: formData.name,
                email: formData.email,
                password: formData.password,
                phoneNumber: formData.phoneNumber
            });

            if (result.isSuccess) {
                toast.success('Account created successfully! Please log in to complete your company profile.', {
                    duration: 5000,
                });
                navigate('/login');
            } else {
                toast.error('Registration failed. Please try again.');
            }
        } catch (error: any) {
            console.error('Error registering company admin:', error);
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
            <Card className="w-full max-w-md">
                <CardHeader className="space-y-1">
                    <div className="flex items-center gap-2 mb-2">
                        <Building2 className="h-6 w-6 text-primary" />
                        <CardTitle className="text-2xl font-bold">Employer Registration</CardTitle>
                    </div>
                    <CardDescription>
                        Create an account to verify your business and start hiring
                    </CardDescription>
                </CardHeader>
                <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="name">Full Name</Label>
                            <Input
                                id="name"
                                placeholder="John Doe"
                                value={formData.name}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="email">Work Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="john@company.com"
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="phoneNumber">Phone Number</Label>
                            <PhoneInput
                                value={formData.phoneNumber}
                                onChange={(value, isValid) => {
                                    setFormData(prev => ({ ...prev, phoneNumber: value }));
                                    setPhoneError(isValid ? '' : 'Invalid phone number');
                                }}
                                error={!!phoneError}
                            />
                            {phoneError && <p className="text-xs text-destructive mt-1">{phoneError}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                                minLength={6}
                            />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="confirmPassword">Confirm Password</Label>
                            <Input
                                id="confirmPassword"
                                type="password"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </CardContent>
                    <CardFooter className="flex flex-col gap-4">
                        <Button className="w-full bg-gradient-primary" type="submit" disabled={isLoading}>
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Creating Account...
                                </>
                            ) : (
                                'Create Account'
                            )}
                        </Button>
                        <p className="text-sm text-center text-muted-foreground">
                            Already have an account?{' '}
                            <Link to="/login" className="text-primary hover:underline">
                                Sign in
                            </Link>
                        </p>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
};

export default RegisterCompanyAdmin;
