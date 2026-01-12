import React from 'react';
import { Button } from '@/components/ui/button';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Download, FileDown, FileSpreadsheet, Loader2 } from 'lucide-react';
import { exportToPDF, exportToExcel } from '@/lib/exportUtils';

interface ExportButtonProps {
    title: string;
    data?: Record<string, unknown>[];
    fetchData?: () => Promise<Record<string, unknown>[]>;
    headers?: string[];
    fileName?: string;
    variant?: "outline" | "default" | "ghost";
    className?: string;
}

const ExportButton: React.FC<ExportButtonProps> = ({
    title,
    data,
    fetchData,
    headers,
    fileName = 'export',
    variant = 'outline',
    className
}) => {
    const [isExporting, setIsExporting] = React.useState(false);

    const getExportData = async () => {
        if (fetchData) {
            setIsExporting(true);
            try {
                const result = await fetchData();
                return result;
            } catch (error) {
                console.error('Export data fetch failed:', error);
                return [];
            } finally {
                setIsExporting(false);
            }
        }
        return data || [];
    };

    const handleExportPDF = async () => {
        const finalData = await getExportData();
        if (!finalData || finalData.length === 0) return;

        // If headers are not provided, use keys from first object
        const finalHeaders = headers || Object.keys(finalData[0]);
        const bodyRows = finalData.map(item =>
            finalHeaders.map(header => {
                // Handle nested objects or specific formatting if needed
                const val = (item as Record<string, unknown>)[header];
                if (typeof val === 'object' && val !== null) return JSON.stringify(val);
                return val === null || val === undefined ? '' : String(val);
            })
        );

        exportToPDF(title, finalHeaders, bodyRows, fileName);
    };

    const handleExportExcel = async () => {
        const finalData = await getExportData();
        if (!finalData || finalData.length === 0) return;
        exportToExcel(finalData, fileName);
    };

    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant={variant} className={className} disabled={isExporting}>
                    {isExporting ? (
                        <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                    ) : (
                        <Download className="h-4 w-4 mr-2" />
                    )}
                    {isExporting ? 'Preparing...' : 'Export'}
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={handleExportPDF} className="cursor-pointer">
                    <FileDown className="h-4 w-4 mr-2" />
                    Export as PDF
                </DropdownMenuItem>
                <DropdownMenuItem onClick={handleExportExcel} className="cursor-pointer">
                    <FileSpreadsheet className="h-4 w-4 mr-2" />
                    Export as Excel
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
};

export default ExportButton;
