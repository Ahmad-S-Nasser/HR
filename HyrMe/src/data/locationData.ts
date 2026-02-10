export interface City {
    name: string;
    value: string;
}

export interface Country {
    name: string;
    flag: string;
    code: string;
    cities: City[];
}

export const countries: Country[] = [
    {
        name: 'United Arab Emirates',
        flag: '🇦🇪',
        code: 'AE',
        cities: [
            { name: 'Dubai', value: 'Dubai, UAE' },
            { name: 'Abu Dhabi', value: 'Abu Dhabi, UAE' },
            { name: 'Sharjah', value: 'Sharjah, UAE' },
            { name: 'Ajman', value: 'Ajman, UAE' },
            { name: 'Ras Al Khaimah', value: 'Ras Al Khaimah, UAE' },
            { name: 'Fujairah', value: 'Fujairah, UAE' },
            { name: 'Umm Al Quwain', value: 'Umm Al Quwain, UAE' },
        ],
    },
    {
        name: 'Saudi Arabia',
        flag: '🇸🇦',
        code: 'SA',
        cities: [
            { name: 'Riyadh', value: 'Riyadh, Saudi Arabia' },
            { name: 'Jeddah', value: 'Jeddah, Saudi Arabia' },
            { name: 'Mecca', value: 'Mecca, Saudi Arabia' },
            { name: 'Medina', value: 'Medina, Saudi Arabia' },
            { name: 'Dammam', value: 'Dammam, Saudi Arabia' },
            { name: 'Khobar', value: 'Khobar, Saudi Arabia' },
        ],
    },
    {
        name: 'Egypt',
        flag: '🇪🇬',
        code: 'EG',
        cities: [
            { name: 'Cairo', value: 'Cairo, Egypt' },
            { name: 'Alexandria', value: 'Alexandria, Egypt' },
            { name: 'Giza', value: 'Giza, Egypt' },
            { name: 'Sharm El Sheikh', value: 'Sharm El Sheikh, Egypt' },
            { name: 'Hurghada', value: 'Hurghada, Egypt' },
            { name: 'Luxor', value: 'Luxor, Egypt' },
        ],
    },
    {
        name: 'Qatar',
        flag: '🇶🇦',
        code: 'QA',
        cities: [
            { name: 'Doha', value: 'Doha, Qatar' },
            { name: 'Al Wakrah', value: 'Al Wakrah, Qatar' },
            { name: 'Al Khor', value: 'Al Khor, Qatar' },
        ],
    },
    {
        name: 'Bahrain',
        flag: '🇧🇭',
        code: 'BH',
        cities: [
            { name: 'Manama', value: 'Manama, Bahrain' },
            { name: 'Riffa', value: 'Riffa, Bahrain' },
            { name: 'Muharraq', value: 'Muharraq, Bahrain' },
        ],
    },
    {
        name: 'Kuwait',
        flag: '🇰🇼',
        code: 'KW',
        cities: [
            { name: 'Kuwait City', value: 'Kuwait City, Kuwait' },
            { name: 'Hawalli', value: 'Hawalli, Kuwait' },
            { name: 'Salmiya', value: 'Salmiya, Kuwait' },
        ],
    },
    {
        name: 'Oman',
        flag: '🇴🇲',
        code: 'OM',
        cities: [
            { name: 'Muscat', value: 'Muscat, Oman' },
            { name: 'Salalah', value: 'Salalah, Oman' },
            { name: 'Sohar', value: 'Sohar, Oman' },
        ],
    },
    {
        name: 'Jordan',
        flag: '🇯🇴',
        code: 'JO',
        cities: [
            { name: 'Amman', value: 'Amman, Jordan' },
            { name: 'Irbid', value: 'Irbid, Jordan' },
            { name: 'Aqaba', value: 'Aqaba, Jordan' },
        ],
    },
    {
        name: 'Lebanon',
        flag: '🇱🇧',
        code: 'LB',
        cities: [
            { name: 'Beirut', value: 'Beirut, Lebanon' },
            { name: 'Tripoli', value: 'Tripoli, Lebanon' },
            { name: 'Sidon', value: 'Sidon, Lebanon' },
        ],
    },
    {
        name: 'United Kingdom',
        flag: '🇬🇧',
        code: 'GB',
        cities: [
            { name: 'London', value: 'London, UK' },
            { name: 'Manchester', value: 'Manchester, UK' },
            { name: 'Birmingham', value: 'Birmingham, UK' },
            { name: 'Edinburgh', value: 'Edinburgh, UK' },
            { name: 'Bristol', value: 'Bristol, UK' },
        ],
    },
    {
        name: 'United States',
        flag: '🇺🇸',
        code: 'US',
        cities: [
            { name: 'New York', value: 'New York, USA' },
            { name: 'San Francisco', value: 'San Francisco, USA' },
            { name: 'Los Angeles', value: 'Los Angeles, USA' },
            { name: 'Chicago', value: 'Chicago, USA' },
            { name: 'Houston', value: 'Houston, USA' },
            { name: 'Seattle', value: 'Seattle, USA' },
            { name: 'Austin', value: 'Austin, USA' },
        ],
    },
    {
        name: 'India',
        flag: '🇮🇳',
        code: 'IN',
        cities: [
            { name: 'Mumbai', value: 'Mumbai, India' },
            { name: 'Delhi', value: 'Delhi, India' },
            { name: 'Bangalore', value: 'Bangalore, India' },
            { name: 'Hyderabad', value: 'Hyderabad, India' },
            { name: 'Chennai', value: 'Chennai, India' },
            { name: 'Pune', value: 'Pune, India' },
        ],
    },
    {
        name: 'Pakistan',
        flag: '🇵🇰',
        code: 'PK',
        cities: [
            { name: 'Karachi', value: 'Karachi, Pakistan' },
            { name: 'Lahore', value: 'Lahore, Pakistan' },
            { name: 'Islamabad', value: 'Islamabad, Pakistan' },
            { name: 'Rawalpindi', value: 'Rawalpindi, Pakistan' },
        ],
    },
    {
        name: 'Germany',
        flag: '🇩🇪',
        code: 'DE',
        cities: [
            { name: 'Berlin', value: 'Berlin, Germany' },
            { name: 'Munich', value: 'Munich, Germany' },
            { name: 'Frankfurt', value: 'Frankfurt, Germany' },
            { name: 'Hamburg', value: 'Hamburg, Germany' },
        ],
    },
    {
        name: 'France',
        flag: '🇫🇷',
        code: 'FR',
        cities: [
            { name: 'Paris', value: 'Paris, France' },
            { name: 'Lyon', value: 'Lyon, France' },
            { name: 'Marseille', value: 'Marseille, France' },
        ],
    },
    {
        name: 'Canada',
        flag: '🇨🇦',
        code: 'CA',
        cities: [
            { name: 'Toronto', value: 'Toronto, Canada' },
            { name: 'Vancouver', value: 'Vancouver, Canada' },
            { name: 'Montreal', value: 'Montreal, Canada' },
            { name: 'Calgary', value: 'Calgary, Canada' },
        ],
    },
    {
        name: 'Australia',
        flag: '🇦🇺',
        code: 'AU',
        cities: [
            { name: 'Sydney', value: 'Sydney, Australia' },
            { name: 'Melbourne', value: 'Melbourne, Australia' },
            { name: 'Brisbane', value: 'Brisbane, Australia' },
            { name: 'Perth', value: 'Perth, Australia' },
        ],
    },
    {
        name: 'Singapore',
        flag: '🇸🇬',
        code: 'SG',
        cities: [
            { name: 'Singapore', value: 'Singapore' },
        ],
    },
    {
        name: 'Turkey',
        flag: '🇹🇷',
        code: 'TR',
        cities: [
            { name: 'Istanbul', value: 'Istanbul, Turkey' },
            { name: 'Ankara', value: 'Ankara, Turkey' },
            { name: 'Izmir', value: 'Izmir, Turkey' },
        ],
    },
    {
        name: 'Malaysia',
        flag: '🇲🇾',
        code: 'MY',
        cities: [
            { name: 'Kuala Lumpur', value: 'Kuala Lumpur, Malaysia' },
            { name: 'Penang', value: 'Penang, Malaysia' },
            { name: 'Johor Bahru', value: 'Johor Bahru, Malaysia' },
        ],
    },
];

// Flatten for easy searching
export interface LocationOption {
    value: string;
    label: string;
    country: string;
    countryFlag: string;
}

export const allLocations: LocationOption[] = countries.flatMap((country) =>
    country.cities.map((city) => ({
        value: city.value,
        label: city.name,
        country: country.name,
        countryFlag: country.flag,
    }))
);
