export interface PhoneCountry {
  iso: string;
  name: string;
  flag: string;
  dialCode: string; // without '+'
  minDigits: number;
  maxDigits: number;
  placeholder: string;
}

export const PHONE_COUNTRIES: PhoneCountry[] = [
  { iso: 'IN', name: 'India', flag: '🇮🇳', dialCode: '91', minDigits: 10, maxDigits: 10, placeholder: '98765 43210' },
  { iso: 'US', name: 'United States', flag: '🇺🇸', dialCode: '1', minDigits: 10, maxDigits: 10, placeholder: '415 555 0199' },
  { iso: 'GB', name: 'United Kingdom', flag: '🇬🇧', dialCode: '44', minDigits: 10, maxDigits: 10, placeholder: '7700 900123' },
  { iso: 'AE', name: 'UAE', flag: '🇦🇪', dialCode: '971', minDigits: 9, maxDigits: 9, placeholder: '50 123 4567' },
  { iso: 'AU', name: 'Australia', flag: '🇦🇺', dialCode: '61', minDigits: 9, maxDigits: 9, placeholder: '412 345 678' },
  { iso: 'CA', name: 'Canada', flag: '🇨🇦', dialCode: '1', minDigits: 10, maxDigits: 10, placeholder: '416 555 0199' },
  { iso: 'SG', name: 'Singapore', flag: '🇸🇬', dialCode: '65', minDigits: 8, maxDigits: 8, placeholder: '8123 4567' },
  { iso: 'DE', name: 'Germany', flag: '🇩🇪', dialCode: '49', minDigits: 10, maxDigits: 11, placeholder: '1512 3456789' },
  { iso: 'FR', name: 'France', flag: '🇫🇷', dialCode: '33', minDigits: 9, maxDigits: 9, placeholder: '6 12 34 56 78' },
  { iso: 'SA', name: 'Saudi Arabia', flag: '🇸🇦', dialCode: '966', minDigits: 9, maxDigits: 9, placeholder: '50 123 4567' },
  { iso: 'QA', name: 'Qatar', flag: '🇶🇦', dialCode: '974', minDigits: 8, maxDigits: 8, placeholder: '3312 3456' },
  { iso: 'KW', name: 'Kuwait', flag: '🇰🇼', dialCode: '965', minDigits: 8, maxDigits: 8, placeholder: '5001 2345' },
  { iso: 'OM', name: 'Oman', flag: '🇴🇲', dialCode: '968', minDigits: 8, maxDigits: 8, placeholder: '9212 3456' },
  { iso: 'BH', name: 'Bahrain', flag: '🇧🇭', dialCode: '973', minDigits: 8, maxDigits: 8, placeholder: '3612 3456' },
  { iso: 'NZ', name: 'New Zealand', flag: '🇳🇿', dialCode: '64', minDigits: 8, maxDigits: 10, placeholder: '21 123 4567' },
  { iso: 'MY', name: 'Malaysia', flag: '🇲🇾', dialCode: '60', minDigits: 9, maxDigits: 10, placeholder: '12 345 6789' },
  { iso: 'TH', name: 'Thailand', flag: '🇹🇭', dialCode: '66', minDigits: 9, maxDigits: 9, placeholder: '81 234 5678' },
  { iso: 'JP', name: 'Japan', flag: '🇯🇵', dialCode: '81', minDigits: 10, maxDigits: 10, placeholder: '90 1234 5678' },
  { iso: 'NP', name: 'Nepal', flag: '🇳🇵', dialCode: '977', minDigits: 10, maxDigits: 10, placeholder: '984 123 4567' },
  { iso: 'LK', name: 'Sri Lanka', flag: '🇱🇰', dialCode: '94', minDigits: 9, maxDigits: 9, placeholder: '71 234 5678' },
  { iso: 'BD', name: 'Bangladesh', flag: '🇧🇩', dialCode: '880', minDigits: 10, maxDigits: 10, placeholder: '1712 345678' }
];

export function getCountryByIso(iso: string): PhoneCountry {
  return PHONE_COUNTRIES.find((c) => c.iso === iso) || PHONE_COUNTRIES[0];
}

export function formatPhoneWithCode(iso: string, nationalDigits: string): string {
  const c = getCountryByIso(iso);
  const digits = nationalDigits.replace(/\D/g, '').slice(0, c.maxDigits);
  return digits ? `+${c.dialCode} ${digits}` : '';
}

export function parseStoredPhone(stored: string): { iso: string; national: string } {
  const raw = (stored || '').trim();
  if (!raw) return { iso: 'IN', national: '' };

  if (raw.startsWith('+')) {
    const cleaned = raw.slice(1).replace(/[^\d\s]/g, '');
    // Match longest dial code first so +971 matches before +97 / +1
    const sorted = [...PHONE_COUNTRIES].sort((a, b) => b.dialCode.length - a.dialCode.length);
    for (const c of sorted) {
      if (cleaned.startsWith(c.dialCode)) {
        const rest = cleaned.slice(c.dialCode.length).replace(/\D/g, '').slice(0, c.maxDigits);
        return { iso: c.iso, national: rest };
      }
    }
  }

  // Legacy 10-digit Indian phone without country code
  const digitsOnly = raw.replace(/\D/g, '');
  if (digitsOnly.length === 12 && digitsOnly.startsWith('91')) {
    return { iso: 'IN', national: digitsOnly.slice(2) };
  }
  return { iso: 'IN', national: digitsOnly.slice(0, 10) };
}

export function validatePhoneParts(iso: string, nationalDigits: string): string | null {
  const c = getCountryByIso(iso);
  const digits = nationalDigits.replace(/\D/g, '');

  if (!digits) {
    return `Please enter your ${c.name} phone number.`;
  }
  if (digits.length < c.minDigits || digits.length > c.maxDigits) {
    const lenLabel =
      c.minDigits === c.maxDigits ? `${c.maxDigits}-digit` : `${c.minDigits}–${c.maxDigits} digit`;
    return `Enter a valid ${lenLabel} ${c.name} (+${c.dialCode}) mobile number.`;
  }
  if (c.iso === 'IN' && !/^[6-9]\d{9}$/.test(digits)) {
    return 'Indian (+91) mobile numbers must start with 6, 7, 8, or 9.';
  }
  return null;
}

export function validateFullPhoneString(stored: string): { ok: true; formatted: string } | { ok: false; message: string } {
  const parsed = parseStoredPhone(stored);
  const err = validatePhoneParts(parsed.iso, parsed.national);
  if (err) return { ok: false, message: err };
  return { ok: true, formatted: formatPhoneWithCode(parsed.iso, parsed.national) };
}
