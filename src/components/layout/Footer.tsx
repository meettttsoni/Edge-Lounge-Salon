'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import { MapPin, Phone, Clock, Instagram, ArrowUpRight } from 'lucide-react';
import LumiereLogo from '@/components/ui/LumiereLogo';

export default function Footer() {
  const [localTime, setLocalTime] = useState('');
  const [isOpen, setIsOpen] = useState(true);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const ist = now.toLocaleTimeString('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
      });
      setLocalTime(ist.toUpperCase());
      const hour = Number(
        now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata', hour: 'numeric', hour12: false })
      );
      const min = Number(
        now.toLocaleString('en-US', { timeZone: 'Asia/Kolkata', minute: 'numeric' })
      );
      const mins = hour * 60 + min;
      setIsOpen(mins >= 10 * 60 && mins < 20 * 60 + 30);
    };
    updateClock();
    const timer = setInterval(updateClock, 30000);
    return () => clearInterval(timer);
  }, []);

  return (
    <footer className="no-print bg-espressoDeep text-ivory mt-auto overflow-hidden">
      <div className="max-w-7xl mx-auto px-5 pt-16 pb-10 grid grid-cols-1 md:grid-cols-4 gap-10">
        <div className="md:col-span-2">
          <div className="mb-4">
            <LumiereLogo variant="light" showSubline size="md" />
          </div>
          <p className="text-sm text-ivory/75 max-w-md leading-relaxed">
            Ahmedabad&apos;s luxury celebrity unisex salon since 2009 — directed by <span className="text-ivory">Rita &amp; Chittal</span>. Crafted across Bodakdev (SBR Road), Nehrunagar, and C.G. Road.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <a
              href="https://www.instagram.com/edge_theloungesalon/?hl=en"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 border border-champagne/40 bg-champagne/10 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.16em] text-champagne hover:bg-champagne hover:text-espressoDeep transition-colors"
            >
              <Instagram className="w-3.5 h-3.5" />
              @edge_theloungesalon · 10K+
            </a>
            <a
              href="https://www.facebook.com/edgesalon.in"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 border border-ivory/20 px-3.5 py-1.5 text-[11px] uppercase tracking-[0.16em] text-ivory/80 hover:border-champagne hover:text-champagne transition-colors"
            >
              Facebook
              <ArrowUpRight className="w-3 h-3" />
            </a>
          </div>

          {/* Live Ahmedabad Lounge Clock */}
          <div className="mt-6 inline-flex items-center gap-3 border border-ivory/15 bg-ivory/5 px-4 py-2 text-[11px] tracking-[0.16em] uppercase">
            <span className="relative flex h-2 w-2">
              <span
                className={`animate-ping absolute inline-flex h-full w-full rounded-full opacity-75 ${
                  isOpen ? 'bg-champagne' : 'bg-rose-400'
                }`}
              />
              <span
                className={`relative inline-flex rounded-full h-2 w-2 ${
                  isOpen ? 'bg-champagne' : 'bg-rose-400'
                }`}
              />
            </span>
            <span className="text-ivory/90 tabular-nums">
              {localTime || '10:00 AM'} IST · {isOpen ? 'Open Today' : 'Closed · Opens 10 AM'}
            </span>
          </div>
        </div>

        <div>
          <h4 className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-champagne mb-4">
            Explore
          </h4>
          <ul className="space-y-2.5 text-sm text-ivory/80">
            <li><Link href="/services" className="hover:text-champagne transition-colors">Service Menu</Link></li>
            <li><Link href="/book" className="hover:text-champagne transition-colors">Book Appointment</Link></li>
            <li><Link href="/appointments" className="hover:text-champagne transition-colors">My Appointments</Link></li>
            <li><Link href="/signin" className="hover:text-champagne transition-colors">Member Sign In</Link></li>
          </ul>
        </div>

        <div>
          <h4 className="font-sans text-[11px] font-semibold uppercase tracking-[0.18em] text-champagne mb-4">
            Flagship Lounge
          </h4>
          <ul className="space-y-2.5 text-sm text-ivory/80">
            <li className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-champagne shrink-0 mt-0.5" />
              <span>Shilp Aaron, A/6, Sindhu Bhavan Marg, Bodakdev, Ahmedabad 380059</span>
            </li>
            <li className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-champagne shrink-0" />
              <a href="tel:+917600818768" className="hover:text-champagne transition-colors">+91 76008 18768</a>
            </li>
            <li className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-champagne shrink-0" />
              <span>Open Daily · 10:00 AM – 8:30 PM</span>
            </li>
          </ul>
        </div>
      </div>

      {/* Monumental Outlined → Filled EDGE Wordmark on Scroll */}
      <div className="max-w-7xl mx-auto px-5 pt-4 pb-6 select-none">
        <svg viewBox="0 0 920 190" className="w-full h-auto overflow-visible" aria-hidden="true">
          <text
            x="50%"
            y="152"
            textAnchor="middle"
            fill="none"
            stroke="rgba(201,169,110,0.28)"
            strokeWidth="1.5"
            style={{
              fontFamily: 'var(--font-cormorant), Georgia, serif',
              fontSize: '192px',
              fontWeight: 500,
              letterSpacing: '0.26em'
            }}
          >
            EDGE
          </text>
          <motion.text
            x="50%"
            y="152"
            textAnchor="middle"
            fill="rgba(250,247,242,0.08)"
            stroke="#C9A96E"
            strokeWidth="1"
            initial={{ opacity: 0, clipPath: 'inset(100% 0% 0% 0%)' }}
            whileInView={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 1.2, ease: [0.22, 1, 0.36, 1] }}
            style={{
              fontFamily: 'var(--font-cormorant), Georgia, serif',
              fontSize: '192px',
              fontWeight: 500,
              letterSpacing: '0.26em'
            }}
          >
            EDGE
          </motion.text>
        </svg>
      </div>

      <div className="border-t border-ivory/10">
        <div className="max-w-7xl mx-auto px-5 py-4 flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-ivory/60">
          <span>© 2026 EDGE — The Lounge Salon, Ahmedabad · Est. 2009</span>
          <span>Live Online Booking Demo</span>
        </div>
      </div>
    </footer>
  );
}
