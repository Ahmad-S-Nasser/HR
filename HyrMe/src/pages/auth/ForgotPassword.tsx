import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Loader2, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { authApi } from '@/services/api/authApi';
import { toast } from 'sonner';

const ForgotPassword: React.FC = () => {
    const navigate = useNavigate();
    const [step, setStep] = useState<1 | 2>(1);
    const [isLoading, setIsLoading] = useState(false);

    // Step 1 Data
    const [email, setEmail] = useState('');

    // Step 2 Data
    const [code, setCode] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');

    const handleSendCode = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!email) return;

        setIsLoading(true);
        try {
            const response = await authApi.forgotPassword({ email });
            if (response.isSuccess) {
                setStep(2);
                toast.success('If an account exists, a reset code has been sent.');
            } else {
                toast.error(response.errors?.[0] || 'Failed to send reset code.');
            }
        } catch (error) {
            toast.error('An error occurred. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    const handleResetPassword = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!code || !password || !confirmPassword) {
            toast.error('Please fill in all fields.');
            return;
        }

        if (password !== confirmPassword) {
            toast.error('Passwords do not match.');
            return;
        }

        setIsLoading(true);
        try {
            const response = await authApi.confirmForgotPassword({
                email,
                token: code,
                password
            });

            if (response.isSuccess) {
                toast.success('Password reset successfully! Redirecting to login...');
                setTimeout(() => {
                    navigate('/login');
                }, 2000);
            } else {
                if (response.errorCode === 'Expired') {
                    toast.error('The reset code has expired. Please request a new one.');
                } else if (response.errorCode === 'UserNotFound') {
                    toast.error('User not found.');
                } else {
                    toast.error(response.errors?.[0] || 'Failed to reset password.');
                }
            }
        } catch (error) {
            toast.error('An error occurred. Please try again.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-background px-4">
            <Card className="w-full max-w-md">
                <CardHeader className="space-y-1">
                    <div className="flex items-center gap-2 mb-2">
                        <Link to="/login" className="text-muted-foreground hover:text-primary transition-colors">
                            <ArrowLeft className="w-4 h-4" />
                        </Link>
                        <CardTitle className="text-2xl font-bold">
                            {step === 1 ? 'Forgot Password' : 'Reset Password'}
                        </CardTitle>
                    </div>
                    <CardDescription>
                        {step === 1
                            ? 'Enter your email address to receive a reset code.'
                            : 'Enter the code sent to your email and your new password.'}
                    </CardDescription>
                </CardHeader>

                {step === 1 ? (
                    <form onSubmit={handleSendCode}>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label htmlFor="email">Email Address</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="m@example.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                    autoFocus
                                />
                            </div>
                        </CardContent>
                        <CardFooter>
                            <Button className="w-full bg-gradient-primary" type="submit" disabled={isLoading}>
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Sending Code...
                                    </>
                                ) : (
                                    'Send Reset Code'
                                )}
                            </Button>
                        </CardFooter>
                    </form>
                ) : (
                    <form onSubmit={handleResetPassword}>
                        <CardContent className="space-y-4">
                            <div className="bg-green-50/50 dark:bg-green-900/10 border border-green-200 dark:border-green-800 rounded-lg p-3 flex items-center gap-3 text-sm text-green-700 dark:text-green-300 mb-4">
                                <CheckCircle2 className="w-4 h-4 shrink-0" />
                                <span>If an account exists, code sent to <strong>{email}</strong></span>
                            </div>

                            <div className="space-y-2">
                                <Label htmlFor="code">Reset Code</Label>
                                <Input
                                    id="code"
                                    type="text"
                                    placeholder="Enter code"
                                    value={code}
                                    onChange={(e) => setCode(e.target.value)}
                                    required
                                    autoFocus
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="password">New Password</Label>
                                <Input
                                    id="password"
                                    type="password"
                                    placeholder="Enter new password"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="confirmPassword">Confirm Password</Label>
                                <Input
                                    id="confirmPassword"
                                    type="password"
                                    placeholder="Confirm new password"
                                    value={confirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </CardContent>
                        <CardFooter className="flex flex-col gap-3">
                            <Button className="w-full bg-gradient-primary" type="submit" disabled={isLoading}>
                                {isLoading ? (
                                    <>
                                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                        Resetting Password...
                                    </>
                                ) : (
                                    'Reset Password'
                                )}
                            </Button>
                            <Button
                                variant="ghost"
                                type="button"
                                className="w-full"
                                onClick={() => navigate('/login')}
                                disabled={isLoading}
                            >
                                Back to Login
                            </Button>
                        </CardFooter>
                    </form>
                )}
            </Card>
        </div>
    );
};

export default ForgotPassword;
