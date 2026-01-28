import React, { useEffect, useState } from 'react';
import { Input } from '@/components/ui/input';
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/components/ui/select';
import { COUNTRIES, Country, validatePhoneNumber, normalizePhoneNumber } from '@/lib/phone-utils';
import { cn } from '@/lib/utils';

interface PhoneInputProps {
    value?: string;
    onChange: (value: string, isValid: boolean) => void;
    className?: string;
    error?: boolean;
}

export const PhoneInput: React.FC<PhoneInputProps> = ({ value = '', onChange, className, error }) => {
    const [selectedCountry, setSelectedCountry] = useState<Country>(COUNTRIES[0]);
    const [localNumber, setLocalNumber] = useState('');

    // Initialize from value if present and when it changes
    useEffect(() => {
        if (value) {
            // Try to match existing value to a country
            const country = COUNTRIES.find(c => value.startsWith(c.dialCode));
            if (country) {
                // Only update if different to avoid cursor jumping or loops
                if (country.code !== selectedCountry.code) {
                    setSelectedCountry(country);
                }

                const newLocal = value.substring(country.dialCode.length);
                if (newLocal !== localNumber) {
                    setLocalNumber(newLocal);
                }
            } else {
                // If we have a value but no country match, try to respect it if different
                // or maybe it's just a raw number without dial code (unlikely given backend format)
            }
        }
    }, [value]);

    const handleCountryChange = (code: string) => {
        const country = COUNTRIES.find(c => c.code === code);
        if (country) {
            setSelectedCountry(country);
            // Re-validate and trigger change
            const fullNumber = normalizePhoneNumber(localNumber, country);
            const isValid = validatePhoneNumber(localNumber, country);
            onChange(fullNumber, isValid);
        }
    };

    const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const val = e.target.value;
        // Allow only numbers (and maybe spaces/dashes later, but regex is strict)
        if (!/^[0-9]*$/.test(val)) return;

        setLocalNumber(val);

        const fullNumber = normalizePhoneNumber(val, selectedCountry);
        const isValid = validatePhoneNumber(val, selectedCountry);
        onChange(fullNumber, isValid);
    };

    return (
        <div className={cn("flex gap-2", className)}>
            <Select
                value={selectedCountry.code}
                onValueChange={handleCountryChange}
            >
                <SelectTrigger className="w-[110px]">
                    <div className="flex items-center gap-2">
                        <span className="text-xl leading-none">{selectedCountry.flag}</span>
                        <span className="text-sm font-medium text-muted-foreground">{selectedCountry.dialCode}</span>
                    </div>
                </SelectTrigger>
                <SelectContent>
                    {COUNTRIES.map((country) => (
                        <SelectItem key={country.code} value={country.code}>
                            <div className="flex items-center gap-2">
                                <span className="text-lg">{country.flag}</span>
                                <span>{country.name}</span>
                                <span className="text-muted-foreground ml-auto">{country.dialCode}</span>
                            </div>
                        </SelectItem>
                    ))}
                </SelectContent>
            </Select>
            <Input
                type="tel"
                placeholder={selectedCountry.format}
                value={localNumber}
                onChange={handleNumberChange}
                className={cn("flex-1", error && "border-destructive focus-visible:ring-destructive")}
            />
        </div>
    );
};
