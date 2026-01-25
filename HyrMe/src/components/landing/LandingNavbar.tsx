import React from 'react';
import { Button } from '@/components/ui/button';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/context/AuthContext';

const LandingNavbar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { isAuthenticated, user, logout } = useAuth();

    return (
        <nav className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-md border-b">
            <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
                <div className="flex items-center gap-2 font-bold text-2xl text-primary cursor-pointer" onClick={() => {
                    if (location.pathname === '/') {
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                    } else {
                        navigate('/');
                        window.scrollTo(0, 0);
                    }
                }}>
                    <span className="text-3xl">HireMeAI</span>
                </div>

                <div className="hidden md:flex items-center gap-8 text-sm font-medium">
                    <a href="#features" className="hover:text-primary transition-colors">Features</a>
                    <a href="#use-cases" className="hover:text-primary transition-colors">Use Cases</a>
                    <a href="#pricing" className="hover:text-primary transition-colors">Pricing</a>
                    <a href="#contact" className="hover:text-primary transition-colors">Contact</a>
                </div>

                <div className="flex items-center gap-4">
                    {isAuthenticated ? (
                        <>
                            <Button variant="ghost" onClick={() => navigate('/dashboard')} className="font-medium">
                                {user?.name || 'Dashboard'}
                            </Button>
                            <Button
                                variant="outline"
                                onClick={() => { logout(); navigate('/'); }}
                                className="border-primary/20 hover:bg-primary/5 text-primary"
                            >
                                Logout
                            </Button>
                        </>
                    ) : (
                        <>
                            <Button variant="ghost" onClick={() => navigate('/login')}>
                                Log In
                            </Button>
                            <Button onClick={() => navigate('/register-company-admin')} className="bg-gradient-primary text-white hover:opacity-90 transition-opacity">
                                Get Started
                            </Button>
                        </>
                    )}
                </div>
            </div>
        </nav>
    );
};

export default LandingNavbar;
