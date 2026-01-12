import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';
import { isValidEmail, cn } from '@/lib/utils';
import { PhoneInput } from '@/components/ui/phone-input';
import { validatePhoneNumber, COUNTRIES } from '@/lib/phone-utils';

const Register: React.FC = () => {
    const navigate = useNavigate();
    const { register } = useAuth();
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: '',
        phoneNumber: ''
    });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    const [validationErrors, setValidationErrors] = useState<{ email?: string; phoneNumber?: string }>({});

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.id]: e.target.value
        });
        if (validationErrors[e.target.id as keyof typeof validationErrors]) {
            setValidationErrors(prev => ({ ...prev, [e.target.id]: undefined }));
        }
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');

        if (formData.password !== formData.confirmPassword) {
            setError('Passwords do not match');
            return;
        }

        const vErrors: { email?: string; phoneNumber?: string } = {};
        if (!isValidEmail(formData.email)) {
            vErrors.email = "Please enter a valid email address.";
        }
        if (formData.phoneNumber) {
            const country = COUNTRIES.find((c) => formData.phoneNumber.startsWith(c.dialCode));
            if (country) {
                if (!validatePhoneNumber(formData.phoneNumber, country)) {
                    vErrors.phoneNumber = `Invalid ${country.name} phone number format.`;
                }
            } else {
                vErrors.phoneNumber = "Please enter a valid phone number.";
            }
        }

        if (Object.keys(vErrors).length > 0) {
            setValidationErrors(vErrors);
            return;
        }
        setValidationErrors({});

        setIsLoading(true);
        try {
            const user = await register({
                email: formData.email,
                password: formData.password,
                name: formData.name,
                phoneNumber: formData.phoneNumber,
                // Default role is handled by backend or we can pass it here
                // roles: ['Candidate'] 
            });

            // Role-based redirection
            if (user && user.roles) {
                const roles = Array.isArray(user.roles) ? user.roles : [user.roles];
                if (roles.includes('Admin') || roles.includes('HR')) {
                    navigate('/admin');
                    return;
                }
            }

            navigate('/dashboard');
        } catch (error) {
            // Error handled in context
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-background px-4 py-8">
            <Card className="w-full max-w-md">
                <CardHeader className="space-y-1">
                    <CardTitle className="text-2xl font-bold">Create an account</CardTitle>
                    <CardDescription>
                        Enter your information to create your account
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
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                type="email"
                                placeholder="m@example.com"
                                className={cn(validationErrors.email && "border-destructive focus-visible:ring-destructive")}
                                value={formData.email}
                                onChange={handleChange}
                                required
                            />
                            {validationErrors.email && <p className="text-xs text-destructive mt-1">{validationErrors.email}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="phoneNumber">Phone Number</Label>
                            <PhoneInput
                                value={formData.phoneNumber}
                                onChange={(value, isValid) => {
                                    setFormData(prev => ({ ...prev, phoneNumber: value }));
                                    if (!isValid && value) {
                                        // We can optionally set a specific error immediately or wait for submit
                                        // For now, let's clear the error if it becomes valid or user is typing
                                        if (validationErrors.phoneNumber) {
                                            setValidationErrors(prev => ({ ...prev, phoneNumber: undefined }));
                                        }
                                    }
                                    // Store validity to check on submit? 
                                    // Actually, we should probably validate the final value using the utility on submit
                                    // or trust the 'isValid' flag if we store it.
                                    // For simplicity in this refactor, let's just update the value.
                                    // The existing submit validation calls 'isValidPhone' which we will need to update or replace.
                                }}
                                error={!!validationErrors.phoneNumber}
                            />
                            {validationErrors.phoneNumber && <p className="text-xs text-destructive mt-1">{validationErrors.phoneNumber}</p>}
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="password">Password</Label>
                            <Input
                                id="password"
                                type="password"
                                value={formData.password}
                                onChange={handleChange}
                                required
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
                        {error && <p className="text-sm text-destructive">{error}</p>}
                    </CardContent>
                    <CardFooter className="flex flex-col space-y-4">
                        <Button className="w-full bg-gradient-primary" type="submit" disabled={isLoading}>
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Creating account...
                                </>
                            ) : (
                                'Create Account'
                            )}
                        </Button>
                        <div className="text-center text-sm">
                            Already have an account?{' '}
                            <Link to="/login" className="text-primary hover:underline">
                                Login
                            </Link>
                        </div>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
};

export default Register;
