import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Users, LogOut, ArrowRight, Briefcase } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';

const AdminModuleSelection: React.FC = () => {
    const navigate = useNavigate();
    const { logout, user } = useAuth();

    const handleLogout = () => {
        logout();
        navigate('/login');
    };

    const modules = [
        {
            id: 'recruitment',
            title: 'Recruitment',
            description: 'Manage vacancies, candidates, assessments, and interviews.',
            icon: Briefcase,
            path: '/admin/dashboard',
            color: 'text-blue-600',
            bgColor: 'bg-blue-50',
            borderColor: 'hover:border-blue-200'
        },
        // Placeholders for future modules
        {
            id: 'payroll',
            title: 'Payroll',
            description: 'Manage employee salaries, taxes, and payslips.',
            icon: Users, // Placeholder icon
            path: '#',
            color: 'text-gray-400',
            bgColor: 'bg-gray-50',
            borderColor: 'border-gray-100',
            disabled: true
        },
        {
            id: 'performance',
            title: 'Performance',
            description: 'Track employee performance, goals, and reviews.',
            icon: Users, // Placeholder icon
            path: '#',
            color: 'text-gray-400',
            bgColor: 'bg-gray-50',
            borderColor: 'border-gray-100',
            disabled: true
        }
    ];

    return (
        <div className="min-h-screen bg-gray-50/50 flex flex-col">
            {/* Header */}
            <header className="bg-white border-b sticky top-0 z-10">
                <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                        <div className="p-1.5 rounded-lg bg-primary/10">
                            <img
                                src="/lovable-upload/00fdb391-732a-47d0-b1aa-cf4f4ec6c384.png"
                                alt="Hyrme Logo"
                                className="h-6 w-6 object-contain"
                            />
                        </div>
                        <span className="font-bold text-lg tracking-tight">Hyrme Admin</span>
                    </div>
                    <div className="flex items-center gap-4">
                        <span className="text-sm font-medium text-muted-foreground hidden md:inline-block">
                            {user?.name || 'Administrator'}
                        </span>
                        <Button variant="ghost" size="sm" onClick={handleLogout} className="text-muted-foreground hover:text-destructive">
                            <LogOut className="h-4 w-4 mr-2" />
                            Logout
                        </Button>
                    </div>
                </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 max-w-7xl mx-auto px-6 py-12 w-full">
                <div className="mb-10 text-center max-w-2xl mx-auto">
                    <h1 className="text-3xl font-bold text-gray-900 mb-3">Select a Module</h1>
                    <p className="text-muted-foreground">
                        Welcome to the unified admin portal. Choose a module below to get started.
                        You have access to the Recruitment module.
                    </p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {modules.map((module) => (
                        <Card
                            key={module.id}
                            className={`transition-all duration-300 border-2 cursor-pointer relative overflow-hidden group ${module.disabled ? 'opacity-60 cursor-not-allowed' : `hover:shadow-lg hover:-translate-y-1 ${module.borderColor}`}`}
                            onClick={() => !module.disabled && navigate(module.path)}
                        >
                            <CardHeader>
                                <div className={`h-12 w-12 rounded-xl ${module.bgColor} flex items-center justify-center mb-4 transition-transform group-hover:scale-110`}>
                                    <module.icon className={`h-6 w-6 ${module.color}`} />
                                </div>
                                <CardTitle className="text-xl">{module.title}</CardTitle>
                                <CardDescription className="mt-2 min-h-[40px]">{module.description}</CardDescription>
                            </CardHeader>
                            <CardContent>
                                {module.disabled ? (
                                    <div className="flex items-center text-sm font-medium text-muted-foreground">
                                        <span className="px-2.5 py-0.5 rounded-full bg-gray-100 text-xs uppercase tracking-wide">Coming Soon</span>
                                    </div>
                                ) : (
                                    <div className={`flex items-center text-sm font-medium ${module.color} opacity-0 group-hover:opacity-100 transition-opacity transform translate-x-[-10px] group-hover:translate-x-0 duration-300`}>
                                        Enter Module <ArrowRight className="h-4 w-4 ml-1" />
                                    </div>
                                )}
                            </CardContent>
                            {!module.disabled && (
                                <div className={`absolute top-0 right-0 w-24 h-24 ${module.bgColor} rounded-full -mr-12 -mt-12 opacity-50 transition-transform group-hover:scale-150`} />
                            )}
                        </Card>
                    ))}
                </div>
            </main>
        </div>
    );
};

export default AdminModuleSelection;
