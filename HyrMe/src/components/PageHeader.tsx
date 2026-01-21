import React from 'react';
import { Button } from '@/components/ui/button';
import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useAuth } from '@/context/AuthContext';

interface PageHeaderProps {
    title: string;
    description?: string;
    children?: React.ReactNode;
    showBackButton?: boolean;
    backPath?: string;
    className?: string;
    backgroundImageUrl?: string;
    breadcrumbs?: { label: string; href: string }[];
}

const PageHeader: React.FC<PageHeaderProps> = ({
    title,
    description,
    children,
    showBackButton = false,
    backPath = '-1',
    className,
    backgroundImageUrl,
    breadcrumbs
}) => {
    const navigate = useNavigate();

    const handleBack = () => {
        if (backPath === '-1') {
            navigate(-1);
        } else {
            navigate(backPath);
        }
    };

    return (
        <div
            className={cn(
                "relative bg-gradient-hero border-b border-border/50 overflow-hidden",
                className
            )}
        >
            {/* Decorative background elements similar to WelcomeHeader */}
            <div className="absolute top-0 right-0 w-1/3 h-full bg-primary/5 blur-3xl rounded-full translate-x-1/2 -translate-y-1/2 pointer-events-none" />
            <div className="absolute bottom-0 left-0 w-1/4 h-full bg-secondary/5 blur-3xl rounded-full -translate-x-1/2 translate-y-1/2 pointer-events-none" />

            {backgroundImageUrl && (
                <div
                    className="absolute inset-0 z-0 opacity-10 bg-cover bg-center"
                    style={{ backgroundImage: `url(${backgroundImageUrl})` }}
                />
            )}

            <div className="relative z-10 max-w-7xl mx-auto px-6 py-12">
                <div className="flex flex-col gap-6">
                    {showBackButton && (
                        <Button
                            variant="ghost"
                            className="w-fit text-primary-foreground/90 hover:text-white hover:bg-white/10 h-8 px-2 -ml-2 font-medium transition-all"
                            onClick={handleBack}
                        >
                            <ChevronLeft className="w-4 h-4 mr-1" />
                            Back
                        </Button>
                    )}

                    <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
                        <div className="space-y-4 max-w-2xl">
                            {breadcrumbs && (
                                <nav className="flex items-center text-sm text-primary-foreground/60 mb-2">
                                    {breadcrumbs.map((crumb, index) => (
                                        <React.Fragment key={crumb.href}>
                                            {index > 0 && <span className="mx-2">/</span>}
                                            <span
                                                className={cn("hover:text-white cursor-pointer transition-colors", index === breadcrumbs.length - 1 && "text-white font-medium pointer-events-none")}
                                                onClick={() => index !== breadcrumbs.length - 1 && navigate(crumb.href)}
                                            >
                                                {crumb.label}
                                            </span>
                                        </React.Fragment>
                                    ))}
                                </nav>
                            )}
                            <h1 className="text-3xl md:text-4xl font-bold text-white tracking-tight leading-tight">
                                {title}
                            </h1>
                            {description && (
                                <p className="text-lg text-primary-foreground/80 leading-relaxed">
                                    {description}
                                </p>
                            )}
                        </div>

                        {children && (
                            <div className="flex items-center gap-3">
                                {children}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default PageHeader;
