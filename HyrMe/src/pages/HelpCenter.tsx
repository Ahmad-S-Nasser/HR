import React from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { HelpCircle, MessageSquare, Mail, Phone, ExternalLink, Shield, User, Briefcase, Smartphone, ChevronRight, ChevronLeft } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useLocation, useNavigate } from 'react-router-dom';

const HelpCenter: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const searchParams = new URLSearchParams(location.search);
    const view = searchParams.get('tab') || 'hub';
    const [searchQuery, setSearchQuery] = React.useState('');

    const categories = [
        {
            id: 'account',
            title: 'Account & Security',
            description: 'Manage your password, email, and security settings.',
            icon: <Shield className="w-8 h-8 text-blue-500" />
        },
        {
            id: 'applications',
            title: 'Job Applications',
            description: 'Track your applications, interviews, and assessments.',
            icon: <Briefcase className="w-8 h-8 text-green-500" />
        },
        {
            id: 'profile',
            title: 'Profile & Resume',
            description: 'How to optimize your profile and upload documents.',
            icon: <User className="w-8 h-8 text-purple-500" />
        },
        {
            id: 'technical',
            title: 'Technical Issues',
            description: 'Troubleshoot common problems with the platform.',
            icon: <Smartphone className="w-8 h-8 text-orange-500" />
        }
    ];

    const faqs = [
        {
            question: "How do I reset my password?",
            answer: "You can reset your password by clicking on the 'Forgot Password' link on the login page. Follow the instructions sent to your email."
        },
        {
            question: "How can I update my profile?",
            answer: "Go to your Profile page by clicking on your avatar in the top right corner. From there, you can edit your personal information, experience, and education."
        },
        {
            question: "Is my data secure?",
            answer: "Yes, we take data security very seriously. All your personal information is encrypted and stored securely. We do not share your data with third parties without your consent."
        },
        {
            question: "How do I apply for a job?",
            answer: "Browse the 'Find Jobs' section, click on a job listing that interests you, and click the 'Apply Now' button. You can review your application before submitting."
        },
        {
            question: "Can I delete my account?",
            answer: "Yes, you can delete your account from the Settings page. Please note that this action is permanent and cannot be undone."
        }
    ];

    const filteredFaqs = faqs.filter(faq =>
        faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
        faq.answer.toLowerCase().includes(searchQuery.toLowerCase())
    );

    const renderHub = () => (
        <div className="space-y-12">
            <div className="grid gap-6 md:grid-cols-2">
                {categories.map((cat) => (
                    <Card key={cat.id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => navigate(`/help?tab=faq&category=${cat.id}`)}>
                        <CardHeader className="flex flex-row items-center gap-4">
                            <div className="p-3 rounded-2xl bg-muted">
                                {cat.icon}
                            </div>
                            <div>
                                <CardTitle className="text-xl">{cat.title}</CardTitle>
                                <CardDescription>{cat.description}</CardDescription>
                            </div>
                        </CardHeader>
                    </Card>
                ))}
            </div>

            <div className="space-y-6">
                <h2 className="text-2xl font-bold">Popular Questions</h2>
                <div className="grid gap-4">
                    {faqs.slice(0, 3).map((faq, i) => (
                        <div key={i} className="p-4 rounded-xl border bg-card hover:bg-muted/50 transition-colors cursor-pointer" onClick={() => navigate('/help?tab=faq')}>
                            <p className="font-medium flex items-center justify-between">
                                {faq.question}
                                <ChevronRight className="w-4 h-4 text-muted-foreground" />
                            </p>
                        </div>
                    ))}
                </div>
                <Button variant="ghost" className="text-primary p-0 h-auto font-semibold hover:bg-transparent" onClick={() => navigate('/help?tab=faq')}>
                    View all FAQs
                    <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
            </div>

            <Card className="bg-primary text-primary-foreground border-none overflow-hidden relative">
                <div className="absolute right-0 top-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl" />
                <CardHeader>
                    <CardTitle className="text-2xl">Still need help?</CardTitle>
                    <CardDescription className="text-primary-foreground/90 text-lg">
                        Our support team is available 24/7 to assist you with any questions.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    <Button variant="secondary" size="lg" onClick={() => navigate('/help?tab=contact')}>
                        Contact Support
                    </Button>
                </CardContent>
            </Card>
        </div>
    );

    const renderFaq = () => (
        <div className="space-y-8">
            <Button variant="ghost" className="mb-4" onClick={() => navigate('/help')}>
                <ChevronLeft className="w-4 h-4 mr-1" />
                Back to Hub
            </Button>
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-2xl">
                        <HelpCircle className="w-6 h-6" />
                        Frequently Asked Questions
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    <Accordion type="single" collapsible className="w-full">
                        {filteredFaqs.length > 0 ? (
                            filteredFaqs.map((faq, index) => (
                                <AccordionItem key={index} value={`item-${index}`}>
                                    <AccordionTrigger className="text-left text-lg hover:no-underline">{faq.question}</AccordionTrigger>
                                    <AccordionContent className="text-muted-foreground text-base">
                                        {faq.answer}
                                    </AccordionContent>
                                </AccordionItem>
                            ))
                        ) : (
                            <div className="py-12 text-center text-muted-foreground">
                                No questions found matching "{searchQuery}"
                            </div>
                        )}
                    </Accordion>
                </CardContent>
            </Card>
        </div>
    );

    const renderContact = () => (
        <div className="space-y-8">
            <Button variant="ghost" className="mb-4" onClick={() => navigate('/help')}>
                <ChevronLeft className="w-4 h-4 mr-1" />
                Back to Hub
            </Button>
            <div className="grid gap-6 md:grid-cols-3">
                <Card className="md:col-span-2">
                    <CardHeader>
                        <CardTitle className="flex items-center gap-2 text-2xl">
                            <MessageSquare className="w-6 h-6" />
                            Send us a message
                        </CardTitle>
                        <CardDescription>
                            We typically respond within 24 hours.
                        </CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
                            <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-2">
                                    <Label htmlFor="subject">Subject</Label>
                                    <Input id="subject" placeholder="What is this regarding?" />
                                </div>
                                <div className="space-y-2">
                                    <Label htmlFor="category">Inquiry Type</Label>
                                    <Input id="category" placeholder="General support" />
                                </div>
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="message">Message</Label>
                                <Textarea
                                    id="message"
                                    placeholder="Describe your issue in detail..."
                                    className="min-h-[200px]"
                                />
                            </div>
                            <Button className="w-full h-12 text-lg">Send Message</Button>
                        </form>
                    </CardContent>
                </Card>

                <div className="space-y-6">
                    <Card>
                        <CardHeader>
                            <CardTitle className="text-xl">Contact Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                                    <Mail className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="font-semibold">Email Support</p>
                                    <a href="mailto:support@hyrme.com" className="text-sm text-primary hover:underline">
                                        support@hyrme.com
                                    </a>
                                </div>
                            </div>

                            <div className="flex items-center gap-4">
                                <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary">
                                    <Phone className="w-6 h-6" />
                                </div>
                                <div>
                                    <p className="font-semibold">Phone Support</p>
                                    <p className="text-sm">+1 (555) 123-4567</p>
                                    <p className="text-xs text-muted-foreground mt-1">Mon-Fri, 9am-5pm EST</p>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="bg-gradient-hero text-primary-foreground border-none">
                        <CardHeader>
                            <CardTitle className="flex items-center gap-2">
                                <MessageSquare className="w-5 h-5" />
                                Live Chat
                            </CardTitle>
                            <CardDescription className="text-primary-foreground/80">
                                Fastest way to get help.
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Button variant="secondary" className="w-full">
                                Start Chat
                                <ExternalLink className="ml-2 w-4 h-4" />
                            </Button>
                        </CardContent>
                    </Card>
                </div>
            </div>
        </div>
    );

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Navbar />

            <main className="flex-1 max-w-5xl mx-auto w-full px-6 py-12">
                <div className="text-center mb-16 space-y-6">
                    <h1 className="text-5xl font-bold tracking-tight">How can we help?</h1>
                    <div className="max-w-2xl mx-auto relative group">
                        <HelpCircle className="absolute left-4 top-1/2 -translate-y-1/2 w-6 h-6 text-muted-foreground group-focus-within:text-primary transition-colors" />
                        <Input
                            className="h-14 pl-12 pr-4 text-lg rounded-2xl border-2 focus-visible:ring-0 focus-visible:border-primary transition-all shadow-lg shadow-primary/5"
                            placeholder="Search for articles or topics..."
                            value={searchQuery}
                            onChange={(e) => {
                                setSearchQuery(e.target.value);
                                if (view === 'hub' && e.target.value.length > 0) {
                                    handleTabChange('faq');
                                }
                            }}
                        />
                    </div>
                </div>

                <div className="mb-12">
                    {view === 'hub' && renderHub()}
                    {view === 'faq' && renderFaq()}
                    {view === 'contact' && renderContact()}
                </div>
            </main>

            <Footer />
        </div>
    );

    function handleTabChange(value: string) {
        navigate(`/help?tab=${value}`);
    }
};

export default HelpCenter;
