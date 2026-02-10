import React, { useState } from 'react';
import { Check, ChevronsUpDown, Globe, MapPin } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import {
    Command,
    CommandEmpty,
    CommandGroup,
    CommandInput,
    CommandItem,
    CommandList,
    CommandSeparator,
} from '@/components/ui/command';
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from '@/components/ui/popover';
import { countries } from '@/data/locationData';

interface LocationPickerProps {
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    showAllOption?: boolean;
    showRemoteOption?: boolean;
    className?: string;
    triggerClassName?: string;
}

const LocationPicker: React.FC<LocationPickerProps> = ({
    value,
    onChange,
    placeholder = 'Select location...',
    showAllOption = false,
    showRemoteOption = true,
    className,
    triggerClassName,
}) => {
    const [open, setOpen] = useState(false);
    const [search, setSearch] = useState('');

    // Find the display label for the current value
    const getDisplayLabel = () => {
        if (!value || value === 'all') return '';
        if (value === 'remote' || value === 'Remote') return '🌐 Remote';

        // Search through countries/cities
        for (const country of countries) {
            for (const city of country.cities) {
                if (city.value === value || city.name.toLowerCase() === value.toLowerCase()) {
                    return `${country.flag} ${city.name}`;
                }
            }
            // Check if value matches country name
            if (country.name.toLowerCase() === value.toLowerCase()) {
                return `${country.flag} ${country.name}`;
            }
        }

        // Fallback: show value as-is (for legacy data)
        return value;
    };

    const handleSelect = (selectedValue: string) => {
        onChange(selectedValue);
        setOpen(false);
        setSearch('');
    };

    // Filter countries/cities based on search
    const filteredCountries = countries
        .map((country) => {
            const countryMatches = country.name.toLowerCase().includes(search.toLowerCase());
            const filteredCities = country.cities.filter((city) =>
                city.name.toLowerCase().includes(search.toLowerCase()) ||
                city.value.toLowerCase().includes(search.toLowerCase()) ||
                countryMatches
            );

            if (filteredCities.length > 0) {
                return { ...country, cities: filteredCities };
            }
            return null;
        })
        .filter(Boolean) as typeof countries;

    const displayLabel = getDisplayLabel();

    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    role="combobox"
                    aria-expanded={open}
                    className={cn(
                        'w-full justify-between font-normal',
                        !displayLabel && 'text-muted-foreground',
                        triggerClassName
                    )}
                >
                    <span className="flex items-center gap-2 truncate">
                        {!displayLabel && <MapPin className="h-4 w-4 shrink-0 opacity-50" />}
                        {displayLabel || placeholder}
                    </span>
                    <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
                </Button>
            </PopoverTrigger>
            <PopoverContent className={cn('w-[320px] p-0', className)} align="start">
                <Command shouldFilter={false}>
                    <CommandInput
                        placeholder="Search country or city..."
                        value={search}
                        onValueChange={setSearch}
                    />
                    <CommandList>
                        <CommandEmpty>No location found.</CommandEmpty>

                        {/* Special options */}
                        {(showAllOption || showRemoteOption) && !search && (
                            <>
                                <CommandGroup>
                                    {showRemoteOption && (
                                        <CommandItem
                                            value="remote"
                                            onSelect={() => handleSelect('remote')}
                                            className="flex items-center gap-2"
                                        >
                                            <Globe className="h-4 w-4 text-emerald-500" />
                                            <span className="font-medium">Remote</span>
                                            {(value === 'remote' || value === 'Remote') && (
                                                <Check className="ml-auto h-4 w-4 text-primary" />
                                            )}
                                        </CommandItem>
                                    )}
                                    {showAllOption && (
                                        <CommandItem
                                            value="all"
                                            onSelect={() => handleSelect('all')}
                                            className="flex items-center gap-2"
                                        >
                                            <MapPin className="h-4 w-4 text-blue-500" />
                                            <span className="font-medium">All Locations</span>
                                            {value === 'all' && (
                                                <Check className="ml-auto h-4 w-4 text-primary" />
                                            )}
                                        </CommandItem>
                                    )}
                                </CommandGroup>
                                <CommandSeparator />
                            </>
                        )}

                        {/* Countries and cities */}
                        {filteredCountries.map((country) => (
                            <CommandGroup
                                key={country.code}
                                heading={
                                    <span className="flex items-center gap-1.5">
                                        <span className="text-base">{country.flag}</span>
                                        <span>{country.name}</span>
                                    </span>
                                }
                            >
                                {country.cities.map((city) => (
                                    <CommandItem
                                        key={city.value}
                                        value={city.value}
                                        onSelect={() => handleSelect(city.value)}
                                        className="pl-7 flex items-center gap-2"
                                    >
                                        <span>{city.name}</span>
                                        {value === city.value && (
                                            <Check className="ml-auto h-4 w-4 text-primary" />
                                        )}
                                    </CommandItem>
                                ))}
                            </CommandGroup>
                        ))}
                    </CommandList>
                </Command>
            </PopoverContent>
        </Popover>
    );
};

export default LocationPicker;
