'use client';

import React, { Suspense, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { AlertCircle, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import LumiereLogo from '@/components/ui/LumiereLogo';

function SignInInner() {
  const router = useRouter();
  const params = useSearchParams();
  const nextPath = params.get('next') || '';
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }
    setSubmitting(true);
    const res = await login(email.trim().toLowerCase(), password);
    setSubmitting(false);
    if (!res.ok) {
      setError(res.error);
      return;
    }
    if (nextPath) router.push(nextPath);
    else if (res.user.role === 'admin') router.push('/admin');
    else router.push('/appointments');
  };

  return (
    <div className="min-h-[78vh] grid grid-cols-1 lg:grid-cols-2">
      <div className="relative hidden lg:block bg-espressoDeep">
        <img
          src="https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1200&q=85"
          alt="EDGE Salon"
          className="absolute inset-0 w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-espressoDeep/90 via-espressoDeep/30 to-transparent" />
        <div className="relative z-10 h-full flex flex-col justify-end p-12 text-ivory">
          <h2 className="font-serif text-4xl leading-tight">Welcome back to EDGE</h2>
          <p className="text-sm text-ivory/80 mt-2 max-w-md">
            Manage upcoming appointments, reschedule open stylist slots, and view your ritual history.
          </p>
        </div>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-12">
        <form onSubmit={onSubmit} noValidate className="w-full max-w-md bg-white border border-borderWarm p-8 sm:p-10">
          <div className="text-center mb-8">
            <div className="flex justify-center mb-2">
              <LumiereLogo variant="dark" size="sm" />
            </div>
            <div className="kicker block">Member Access</div>
          </div>

          {error && (
            <div className="mb-5 flex items-start gap-2 bg-rose-50 border border-rose-200 text-rose-800 px-3.5 py-2.5 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="mb-4">
            <label htmlFor="si-email" className="label-luxe">Email</label>
            <input
              id="si-email"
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

          <div className="mb-6">
            <label htmlFor="si-pw" className="label-luxe">Password</label>
            <div className="relative">
              <input
                id="si-pw"
                type={showPw ? 'text' : 'password'}
                autoComplete="current-password"
                autoCapitalize="none"
                autoCorrect="off"
                spellCheck={false}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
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
          </div>

          <button type="submit" disabled={submitting} className="btn-primary w-full">
            {submitting ? 'Signing In...' : 'Sign In'}
            <ArrowRight className="w-4 h-4" />
          </button>

          <p className="text-xs text-taupe text-center mt-6">
            New to EDGE?{' '}
            <Link
              href={nextPath ? `/signup?next=${encodeURIComponent(nextPath)}` : '/signup'}
              className="font-semibold text-espresso underline underline-offset-4"
            >
              Create an account
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}

export default function SignInPage() {
  return (
    <Suspense fallback={<div className="py-20 text-center text-sm text-taupe">Loading...</div>}>
      <SignInInner />
    </Suspense>
  );
}
