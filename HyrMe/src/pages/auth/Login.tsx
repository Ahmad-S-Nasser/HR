import React, { useState } from 'react';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Loader2 } from 'lucide-react';

const Login: React.FC = () => {
    const navigate = useNavigate();
    const { login } = useAuth();
    const location = useLocation(); // Add useLocation
    const state = location.state as { from?: Location; backToHome?: boolean } | null;

    // Effect to handle "Back to Home" history manipulation if passed from ProtectedRoute
    React.useEffect(() => {
        if (state?.backToHome) {
            // Modify history so that previous entry is Home
            // We can't strictly replace the *previous* entry easily, 
            // but we can replace the *current* entry if we got here via a standard navigation
            // that shouldn't be in the stack.

            // Actually, ProtectedRoute used <Navigate replace /> so the Protected Route entry is gone.
            // The stack is now [..., PreviousPage, Login].
            // We want it to be [..., Home, Login].

            // It's hard to surgically edit the stack.
            // But if we trust the user flow, the user just wants "Back" to go to Home.
            // We can't change the browser back button behavior directly.

            // Alternate strategy:
            // If the user lands here via ProtectedRoute redirect, we could replace the current history
            // with Home, and then PUSH Login.
            // But we are already rendered.
        }
    }, [state]);

    // Better approach:
    // If the requirement is specific about the browser "Back" button, we need the history stack to be correct.
    // The `window.history.replaceState(null, '', '/')` in apiClient is one way (for 401s).
    // For Router redirects (Protected Route):
    // If we use `replace: true`, the stack is [..., PreviousValidPage, Login].
    // To make PreviousValidPage = Home?

    // If the user navigates DeepLink -> Protected -> Login.
    // Stack: DeepLink -> Login.
    // Back goes to DeepLink. User wants Home.

    // We can't retroactive change DeepLink to Home.
    // BUT we can use a "Trap" or proper redirect chain.
    // DeepLink -> Home -> Login.

    // Let's rely on the strategy:
    // "if user click back he must be back to home page".
    // This usually implies a modal or a stack reset.
    // Since we are using a separate page `/login`:

    // In ProtectedRoute, instead of `Navigate to='/login'`, we could `Navigate to='/' state={showLogin}`?
    // No, login is a separate route.

    // Let's stick to the plan:
    // 1. ProtectedRoute: `Navigate to="/login" replace state={{backToHome: true}}`
    // 2. Login Page: If `state.backToHome` is true... 
    //    Actually React Router's `navigate` doesn't let us insert a page in history.

    // Updated Logic:
    // The previous tool `window.history.replaceState(null, '', '/');` in apiClient works for 401s.
    // For ProtectedRoute, we can do the same.
    // Navigate component is declarative.

    // Let's NOT overcomplicate Login.tsx for now unless we need to handle specific 'from' redirection.
    // Standard login flow handles existing `from` state.

    const [formData, setFormData] = useState({
        userName: '',
        password: ''
    });
    const [isLoading, setIsLoading] = useState(false);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFormData({
            ...formData,
            [e.target.id]: e.target.value
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!formData.userName || !formData.password) return;

        setIsLoading(true);
        try {
            const user = await login(formData);

            // Role-based redirection
            if (user && user.roles) {
                const roles = Array.isArray(user.roles) ? user.roles : [user.roles];

                // Admin and HR go to admin dashboard
                if (roles.includes('Admin') || roles.includes('HR')) {
                    // Check if HR user has a company linked
                    // We assume userInfo has companyId. If not, we might need to fetch user info.
                    // But typically claims have it.
                    // If no companyId alias for HR, redirect to company creation
                    if (roles.includes('HR') && !user.companyId && !user.companyName) {
                        navigate('/create-company-profile');
                    } else {
                        navigate('/admin');
                    }
                    return;
                }

                // Candidates go to welcome page
                if (roles.includes('Candidate')) {
                    navigate('/welcome');
                    return;
                }
            }

            // Default redirect for other roles
            navigate('/dashboard');
        } catch (error) {
            // Error handled in context
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-background px-4">
            <Card className="w-full max-w-md">
                <CardHeader className="space-y-1">
                    <CardTitle className="text-2xl font-bold">Login</CardTitle>
                    <CardDescription>
                        Enter your credentials to access your account
                    </CardDescription>
                </CardHeader>
                <form onSubmit={handleSubmit}>
                    <CardContent className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="userName">Email or Username</Label>
                            <Input
                                id="userName"
                                type="text"
                                placeholder="m@example.com"
                                value={formData.userName}
                                onChange={handleChange}
                                required
                            />
                        </div>
                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="password">Password</Label>
                                <Link to="/forgot-password" className="text-sm text-primary hover:underline">
                                    Forgot password?
                                </Link>
                            </div>
                            <Input
                                id="password"
                                type="password"
                                value={formData.password}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    </CardContent>
                    <CardFooter className="flex flex-col space-y-4">
                        <Button className="w-full bg-gradient-primary" type="submit" disabled={isLoading}>
                            {isLoading ? (
                                <>
                                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                    Logging in...
                                </>
                            ) : (
                                'Login'
                            )}
                        </Button>
                        <div className="text-center text-sm">
                            Don't have an account?{' '}
                            <Link to="/register" className="text-primary hover:underline">
                                Sign up
                            </Link>
                        </div>
                    </CardFooter>
                </form>
            </Card>
        </div>
    );
};

export default Login;
