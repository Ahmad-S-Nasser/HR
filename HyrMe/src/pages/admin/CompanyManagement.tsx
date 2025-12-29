import React from 'react';
import { useAuth } from '@/context/AuthContext';
import CompanyList from './CompanyList';
import CompanyProfile from './CompanyProfile';

/**
 * CompanyManagement - Role-based company management wrapper
 * 
 * Routes based on user role:
 * - Admin: Shows CompanyList with full CRUD management for all companies
 * - HR/Company: Shows CompanyProfile for their own company
 */
const CompanyManagement: React.FC = () => {
    const { hasRole } = useAuth();

    // Admin users see the company list with full CRUD operations
    if (hasRole('Admin')) {
        return <CompanyList />;
    }

    // HR and Company users see their own company profile
    return <CompanyProfile />;
};

export default CompanyManagement;
