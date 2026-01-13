import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { companiesApi } from '@/services/api/companiesApi';
import { CompanyDto } from '@/services/api/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Building2, Globe, MapPin, ArrowLeft } from 'lucide-react';
import Navbar from '@/components/Navbar';
import { Loader2 } from 'lucide-react';

const CompanyDetails: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [company, setCompany] = useState<CompanyDto | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        const fetchCompany = async () => {
            if (!id) return;
            try {
                setIsLoading(true);
                // Use the public API endpoint
                const result = await companiesApi.getPublicCompany(id);
                if (result.isSuccess && result.data) {
                    setCompany(result.data);
                } else {
                    setError('Failed to load company details.');
                }
            } catch (err) {
                console.error(err);
                setError('An error occurred while fetching company details.');
            } finally {
                setIsLoading(false);
            }
        };

        fetchCompany();
    }, [id]);

    if (isLoading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
        );
    }

    if (error || !company) {
        return (
            <div className="min-h-screen bg-background p-8">
                <Navbar />
                <div className="max-w-4xl mx-auto mt-8 text-center">
                    <h1 className="text-2xl font-bold text-destructive mb-4">Error</h1>
                    <p className="text-muted-foreground mb-4">{error || 'Company not found'}</p>
                    <Button onClick={() => navigate('/')}>Return Home</Button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-background">
            <Navbar />
            <main className="max-w-5xl mx-auto px-6 py-12">
                <Button variant="ghost" onClick={() => navigate(-1)} className="mb-6 pl-0 hover:bg-transparent hover:text-primary">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back
                </Button>

                <div className="grid md:grid-cols-3 gap-8">
                    {/* Sidebar / Info */}
                    <div className="md:col-span-1 space-y-6">
                        <Card>
                            <CardContent className="p-6 text-center">
                                <div className="w-32 h-32 mx-auto bg-white rounded-xl shadow-sm border border-border/50 flex items-center justify-center p-4 mb-4">
                                    {company.logoUrl ? (
                                        <img src={company.logoUrl} alt={company.name} className="w-full h-full object-contain" />
                                    ) : (
                                        <Building2 className="w-16 h-16 text-muted-foreground/30" />
                                    )}
                                </div>
                                <h1 className="text-2xl font-bold mb-2">{company.name}</h1>
                                <Badge variant="secondary" className="mb-4">{company.industry}</Badge>

                                <div className="space-y-3 text-left">
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <MapPin className="w-4 h-4" />
                                        {company.address || 'Location not specified'}
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                        <Globe className="w-4 h-4" />
                                        <a href={company.website} target="_blank" rel="noopener noreferrer" className="hover:text-primary underline-offset-4 hover:underline">
                                            {company.website || 'No website'}
                                        </a>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    </div>

                    {/* Main Content */}
                    <div className="md:col-span-2 space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle>About Company</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="leading-relaxed text-muted-foreground">
                                    {company.description || 'No description available.'}
                                </p>
                            </CardContent>
                        </Card>

                        {/* Placeholder for Open Roles (could be added later) */}
                        <Card>
                            <CardHeader>
                                <CardTitle>Open Positions</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-sm text-muted-foreground">
                                    Check back later for open positions at {company.name}.
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </main>
        </div>
    );
};

export default CompanyDetails;
