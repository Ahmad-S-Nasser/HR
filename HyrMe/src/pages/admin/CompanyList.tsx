import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { companiesApi } from '@/services/api/companiesApi';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { toast } from 'sonner';
import { Plus } from 'lucide-react';

interface Company {
    id: string;
    name: string;
    domain: string;
    industry: string;
    size: string;
    createdDate: string;
}

const CompanyList = () => {
    const navigate = useNavigate();
    const [companies, setCompanies] = useState<Company[]>([]);
    const [isLoading, setIsLoading] = useState(true);
    const [pageNumber, setPageNumber] = useState(1);
    const [pageSize] = useState(10);
    const [hasMore, setHasMore] = useState(false);

    const fetchCompanies = async () => {
        try {
            setIsLoading(true);
            const response = await companiesApi.getCompanies(pageNumber, pageSize);
            if (response.isSuccess && response.data) {
                setCompanies(response.data.items);
                setHasMore(response.data.hasNextPage);
            } else {
                toast.error('Failed to load companies');
            }
        } catch (error) {
            console.error('Error fetching companies:', error);
            toast.error('Error fetching companies');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchCompanies();
    }, [pageNumber]);

    const handleDelete = async (id: string) => {
        if (!window.confirm('Are you sure you want to delete this company?')) return;

        try {
            const result = await companiesApi.deleteCompany(id);
            if (result.isSuccess) {
                toast.success('Company deleted successfully');
                fetchCompanies();
            } else {
                toast.error('Failed to delete company');
            }
        } catch (error) {
            console.error('Error deleting company:', error);
            toast.error('Error deleting company');
        }
    };

    return (
        <div className="container mx-auto py-10">
            <div className="flex justify-between items-center mb-6">
                <h1 className="text-3xl font-bold">Company Management</h1>
                <Button onClick={() => navigate('/admin/company-profile/create')}>
                    <Plus className="h-4 w-4 mr-2" />
                    Create Company
                </Button>
            </div>
            <div className="rounded-md border">
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Name</TableHead>
                            <TableHead>Domain</TableHead>
                            <TableHead>Industry</TableHead>
                            <TableHead>Size</TableHead>
                            <TableHead>Created Date</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {isLoading ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center h-24">
                                    Loading...
                                </TableCell>
                            </TableRow>
                        ) : companies.length === 0 ? (
                            <TableRow>
                                <TableCell colSpan={6} className="text-center h-24">
                                    No companies found.
                                </TableCell>
                            </TableRow>
                        ) : (
                            companies.map((company) => (
                                <TableRow key={company.id}>
                                    <TableCell className="font-medium">{company.name}</TableCell>
                                    <TableCell>{company.domain}</TableCell>
                                    <TableCell>{company.industry}</TableCell>
                                    <TableCell>{company.size}</TableCell>
                                    <TableCell>{new Date(company.createdDate).toLocaleDateString()}</TableCell>
                                    <TableCell className="text-right">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="mr-2"
                                            onClick={() => navigate(`/admin/company-profile/${company.id}`)}
                                        >
                                            Edit
                                        </Button>
                                        <Button
                                            variant="destructive"
                                            size="sm"
                                            onClick={() => handleDelete(company.id)}
                                        >
                                            Delete
                                        </Button>
                                    </TableCell>
                                </TableRow>
                            ))
                        )}
                    </TableBody>
                </Table>
            </div>

            {(pageNumber > 1 || hasMore) && (
                <div className="flex justify-between mt-4">
                    <Button
                        variant="outline"
                        onClick={() => setPageNumber(pageNumber - 1)}
                        disabled={pageNumber === 1}
                    >
                        Previous
                    </Button>
                    <span className="flex items-center">Page {pageNumber}</span>
                    <Button
                        variant="outline"
                        onClick={() => setPageNumber(pageNumber + 1)}
                        disabled={!hasMore}
                    >
                        Next
                    </Button>
                </div>
            )}
        </div>
    );
};

export default CompanyList;
