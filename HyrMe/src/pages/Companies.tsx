import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import ApplicantLayout from '@/layouts/ApplicantLayout';
import PageHeader from '@/components/PageHeader';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Building2, MapPin, Globe, Users, Search, Briefcase, ArrowRight } from 'lucide-react';
import { companiesApi } from '@/services/api/companiesApi';
import { CompanyDto } from '@/services/api/types';
import { Skeleton } from '@/components/ui/skeleton';

const Companies: React.FC = () => {
    const navigate = useNavigate();
    const [companies, setCompanies] = useState<CompanyDto[]>([]);
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');

    useEffect(() => {
        const fetchCompanies = async () => {
            try {
                // Fetching a larger page size to simulate "all companies" for now
                // In a real app, we'd implement proper server-side pagination/search
                const response = await companiesApi.getPublicCompanies(1, 100);
                if (response.data && response.data.items) {
                    setCompanies(response.data.items);
                }
            } catch (error) {
                console.error("Failed to fetch companies", error);
            } finally {
                setLoading(false);
            }
        };
        fetchCompanies();
    }, []);

    const filteredCompanies = companies.filter(company =>
        company.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        company.industry.toLowerCase().includes(searchQuery.toLowerCase())
    );

    return (
        <ApplicantLayout>
            <PageHeader
                title="Explore Companies"
                description="Discover top employers and find your perfect workplace match."
                breadcrumbs={[
                    { label: 'Home', href: '/welcome' },
                    { label: 'Companies', href: '/companies' } // Self reference
                ]}
            />

            <div className="container mx-auto px-4 py-8">
                {/* Search & Filter */}
                <div className="max-w-2xl mx-auto mb-10 relative">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                        <Input
                            placeholder="Search companies by name or industry..."
                            className="pl-10 py-6 text-lg shadow-sm"
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                        />
                    </div>
                </div>

                {/* Companies Grid */}
                {loading ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3, 4, 5, 6].map((i) => (
                            <Card key={i} className="h-[300px]">
                                <CardHeader className="space-y-2">
                                    <Skeleton className="h-12 w-12 rounded-lg" />
                                    <Skeleton className="h-6 w-3/4" />
                                    <Skeleton className="h-4 w-1/2" />
                                </CardHeader>
                                <CardContent>
                                    <Skeleton className="h-20 w-full" />
                                </CardContent>
                            </Card>
                        ))}
                    </div>
                ) : filteredCompanies.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredCompanies.map((company) => (
                            <Card
                                key={company.id}
                                className="group hover:shadow-lg transition-all duration-300 border-border/50 hover:border-primary/20 flex flex-col"
                            >
                                <CardHeader className="flex flex-row items-start gap-4 pb-2">
                                    <div className="w-16 h-16 rounded-xl bg-white shadow-sm border border-border/50 flex items-center justify-center p-2 shrink-0 group-hover:scale-105 transition-transform">
                                        {company.logoUrl ? (
                                            <img src={company.logoUrl} alt={company.name} className="w-full h-full object-contain rounded-lg" />
                                        ) : (
                                            <Building2 className="w-8 h-8 text-muted-foreground/50" />
                                        )}
                                    </div>
                                    <div className="flex-1 min-w-0">
                                        <CardTitle className="text-xl font-bold truncate">{company.name}</CardTitle>
                                        <div className="flex flex-wrap gap-2 mt-2">
                                            <Badge variant="secondary" className="font-normal text-xs">
                                                {company.industry}
                                            </Badge>
                                            <Badge variant="outline" className="font-normal text-xs">
                                                {company.size}
                                            </Badge>
                                        </div>
                                    </div>
                                </CardHeader>

                                <CardContent className="flex-1 py-4">
                                    <p className="text-sm text-muted-foreground line-clamp-3 leading-relaxed">
                                        {company.description || "No description available."}
                                    </p>

                                    <div className="grid grid-cols-2 gap-4 mt-6">
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <Users className="w-4 h-4 shrink-0 text-primary/70" />
                                            <span className="truncate">{company.size} employees</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-sm text-muted-foreground">
                                            <Globe className="w-4 h-4 shrink-0 text-primary/70" />
                                            <span className="truncate">{company.website || 'No website'}</span>
                                        </div>
                                    </div>
                                </CardContent>

                                <CardFooter className="pt-2 pb-6">
                                    <Button
                                        className="w-full group-hover:bg-primary group-hover:text-primary-foreground transition-colors"
                                        variant="outline"
                                        onClick={() => navigate(`/company/${company.id}`)}
                                    >
                                        View Profile
                                        <ArrowRight className="w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" />
                                    </Button>
                                </CardFooter>
                            </Card>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <div className="bg-muted/30 rounded-full w-20 h-20 flex items-center justify-center mx-auto mb-4">
                            <Building2 className="w-10 h-10 text-muted-foreground" />
                        </div>
                        <h3 className="text-xl font-semibold mb-2">No companies found</h3>
                        <p className="text-muted-foreground max-w-md mx-auto">
                            We couldn't find any companies matching "{searchQuery}". Try adjusting your search terms.
                        </p>
                    </div>
                )}
            </div>
        </ApplicantLayout>
    );
};

export default Companies;
