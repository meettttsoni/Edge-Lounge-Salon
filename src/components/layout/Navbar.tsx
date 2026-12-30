'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { Calendar, ChevronDown, LogOut, Menu, ShieldCheck, User, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import LumiereLogo from '@/components/ui/LumiereLogo';
import { cn } from '@/lib/utils';

const NAV_LINKS = [
  { href: '/', label: 'Home' },
  { href: '/services', label: 'Services' },
  { href: '/book', label: 'Book Now' },
  { href: '/appointments', label: 'My Appointments' }
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isAdmin, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const userMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setUserMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    const onPointerDown = (e: MouseEvent) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setUserMenuOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setUserMenuOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  const handleLogout = async () => {
    await logout();
    setMenuOpen(false);
    setUserMenuOpen(false);
    router.push('/');
  };

  return (
    <header className="no-print sticky top-0 z-40 bg-ivory/95 backdrop-blur border-b border-borderWarm">
      <div className="bg-espresso text-ivory text-[10px] sm:text-[11px] tracking-[0.14em] sm:tracking-[0.16em] uppercase py-2 text-center px-3 whitespace-nowrap overflow-hidden text-ellipsis">
        <span className="sm:hidden">EDGE · SBR · Nehrunagar · C.G. Road</span>
        <span className="hidden sm:inline">
          Luxury Celebrity Salon · SBR Road · Nehrunagar · C.G. Road · @edge_theloungesalon
        </span>
      </div>

      <div className="max-w-7xl mx-auto px-5 h-16 flex items-center justify-between gap-4">
        {/* Brand */}
        <Link href="/" className="shrink-0">
          <LumiereLogo variant="dark" size="sm" />
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className={cn(
                'text-xs font-medium tracking-[0.12em] uppercase transition-colors',
                pathname === link.href
                  ? 'text-espresso border-b border-champagneDark pb-0.5'
                  : 'text-taupe hover:text-espresso'
              )}
            >
              {link.label}
            </Link>
          ))}
          {isAdmin && (
            <Link
              href="/admin"
              className={cn(
                'inline-flex items-center gap-1.5 text-xs font-semibold tracking-[0.12em] uppercase text-champagneDark hover:text-espresso',
                pathname === '/admin' && 'border-b border-champagneDark pb-0.5'
              )}
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              Admin
            </Link>
          )}
        </nav>

        {/* Right Actions */}
        <div className="hidden md:flex items-center gap-3 shrink-0">
          {user ? (
            <div ref={userMenuRef} className="relative">
              <button
                type="button"
                onClick={() => setUserMenuOpen((prev) => !prev)}
                aria-expanded={userMenuOpen}
                aria-haspopup="menu"
                className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border border-borderWarm text-xs text-espresso hover:border-espresso transition-colors bg-white"
              >
                <User className="w-3.5 h-3.5" />
                <span>{user.name.split(' ')[0]}</span>
                <ChevronDown
                  className={cn(
                    'w-3.5 h-3.5 text-taupe transition-transform duration-200',
                    userMenuOpen && 'rotate-180'
                  )}
                />
              </button>

              {userMenuOpen && (
                <div
                  role="menu"
                  className="absolute right-0 mt-2 w-56 bg-white border border-borderWarm shadow-xl py-1.5 z-50"
                >
                  <div className="px-4 py-2.5 border-b border-borderWarm">
                    <div className="text-xs font-semibold text-espresso truncate">{user.name}</div>
                    <div className="text-[11px] text-taupe truncate">{user.email}</div>
                  </div>
                  <Link
                    href="/appointments"
                    role="menuitem"
                    onClick={() => setUserMenuOpen(false)}
                    className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-espresso hover:bg-cream transition-colors"
                  >
                    <Calendar className="w-3.5 h-3.5 text-champagneDark" />
                    My Appointments
                  </Link>
                  {isAdmin && (
                    <Link
                      href="/admin"
                      role="menuitem"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-champagneDark font-medium hover:bg-cream transition-colors"
                    >
                      <ShieldCheck className="w-3.5 h-3.5" />
                      Admin Studio
                    </Link>
                  )}
                  <button
                    type="button"
                    role="menuitem"
                    onClick={handleLogout}
                    className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-rose-700 hover:bg-rose-50 transition-colors border-t border-borderWarm mt-1 pt-2.5 text-left"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <Link href="/signin" className="text-xs font-semibold tracking-[0.14em] uppercase text-espresso hover:text-champagneDark px-2">
              Sign In
            </Link>
          )}
          <Link href="/book" className="btn-primary py-2.5 px-5 text-[11px]">
            <Calendar className="w-3.5 h-3.5" />
            Book
          </Link>
        </div>

        {/* Mobile Menu Toggle */}
        <button
          type="button"
          className="md:hidden p-2 text-espresso"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle menu"
        >
          {menuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="md:hidden border-t border-borderWarm bg-ivory px-5 py-4 space-y-3">
          {NAV_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className={cn(
                'block py-2 text-sm font-medium',
                pathname === link.href ? 'text-espresso font-semibold' : 'text-taupe'
              )}
            >
              {link.label}
            </Link>
          ))}
          {isAdmin && (
            <Link
              href="/admin"
              onClick={() => setMenuOpen(false)}
              className="flex items-center gap-2 py-2 text-sm font-semibold text-champagneDark"
            >
              <ShieldCheck className="w-4 h-4" />
              Admin Studio
            </Link>
          )}
          <div className="pt-3 border-t border-borderWarm flex flex-col gap-2">
            {user ? (
              <button type="button" onClick={handleLogout} className="btn-outline w-full">
                Sign Out ({user.name.split(' ')[0]})
              </button>
            ) : (
              <Link href="/signin" onClick={() => setMenuOpen(false)} className="btn-outline w-full">
                Sign In / Register
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
