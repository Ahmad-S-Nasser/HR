import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Shield, FileText, Lock } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useLocation, useNavigate } from 'react-router-dom';

const Legal: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const searchParams = new URLSearchParams(location.search);
    const defaultTab = searchParams.get('tab') || 'privacy';
    const [activeTab, setActiveTab] = React.useState(defaultTab);

    React.useEffect(() => {
        setActiveTab(searchParams.get('tab') || 'privacy');
    }, [location.search]);

    const handleTabChange = (value: string) => {
        setActiveTab(value);
        navigate(`/legal?tab=${value}`);
    };

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Navbar />

            <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-12">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold mb-4">Legal & Privacy</h1>
                    <p className="text-xl text-muted-foreground">Transparency about how we handle your data and our terms of service.</p>
                </div>

                <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-8">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="privacy">Privacy Policy</TabsTrigger>
                        <TabsTrigger value="terms">Terms of Use</TabsTrigger>
                    </TabsList>

                    <TabsContent value="privacy">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <Shield className="w-5 h-5" />
                                    Privacy Policy
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6 prose dark:prose-invert max-w-none">
                                <p className="text-sm text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>

                                <section>
                                    <h3 className="text-lg font-semibold mb-2">1. Information We Collect</h3>
                                    <p className="text-muted-foreground">
                                        We collect information you provide directly to us, such as when you create an account, update your profile, apply for jobs, or communicate with us. This may include your name, email address, phone number, employment history, and education details.
                                    </p>
                                </section>

                                <section>
                                    <h3 className="text-lg font-semibold mb-2">2. How We Use Your Information</h3>
                                    <p className="text-muted-foreground">
                                        We use the information we collect to provide, maintain, and improve our services, including matching you with potential job opportunities, communicating with you, and analyzing usage trends.
                                    </p>
                                </section>

                                <section>
                                    <h3 className="text-lg font-semibold mb-2">3. Information Sharing</h3>
                                    <p className="text-muted-foreground">
                                        We may share your information with potential employers when you apply for jobs or if you make your profile visible. We do not sell your personal data to third parties.
                                    </p>
                                </section>

                                <section>
                                    <h3 className="text-lg font-semibold mb-2">4. Data Security</h3>
                                    <p className="text-muted-foreground">
                                        We implement reasonable security measures to protect your personal information from loss, theft, misuse, and unauthorized access.
                                    </p>
                                </section>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="terms">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <FileText className="w-5 h-5" />
                                    Terms of Use
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-6 prose dark:prose-invert max-w-none">
                                <p className="text-sm text-muted-foreground">Last updated: {new Date().toLocaleDateString()}</p>

                                <section>
                                    <h3 className="text-lg font-semibold mb-2">1. Acceptance of Terms</h3>
                                    <p className="text-muted-foreground">
                                        By accessing or using our platform, you agree to be bound by these Terms of Use and all applicable laws and regulations.
                                    </p>
                                </section>

                                <section>
                                    <h3 className="text-lg font-semibold mb-2">2. User Accounts</h3>
                                    <p className="text-muted-foreground">
                                        You are responsible for maintaining the confidentiality of your account credentials and for all activities that occur under your account.
                                    </p>
                                </section>

                                <section>
                                    <h3 className="text-lg font-semibold mb-2">3. Prohibited Conduct</h3>
                                    <p className="text-muted-foreground">
                                        You agree not to use the platform for any illegal purpose, to solicit others to perform or participate in any unlawful acts, or to harass, abuse, or harm others.
                                    </p>
                                </section>

                                <section>
                                    <h3 className="text-lg font-semibold mb-2">4. Content Ownership</h3>
                                    <p className="text-muted-foreground">
                                        You retain ownership of the content you submit to the platform. By submitting content, you grant us a license to use, display, and distribute it in connection with the service.
                                    </p>
                                </section>
                            </CardContent>
                        </Card>
                    </TabsContent>
                </Tabs>
            </main>

            <Footer />
        </div>
    );
};

export default Legal;
