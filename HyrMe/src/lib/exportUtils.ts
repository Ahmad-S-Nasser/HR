import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { saveAs } from 'file-saver';

export const exportToPDF = (title: string, headers: string[], data: any[][], fileName: string) => {
    try {
        console.log('Starting PDF Export...', { title, headers, rowCount: data.length });

        // Try to handle both default and named imports
        const PDF = (jsPDF as any).jsPDF || jsPDF;
        const doc = new PDF();

        if (!doc) {
            throw new Error('Failed to initialize jsPDF');
        }

        // Add title
        doc.setFontSize(18);
        doc.text(title, 14, 22);

        // Add metadata
        doc.setFontSize(11);
        doc.setTextColor(100);
        doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 30);

        // Generate table using the imported autoTable function
        autoTable(doc, {
            startY: 35,
            head: [headers],
            body: data,
            theme: 'striped',
            headStyles: { fillColor: [79, 70, 229] }, // HyrMe Primary Color
            styles: { fontSize: 9 },
            margin: { top: 35 },
        });

        console.log('Saving PDF...');
        doc.save(`${fileName}.pdf`);
        console.log('PDF Saved successfully');
    } catch (error) {
        console.error('PDF Export failed:', error);
        // Fallback or user notification could be added here if needed
    }
};

export const exportToExcel = (data: any[], fileName: string) => {
    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sheet1');
    const excelBuffer = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    const dataBlob = new Blob([excelBuffer], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8' });
    saveAs(dataBlob, `${fileName}.xlsx`);
};
