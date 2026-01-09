export interface Country {
    code: string;
    name: string;
    flag: string;
    dialCode: string;
    regex: RegExp;
    format: string;
}

export const COUNTRIES: Country[] = [
    {
        code: 'EG',
        name: 'Egypt',
        flag: '🇪🇬',
        dialCode: '+20',
        regex: /^1[0-2,5]{1}[0-9]{8}$/, // Mobile numbers starting with 10, 11, 12, 15 (without leading 0)
        format: '10xxxxxxxxx'
    }
];

export const getCountryByDialCode = (dialCode: string): Country | undefined => {
    return COUNTRIES.find(c => c.dialCode === dialCode);
};

export const normalizePhoneNumber = (phone: string, country: Country): string => {
    if (!phone) return '';

    // Remove all non-numeric characters
    let cleaned = phone.replace(/\D/g, '');

    // Check if it already starts with the dial code (without the +)
    const dialCodeNoPlus = country.dialCode.replace('+', '');

    if (cleaned.startsWith(dialCodeNoPlus)) {
        return '+' + cleaned;
    }

    // If it starts with 0 (e.g., 010...), remove it for Egypt and potentially others
    if (country.code === 'EG' && cleaned.startsWith('0')) {
        cleaned = cleaned.substring(1);
    }

    return country.dialCode + cleaned;
};

export const validatePhoneNumber = (phone: string, country: Country): boolean => {
    // Expecting phone to be the local part (e.g. 1012345678) or full part?
    // Let's assume validation is done on the LOCAL part entered by user, 
    // OR we normalize and check. 
    // Let's validate the INPUT string (local part) to keep UI feedback consistent.

    // Remove dial code if present
    let local = phone;
    if (phone.startsWith(country.dialCode)) {
        local = phone.substring(country.dialCode.length);
    }

    // Handle leading zero for validation if user typed it
    if (country.code === 'EG' && local.startsWith('0')) {
        local = local.substring(1);
    }

    return country.regex.test(local);
};
