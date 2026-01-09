// Frontend validation utilities for candidate profile forms

export interface ValidationResult {
    isValid: boolean;
    errors: Record<string, string>;
}

// Experience Validation
export interface ExperienceFormData {
    position: string;
    company: string;
    startDate: string;
    endDate: string;
    location: string;
    description: string;
    skills?: string[];
}

export const validateExperience = (data: ExperienceFormData): ValidationResult => {
    const errors: Record<string, string> = {};

    if (!data.position?.trim()) {
        errors.position = "Position is required";
    }

    if (!data.company?.trim()) {
        errors.company = "Company is required";
    }

    if (!data.startDate?.trim()) {
        errors.startDate = "Start date is required";
    } else if (!isValidDate(data.startDate)) {
        errors.startDate = "Start date must be a valid date";
    }

    if (!data.endDate?.trim()) {
        errors.endDate = "End date is required";
    } else if (data.endDate.toLowerCase() !== 'present' && !isValidDate(data.endDate)) {
        errors.endDate = "End date must be a valid date";
    } else if (data.endDate.toLowerCase() !== 'present' && isFutureDate(data.endDate)) {
        errors.endDate = "End date cannot be in the future";
    }

    if (data.startDate && data.endDate && data.endDate.toLowerCase() !== 'present') {
        if (isStartAfterEnd(data.startDate, data.endDate)) {
            errors.startDate = "Start date cannot be after end date";
        }
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
};

// Education Validation
export interface EducationFormData {
    institution: string;
    degree: string;
    startDate: string;
    endDate: string;
    location: string;
    gpa?: string;
}

export const validateEducation = (data: EducationFormData): ValidationResult => {
    const errors: Record<string, string> = {};

    if (!data.degree?.trim()) {
        errors.degree = "Degree is required";
    }

    if (!data.institution?.trim()) {
        errors.institution = "Institution is required";
    }

    if (!data.startDate?.trim()) {
        errors.startDate = "Start date is required";
    } else if (!isValidDate(data.startDate)) {
        errors.startDate = "Start date must be a valid date";
    }

    if (!data.endDate?.trim()) {
        errors.endDate = "End date is required";
    } else if (data.endDate.toLowerCase() !== 'present' && !isValidDate(data.endDate)) {
        errors.endDate = "End date must be a valid date";
    } else if (data.endDate.toLowerCase() !== 'present' && isFutureDate(data.endDate)) {
        errors.endDate = "End date cannot be in the future";
    }

    if (data.startDate && data.endDate && data.endDate.toLowerCase() !== 'present') {
        if (isStartAfterEnd(data.startDate, data.endDate)) {
            errors.startDate = "Start date cannot be after end date";
        }
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
};

// Skill Validation
export interface SkillFormData {
    name: string;
    level: number;
    category: string;
}

export const validateSkill = (data: SkillFormData): ValidationResult => {
    const errors: Record<string, string> = {};

    if (!data.name?.trim()) {
        errors.name = "Skill name is required";
    }

    if (data.level === undefined || data.level === null) {
        errors.level = "Skill level is required";
    } else if (data.level < 0 || data.level > 100) {
        errors.level = "Skill level cannot be more than 100%";
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
};

// Certificate Validation
export interface CertificateFormData {
    name: string;
    issuer: string;
    date: string;
    credentialId?: string;
    url?: string;
}

export const validateCertificate = (data: CertificateFormData): ValidationResult => {
    const errors: Record<string, string> = {};

    if (!data.name?.trim()) {
        errors.name = "Certificate name is required";
    }

    if (!data.issuer?.trim()) {
        errors.issuer = "Issuer is required";
    }

    if (!data.date?.trim()) {
        errors.date = "Date is required";
    } else if (!isValidDate(data.date)) {
        errors.date = "Date must be in a valid date format";
    } else if (isFutureDate(data.date)) {
        errors.date = "Date cannot be in the future";
    }

    return {
        isValid: Object.keys(errors).length === 0,
        errors
    };
};

// Utility Functions
const isValidDate = (dateString: string): boolean => {
    if (!dateString) return false;

    // Accept "Present" as valid
    if (dateString.toLowerCase() === 'present') return true;

    // Try parsing the date
    const date = new Date(dateString);
    return date instanceof Date && !isNaN(date.getTime());
};

const isFutureDate = (dateString: string): boolean => {
    if (!dateString || dateString.toLowerCase() === 'present') return false;

    const date = new Date(dateString);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    return date > today;
};

const isStartAfterEnd = (startDate: string, endDate: string): boolean => {
    if (!startDate || !endDate || endDate.toLowerCase() === 'present') return false;

    const start = new Date(startDate);
    const end = new Date(endDate);

    return start > end;
};
