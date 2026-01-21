import React, { ReactNode } from 'react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

interface ApplicantLayoutProps {
    children: ReactNode;
}

const ApplicantLayout: React.FC<ApplicantLayoutProps> = ({ children }) => {
    return (
        <div className="min-h-screen bg-background flex flex-col">
            <Navbar />
            <div className="flex-1">
                {children}
            </div>
            <Footer />
        </div>
    );
};

export default ApplicantLayout;
