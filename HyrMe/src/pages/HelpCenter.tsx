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
import { HelpCircle, MessageSquare, Mail, Phone, ExternalLink } from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { useLocation, useNavigate } from 'react-router-dom';

const HelpCenter: React.FC = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const searchParams = new URLSearchParams(location.search);
    const defaultTab = searchParams.get('tab') || 'faq';
    const [activeTab, setActiveTab] = React.useState(defaultTab);

    React.useEffect(() => {
        setActiveTab(searchParams.get('tab') || 'faq');
    }, [location.search]);

    const handleTabChange = (value: string) => {
        setActiveTab(value);
        navigate(`/help?tab=${value}`);
    };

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

    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Navbar />

            <main className="flex-1 max-w-4xl mx-auto w-full px-6 py-12">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold mb-4">How can we help you?</h1>
                    <p className="text-xl text-muted-foreground">Find answers to common questions or get in touch with our team.</p>
                </div>

                <Tabs value={activeTab} onValueChange={handleTabChange} className="space-y-8">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="faq">Frequently Asked Questions</TabsTrigger>
                        <TabsTrigger value="contact">Contact Support</TabsTrigger>
                    </TabsList>

                    <TabsContent value="faq">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-2">
                                    <HelpCircle className="w-5 h-5" />
                                    Common Questions
                                </CardTitle>
                                <CardDescription>
                                    Quick answers to the most frequently asked questions.
                                </CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Accordion type="single" collapsible className="w-full">
                                    {faqs.map((faq, index) => (
                                        <AccordionItem key={index} value={`item-${index}`}>
                                            <AccordionTrigger>{faq.question}</AccordionTrigger>
                                            <AccordionContent>
                                                {faq.answer}
                                            </AccordionContent>
                                        </AccordionItem>
                                    ))}
                                </Accordion>
                            </CardContent>
                        </Card>
                    </TabsContent>

                    <TabsContent value="contact">
                        <div className="grid gap-6 md:grid-cols-2">
                            <Card>
                                <CardHeader>
                                    <CardTitle className="flex items-center gap-2">
                                        <MessageSquare className="w-5 h-5" />
                                        Send us a message
                                    </CardTitle>
                                    <CardDescription>
                                        We usually respond within 24 hours.
                                    </CardDescription>
                                </CardHeader>
                                <CardContent>
                                    <form className="space-y-4" onSubmit={(e) => e.preventDefault()}>
                                        <div className="space-y-2">
                                            <Label htmlFor="subject">Subject</Label>
                                            <Input id="subject" placeholder="What is this regarding?" />
                                        </div>
                                        <div className="space-y-2">
                                            <Label htmlFor="message">Message</Label>
                                            <Textarea
                                                id="message"
                                                placeholder="Describe your issue in detail..."
                                                className="min-h-[150px]"
                                            />
                                        </div>
                                        <Button className="w-full">Send Message</Button>
                                    </form>
                                </CardContent>
                            </Card>

                            <div className="space-y-6">
                                <Card>
                                    <CardHeader>
                                        <CardTitle className="text-lg">Other ways to connect</CardTitle>
                                    </CardHeader>
                                    <CardContent className="space-y-4">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                                <Mail className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <p className="font-medium">Email Support</p>
                                                <a href="mailto:support@hyrme.com" className="text-sm text-muted-foreground hover:underline">
                                                    support@hyrme.com
                                                </a>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center text-primary">
                                                <Phone className="w-5 h-5" />
                                            </div>
                                            <div>
                                                <p className="font-medium">Phone Support</p>
                                                <p className="text-sm text-muted-foreground">+1 (555) 123-4567</p>
                                                <p className="text-xs text-muted-foreground">Mon-Fri, 9am-5pm EST</p>
                                            </div>
                                        </div>
                                    </CardContent>
                                </Card>

                                <Card className="bg-gradient-primary text-primary-foreground border-none">
                                    <CardHeader>
                                        <CardTitle>Live Chat</CardTitle>
                                        <CardDescription className="text-primary-foreground/90">
                                            Chat with a support agent in real-time.
                                        </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                        <Button variant="secondary" className="w-full">
                                            Start Live Chat
                                            <ExternalLink className="ml-2 w-4 h-4" />
                                        </Button>
                                    </CardContent>
                                </Card>
                            </div>
                        </div>
                    </TabsContent>
                </Tabs>
            </main>

            <Footer />
        </div>
    );
};

export default HelpCenter;
