'use client';

import React from 'react';
import { ChevronDown } from 'lucide-react';
import { PHONE_COUNTRIES, getCountryByIso } from '@/lib/phoneCountries';

interface PhoneInputProps {
  id?: string;
  countryIso: string;
  nationalNumber: string;
  onChange: (nextIso: string, nextNational: string) => void;
}

export default function PhoneInput({
  id = 'phone-input',
  countryIso,
  nationalNumber,
  onChange
}: PhoneInputProps) {
  const country = getCountryByIso(countryIso);

  return (
    <div className="flex items-stretch border border-borderWarm bg-white focus-within:border-espresso transition-colors">
      {/* Compact Closed Trigger: Flag + Dial Code only; full country names inside dropdown */}
      <div className="relative flex items-center gap-1.5 px-3 py-3 border-r border-borderWarm bg-cream/60 shrink-0 select-none">
        <span className="text-base leading-none">{country.flag}</span>
        <span className="text-sm font-medium text-espresso tabular-nums">+{country.dialCode}</span>
        <ChevronDown className="w-3.5 h-3.5 text-taupe" />

        <select
          aria-label="Country code"
          value={country.iso}
          onChange={(e) => {
            const nextIso = e.target.value;
            const nextCountry = getCountryByIso(nextIso);
            onChange(nextIso, nationalNumber.replace(/\D/g, '').slice(0, nextCountry.maxDigits));
          }}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        >
          {PHONE_COUNTRIES.map((c) => (
            <option key={c.iso} value={c.iso}>
              {c.flag} +{c.dialCode} · {c.name}
            </option>
          ))}
        </select>
      </div>

      {/* National Phone Input capped to selected country's maxDigits */}
      <input
        id={id}
        type="tel"
        inputMode="numeric"
        autoComplete="off"
        value={nationalNumber}
        maxLength={country.maxDigits}
        onChange={(e) => {
          const cleaned = e.target.value.replace(/\D/g, '').slice(0, country.maxDigits);
          onChange(country.iso, cleaned);
        }}
        placeholder="Enter your phone number"
        className="flex-1 min-w-0 px-4 py-3 text-sm text-espresso placeholder:text-taupe/50 bg-transparent outline-none tabular-nums"
      />
    </div>
  );
}
