'use client';

import React, { Suspense, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, ArrowRight, Check, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import LumiereLogo from '@/components/ui/LumiereLogo';
import PhoneInput from '@/components/ui/PhoneInput';
import { formatPhoneWithCode, validatePhoneParts } from '@/lib/phoneCountries';
import { cn } from '@/lib/utils';

function SignUpInner() {
  const router = useRouter();
  const params = useSearchParams();
  const nextPath = params.get('next') || '';
  const { register } = useAuth();

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneCountry, setPhoneCountry] = useState('IN');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const rules = useMemo(
    () => [
      { label: 'At least 6 characters', met: password.length >= 6 },
      { label: 'One uppercase letter (A-Z)', met: /[A-Z]/.test(password) },
      { label: 'One special character (!@#$%)', met: /[^A-Za-z0-9]/.test(password) }
    ],
    [password]
  );

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (name.trim().length < 2) {
      setError('Please enter your full name.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    const phoneErr = validatePhoneParts(phoneCountry, phone);
    if (phoneErr) {
      setError(phoneErr);
      return;
    }
    if (!rules.every((r) => r.met)) {
      setError('Please meet all password requirements below.');
      return;
    }

    setSubmitting(true);
    const res = await register({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      phone: formatPhoneWithCode(phoneCountry, phone),
      password
    });
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    router.push(nextPath || '/book');
  };

  return (
    <div className="min-h-[78vh] grid grid-cols-1 lg:grid-cols-2">
      <div className="relative hidden lg:block bg-espressoDeep">
        <img
          src="https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1200&q=85"
          alt="EDGE Skin Ritual"
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-espressoDeep/90 via-espressoDeep/30 to-transparent" />
        <div className="relative z-10 h-full flex flex-col justify-end p-12 text-ivory">
          <h2 className="font-serif text-4xl leading-tight">Join EDGE — The Lounge</h2>
          <p className="text-sm text-ivory/80 mt-2 max-w-md">
            Create your profile for instant slot booking, easy rescheduling, and personalised ritual reminders.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12">
        <form onSubmit={onSubmit} noValidate className="w-full max-w-md bg-white border border-borderWarm p-8 sm:p-10">
          <div className="text-center mb-7">
            <div className="flex justify-center mb-2">
              <LumiereLogo variant="dark" size="sm" />
            </div>
            <div className="kicker block">Create Profile</div>
          </div>

          {error && (
            <div className="mb-5 flex items-start gap-2 bg-rose-50 border border-rose-200 text-rose-800 px-3.5 py-2.5 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label htmlFor="su-name" className="label-luxe">Full Name</label>
              <input
                id="su-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Your full name"
                className="input-luxe"
              />
            </div>

            <div>
              <label htmlFor="su-email" className="label-luxe">Email</label>
              <input
                id="su-email"
                type="email"
                autoComplete="email"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input-luxe"
              />
            </div>

            <div>
              <label htmlFor="su-phone" className="label-luxe">Mobile Number</label>
              <PhoneInput
                id="su-phone"
                countryIso={phoneCountry}
                nationalNumber={phone}
                onChange={(iso, national) => {
                  setPhoneCountry(iso);
                  setPhone(national);
                }}
              />
            </div>

            <div>
              <label htmlFor="su-pw" className="label-luxe">Password</label>
              <div className="relative">
                <input
                  id="su-pw"
                  type={showPw ? 'text' : 'password'}
                  autoComplete="new-password"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Strong password"
                  className="input-luxe pr-11"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((p) => !p)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-taupe hover:text-espresso"
                  aria-label={showPw ? 'Hide password' : 'Show password'}
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {password.length > 0 && (
                <ul className="mt-2.5 space-y-1 text-[11px]">
                  {rules.map((r) => (
                    <li
                      key={r.label}
                      className={cn(
                        'flex items-center gap-1.5',
                        r.met ? 'text-emerald-800 font-medium' : 'text-taupe/70'
                      )}
                    >
                      <Check className={cn('w-3 h-3', r.met ? 'opacity-100' : 'opacity-30')} />
                      {r.label}
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full mt-6">
            {submitting ? 'Creating Account...' : 'Create Account'}
            <ArrowRight className="w-4 h-4" />
          </button>

          <p className="text-xs text-taupe text-center mt-6">
            Already registered?{' '}
            <Link
              href={nextPath ? `/signin?next=${encodeURIComponent(nextPath)}` : '/signin'}
              className="font-semibold text-espresso underline underline-offset-4"
            >
              Sign in
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default function SignUpPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-taupe">Loading...</div>}>
      <SignUpInner />
    </Suspense>
  );
}
