import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ApplicantLayout from '@/layouts/ApplicantLayout';
import PageHeader from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { Building2, Globe, MapPin, Users, Briefcase, ArrowLeft, Mail, Phone, Calendar, ArrowRight } from 'lucide-react';
import { companiesApi } from '@/services/api/companiesApi';
import { CompanyDto, JobListVM, FilterType, FilterOperator } from '@/services/api/types';
import { jobsApi } from '@/services/api/jobsApi';

const CompanyProfile: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const navigate = useNavigate();
    const [company, setCompany] = useState<CompanyDto | null>(null);
    const [jobs, setJobs] = useState<JobListVM[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            if (!id) return;
            try {
                // Fetch company details
                // Note: using getPublicCompanies to find the specific one since getCompanyById might be protected or not exist in public API yet
                // Ideally this would be a direct getById call
                const response = await companiesApi.getPublicCompanies(1, 100);
                const foundCompany = response.data?.items?.find((c: CompanyDto) => c.id === id);

                if (foundCompany) {
                    setCompany(foundCompany);
                    // Fetch active jobs for this company
                    const jobsResponse = await jobsApi.getJobs({
                        pageNumber: 1,
                        pageSize: 100,
                        publishedOnly: true,
                        filters: [
                            {
                                propertyName: "CompanyId",
                                values: [id],
                                type: FilterType.Equals,
                                operator: FilterOperator.And
                            }
                        ]
                    });

                    if (jobsResponse.data && jobsResponse.data.items) {
                        setJobs(jobsResponse.data.items);
                    }
                }
            } catch (error) {
                console.error("Failed to fetch company details", error);
            } finally {
                setLoading(false);
            }
        };
        fetchData();
    }, [id]);

    if (loading) {
        return (
            <ApplicantLayout>
                <div className="container mx-auto px-4 py-8 space-y-8">
                    <Skeleton className="h-64 w-full rounded-2xl" />
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                        <div className="lg:col-span-2 space-y-6">
                            <Skeleton className="h-40 w-full" />
                            <Skeleton className="h-96 w-full" />
                        </div>
                        <div className="space-y-6">
                            <Skeleton className="h-64 w-full" />
                        </div>
                    </div>
                </div>
            </ApplicantLayout>
        );
    }

    if (!company) {
        return (
            <ApplicantLayout>
                <div className="container mx-auto px-4 py-16 text-center">
                    <h2 className="text-2xl font-bold mb-4">Company Not Found</h2>
                    <p className="text-muted-foreground mb-8">The company you are looking for does not exist or has been removed.</p>
                    <Button onClick={() => navigate('/companies')}>Back to Companies</Button>
                </div>
            </ApplicantLayout>
        );
    }

    return (
        <ApplicantLayout>
            <PageHeader
                title={company.name}
                description={company.industry}
                breadcrumbs={[
                    { label: 'Home', href: '/welcome' },
                    { label: 'Companies', href: '/companies' },
                    { label: company.name, href: `/company/${id}` }
                ]}
            />

            <div className="container mx-auto px-4 py-8 -mt-8 relative z-10">
                <Card className="border-none shadow-lg mb-8 overflow-hidden">
                    <div className="h-32 bg-gradient-to-r from-primary/10 to-secondary/10"></div>
                    <CardContent className="pt-0 relative">
                        <div className="flex flex-col sm:flex-row items-start sm:items-end gap-6 -mt-12 mb-6 px-4">
                            <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-2xl bg-white shadow-md border-4 border-white flex items-center justify-center p-2">
                                {company.logoUrl ? (
                                    <img src={company.logoUrl} alt={company.name} className="w-full h-full object-contain rounded-xl" />
                                ) : (
                                    <Building2 className="w-10 h-10 text-muted-foreground/50" />
                                )}
                            </div>
                            <div className="flex-1 pb-2">
                                <h1 className="text-2xl sm:text-3xl font-bold">{company.name}</h1>
                                <div className="flex flex-wrap items-center gap-3 mt-2 text-muted-foreground">
                                    <span className="flex items-center gap-1.5 text-sm">
                                        <MapPin className="w-4 h-4" />
                                        {company.address || 'Headquarters'}
                                    </span>
                                    <span className="hidden sm:inline text-border">|</span>
                                    <span className="flex items-center gap-1.5 text-sm">
                                        <Users className="w-4 h-4" />
                                        {company.size} employees
                                    </span>
                                    <span className="hidden sm:inline text-border">|</span>
                                    <span className="flex items-center gap-1.5 text-sm">
                                        <Globe className="w-4 h-4" />
                                        {company.domain || company.website || 'No website'}
                                    </span>
                                </div>
                            </div>
                            <div className="pb-2">
                                <Button onClick={() => document.getElementById('jobs-section')?.scrollIntoView({ behavior: 'smooth' })}>
                                    View Open Positions
                                </Button>
                            </div>
                        </div>
                    </CardContent>
                </Card>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-8">
                        <section>
                            <h2 className="text-xl font-bold mb-4">About Us</h2>
                            <div className="prose prose-slate max-w-none text-muted-foreground">
                                <p>{company.description || "We are a leading company in the industry committed to innovation and excellence."}</p>
                            </div>
                        </section>

                        <Separator />

                        <section id="jobs-section">
                            <div className="flex items-center justify-between mb-6">
                                <h2 className="text-xl font-bold">Open Positions</h2>
                                <Badge variant="secondary">{jobs.length} Active</Badge>
                            </div>

                            {jobs.length > 0 ? (
                                <div className="space-y-4">
                                    {jobs.map((job) => (
                                        <Card key={job.id} className="hover:border-primary/50 transition-colors cursor-pointer" onClick={() => navigate(`/job/${job.id}`)}>
                                            <CardContent className="p-6">
                                                <div className="flex flex-col sm:flex-row justify-between gap-4">
                                                    <div>
                                                        <h3 className="font-semibold text-lg group-hover:text-primary transition-colors">{job.title}</h3>
                                                        <div className="flex flex-wrap gap-2 mt-2">
                                                            <Badge variant="outline" className="font-normal">
                                                                {job.jobType ? (typeof job.jobType === 'string' ? job.jobType : 'Full Time') : 'Full Time'}
                                                            </Badge>
                                                            <Badge variant="secondary" className="font-normal">{job.location || 'Remote'}</Badge>
                                                        </div>
                                                    </div>
                                                    <div className="flex flex-col items-end justify-between min-w-[100px]">
                                                        <span className="text-xs text-muted-foreground">
                                                            {job.createdDate ? `Posted ${new Date(job.createdDate).toLocaleDateString()}` : 'Recently posted'}
                                                        </span>
                                                        <Button variant="ghost" size="sm" className="mt-2 text-primary hover:text-primary hover:bg-primary/5 px-0 sm:px-3">
                                                            Apply Now <ArrowRight className="w-4 h-4 ml-1" />
                                                        </Button>
                                                    </div>
                                                </div>
                                            </CardContent>
                                        </Card>
                                    ))}
                                </div>
                            ) : (
                                <div className="bg-muted/30 rounded-xl p-8 text-center">
                                    <Briefcase className="w-10 h-10 text-muted-foreground mx-auto mb-3" />
                                    <h3 className="font-medium mb-1">No Open Positions</h3>
                                    <p className="text-sm text-muted-foreground">There are currently no open positions listed for this company.</p>
                                </div>
                            )}
                        </section>
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        <Card>
                            <CardHeader>
                                <CardTitle className="text-lg">Company Info</CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <div className="flex items-start gap-3">
                                    <Building2 className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-sm font-medium">Industry</p>
                                        <p className="text-sm text-muted-foreground">{company.industry}</p>
                                    </div>
                                </div>
                                <Separator />
                                <div className="flex items-start gap-3">
                                    <Users className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-sm font-medium">Company Size</p>
                                        <p className="text-sm text-muted-foreground">{company.size}</p>
                                    </div>
                                </div>
                                <Separator />
                                <div className="flex items-start gap-3">
                                    <MapPin className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-sm font-medium">Headquarters</p>
                                        <p className="text-sm text-muted-foreground">{company.address || 'Not specified'}</p>
                                    </div>
                                </div>
                                <Separator />
                                <div className="flex items-start gap-3">
                                    <Calendar className="w-5 h-5 text-muted-foreground shrink-0 mt-0.5" />
                                    <div>
                                        <p className="text-sm font-medium">Founded</p>
                                        <p className="text-sm text-muted-foreground">{company.foundedYear || 'Not specified'}</p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>

                        <Card className="bg-primary/5 border-primary/10">
                            <CardContent className="p-6">
                                <h3 className="font-semibold mb-2">Contact Us</h3>
                                <div className="space-y-3">
                                    {/* {company.email && (
                                        <a href={`mailto:${company.email}`} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                                            <Mail className="w-4 h-4" />
                                            {company.email}
                                        </a>
                                    )}
                                    {company.phone && (
                                        <a href={`tel:${company.phone}`} className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors">
                                            <Phone className="w-4 h-4" />
                                            {company.phone}
                                        </a>
                                    )} */}
                                    {(company.domain || company.website) && (
                                        <a
                                            href={(company.domain || company.website || '').startsWith('http') ? (company.domain || company.website) : `https://${company.domain || company.website}`}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="flex items-center gap-2 text-sm text-muted-foreground hover:text-primary transition-colors"
                                        >
                                            <Globe className="w-4 h-4" />
                                            Visit Website
                                        </a>
                                    )}
                                </div>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </div>
        </ApplicantLayout>
    );
};

export default CompanyProfile;
