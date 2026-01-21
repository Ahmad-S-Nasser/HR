import React from 'react';
import { LucideIcon, Lock } from 'lucide-react';
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from '@/lib/utils';

interface AchievementBadgeProps {
    name: string;
    description: string;
    icon: LucideIcon;
    isUnlocked: boolean;
    className?: string;
}

const AchievementBadge: React.FC<AchievementBadgeProps> = ({
    name,
    description,
    icon: Icon,
    isUnlocked,
    className
}) => {
    return (
        <TooltipProvider>
            <Tooltip>
                <TooltipTrigger asChild>
                    <div
                        className={cn(
                            "relative group flex flex-col items-center justify-center p-4 rounded-xl transition-all duration-300 border-2",
                            isUnlocked
                                ? "bg-gradient-to-br from-primary/10 to-primary/5 border-primary/20 shadow-lg shadow-primary/5 hover:-translate-y-1 hover:shadow-primary/20"
                                : "bg-muted/50 border-muted-foreground/10 grayscale opacity-70",
                            className
                        )}
                    >
                        <div className={cn(
                            "w-12 h-12 rounded-full flex items-center justify-center mb-3 transition-colors",
                            isUnlocked ? "bg-primary/20 text-primary" : "bg-muted text-muted-foreground"
                        )}>
                            {isUnlocked ? <Icon className="w-6 h-6" /> : <Lock className="w-5 h-5" />}
                        </div>
                        <span className={cn(
                            "text-xs font-semibold text-center leading-tight",
                            isUnlocked ? "text-foreground" : "text-muted-foreground"
                        )}>
                            {name}
                        </span>

                        {/* Glow effect for unlocked */}
                        {isUnlocked && (
                            <div className="absolute inset-0 rounded-xl bg-primary/5 blur-xl -z-10 group-hover:bg-primary/10 transition-colors" />
                        )}
                    </div>
                </TooltipTrigger>
                <TooltipContent className="max-w-[200px] text-center">
                    <p className="font-semibold mb-1">{name}</p>
                    <p className="text-xs text-muted-foreground">{description}</p>
                    {!isUnlocked && (
                        <p className="text-xs text-primary mt-1 font-medium italic">Locked</p>
                    )}
                </TooltipContent>
            </Tooltip>
        </TooltipProvider>
    );
};

export default AchievementBadge;
