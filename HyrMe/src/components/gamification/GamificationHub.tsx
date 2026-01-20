import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { candidatesApi } from '@/services/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import {
    Trophy,
    Star,
    Zap,
    Target,
    Users,
    Briefcase,
    Award,
    BookOpen,
    Loader2
} from 'lucide-react';
import AchievementBadge from './AchievementBadge';
import { cn } from '@/lib/utils';

// Types
interface Achievement {
    id: string;
    name: string;
    description: string;
    icon: any; // LucideIcon type
    isUnlocked: boolean;
    xpReward: number;
}

const GamificationHub: React.FC = () => {
    const { isAuthenticated, user } = useAuth();
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({
        level: 1,
        currentXp: 0,
        nextLevelXp: 1000,
        totalBadges: 0
    });

    const [achievements, setAchievements] = useState<Achievement[]>([
        {
            id: 'profile_master',
            name: 'Profile Master',
            description: 'Complete 100% of your profile information.',
            icon: Briefcase,
            isUnlocked: false,
            xpReward: 500
        },
        {
            id: 'skill_collector',
            name: 'Skill Collector',
            description: 'Add 5 or more skills to your profile.',
            icon: BookOpen,
            isUnlocked: false,
            xpReward: 300
        },
        {
            id: 'networker',
            name: 'Verified Pro',
            description: 'Verify both your email and phone number.',
            icon: Users,
            isUnlocked: false,
            xpReward: 200
        },
        {
            id: 'early_bird',
            name: 'Early Bird',
            description: 'Join Hyrme during the beta phase.',
            icon: Zap,
            isUnlocked: true, // Auto-unlocked for now
            xpReward: 100
        },
        {
            id: 'go_getter',
            name: 'Go Getter',
            description: 'Apply to your first job.',
            icon: Target,
            isUnlocked: false,
            xpReward: 400
        },
        {
            id: 'certified',
            name: 'Certified',
            description: 'Upload a certificate or award.',
            icon: Award,
            isUnlocked: false,
            xpReward: 300
        }
    ]);

    useEffect(() => {
        const calculateGamification = async () => {
            if (!isAuthenticated) return;

            try {
                const response = await candidatesApi.getCandidateProfile();
                if (response.isSuccess && response.data) {
                    const data = response.data;

                    // Logic to unlock achievements
                    const newAchievements = achievements.map(ach => {
                        let unlocked = ach.isUnlocked;

                        if (ach.id === 'profile_master') {
                            // Basic + Email + Phone + CV + Experience + Education + Skills
                            // Using simplified check for example
                            const hasBasic = !!(data.name && data.title && data.summary && data.location);
                            unlocked = hasBasic && !!data.email && !!data.phone && !!data.hasCv &&
                                (data.experience?.length > 0) && (data.education?.length > 0) && (data.skills?.length > 0);
                        }
                        if (ach.id === 'skill_collector') {
                            unlocked = (data.skills?.length || 0) >= 5;
                        }
                        if (ach.id === 'networker') {
                            unlocked = !!data.email && !!data.phone; // Assuming verified if present in profile for now
                        }
                        if (ach.id === 'go_getter') {
                            unlocked = data.applicationCount > 0;
                        }
                        if (ach.id === 'certified') {
                            unlocked = (data.certificates?.length || 0) > 0;
                        }

                        return { ...ach, isUnlocked: unlocked };
                    });

                    // Calculate XP
                    const totalXp = newAchievements
                        .filter(a => a.isUnlocked)
                        .reduce((sum, a) => sum + a.xpReward, 0);

                    // Simplified Level Logic: Level 1 = 0-999, Level 2 = 1000-2499, Level 3 = 2500+
                    let level = 1;
                    let nextXp = 1000;

                    if (totalXp >= 1000 && totalXp < 2500) {
                        level = 2;
                        nextXp = 2500;
                    } else if (totalXp >= 2500) {
                        level = 3;
                        nextXp = 5000; // Cap or keep scaling
                    }

                    setStats({
                        level,
                        currentXp: totalXp,
                        nextLevelXp: nextXp,
                        totalBadges: newAchievements.filter(a => a.isUnlocked).length
                    });

                    setAchievements(newAchievements);
                }
            } catch (error) {
                console.error("Failed to load gamification data", error);
            } finally {
                setLoading(false);
            }
        };

        calculateGamification();
    }, [isAuthenticated]);

    if (!isAuthenticated) return null;

    if (loading) {
        return (
            <div className="flex justify-center p-8">
                <Loader2 className="animate-spin text-primary" />
            </div>
        );
    }

    const xpProgress = Math.min((stats.currentXp / stats.nextLevelXp) * 100, 100);

    return (
        <section className="max-w-7xl mx-auto px-6 pb-12">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

                {/* Level Card */}
                <Card className="bg-gradient-to-br from-primary/10 via-background to-background border-primary/20 shadow-lg">
                    <CardHeader className="pb-2">
                        <CardTitle className="flex items-center gap-2 text-xl">
                            <Trophy className="w-6 h-6 text-primary" />
                            My Level
                        </CardTitle>
                        <CardDescription>Keep improving your profile to level up!</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <div className="flex items-center justify-between mb-2">
                            <span className="text-4xl font-bold text-primary">Lvl {stats.level}</span>
                            <Badge variant="outline" className="text-xs px-2 py-1 border-primary/30 text-primary bg-primary/5">
                                {stats.currentXp} / {stats.nextLevelXp} XP
                            </Badge>
                        </div>
                        <Progress value={xpProgress} className="h-3 bg-primary/10" />
                        <p className="text-xs text-muted-foreground mt-3 text-right">
                            {stats.nextLevelXp - stats.currentXp} XP to next level
                        </p>
                    </CardContent>
                </Card>

                {/* Badges Grid */}
                <Card className="lg:col-span-2 border-border/50 bg-card/50 backdrop-blur-sm">
                    <CardHeader className="pb-2">
                        <CardTitle className="flex items-center gap-2 text-xl">
                            <Star className="w-6 h-6 text-yellow-500" />
                            Achievements
                            <Badge className="ml-2 bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20 border-yellow-500/20">
                                {stats.totalBadges} / {achievements.length} Unlocked
                            </Badge>
                        </CardTitle>
                    </CardHeader>
                    <CardContent>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-4">
                            {achievements.map((achievement) => (
                                <AchievementBadge
                                    key={achievement.id}
                                    {...achievement}
                                />
                            ))}
                        </div>
                    </CardContent>
                </Card>

            </div>
        </section>
    );
};

export default GamificationHub;
