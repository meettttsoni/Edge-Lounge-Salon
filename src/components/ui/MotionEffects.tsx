'use client';

import React, { useEffect, useState } from 'react';
import { motion, useScroll, useSpring } from 'framer-motion';
import { ArrowUp } from 'lucide-react';

export const LUXE_EASE = [0.22, 1, 0.36, 1] as const;

export function ScrollProgressLine() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001
  });

  return (
    <motion.div
      style={{ scaleX }}
      className="no-print fixed top-0 left-0 right-0 h-[2.5px] bg-gradient-to-r from-champagneDark via-champagne to-champagneDark origin-left z-50 pointer-events-none"
    />
  );
}

export function ScrollReveal({
  children,
  delay = 0,
  y = 32,
  className = ''
}: {
  children: React.ReactNode;
  delay?: number;
  y?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.75, delay, ease: LUXE_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** HMG-inspired curtain reveal for editorial cards & photos */
export function ClipCurtainReveal({
  children,
  delay = 0,
  className = ''
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, clipPath: 'inset(14% 0% 0% 0%)', scale: 1.04 }}
      whileInView={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0%)', scale: 1 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.85, delay, ease: LUXE_EASE }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/** Eyebrow horizontal rule scale-in + masked serif headline slide-up */
export function AnimatedSectionHeading({
  kicker,
  title,
  accent,
  subtitle,
  align = 'left',
  dark = false
}: {
  kicker: string;
  title: string;
  accent?: string;
  subtitle?: string;
  align?: 'left' | 'center';
  dark?: boolean;
}) {
  const isCenter = align === 'center';
  return (
    <div className={isCenter ? 'text-center mx-auto max-w-2xl' : 'max-w-2xl'}>
      <div className={`inline-flex items-center gap-3 mb-3 ${isCenter ? 'justify-center' : ''}`}>
        <motion.span
          initial={{ scaleX: 0 }}
          whileInView={{ scaleX: 1 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.7, ease: LUXE_EASE }}
          className={`h-[1px] w-9 origin-left ${dark ? 'bg-champagne' : 'bg-champagneDark'}`}
        />
        <motion.span
          initial={{ opacity: 0, x: -8 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true, amount: 0.5 }}
          transition={{ duration: 0.6, delay: 0.15, ease: LUXE_EASE }}
          className={`text-[11px] font-semibold uppercase tracking-[0.24em] ${
            dark ? 'text-champagne' : 'text-champagneDark'
          }`}
        >
          {kicker}
        </motion.span>
      </div>

      <div className="overflow-hidden">
        <motion.h2
          initial={{ y: '105%', opacity: 0 }}
          whileInView={{ y: '0%', opacity: 1 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.85, delay: 0.12, ease: LUXE_EASE }}
          className={`font-serif text-4xl sm:text-5xl font-normal leading-[1.08] ${
            dark ? 'text-ivory' : 'text-espresso'
          }`}
        >
          {title}{' '}
          {accent && (
            <em className={`italic ${dark ? 'text-champagne' : 'text-champagneDark'}`}>
              {accent}
            </em>
          )}
        </motion.h2>
      </div>

      {subtitle && (
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.4 }}
          transition={{ duration: 0.75, delay: 0.25, ease: LUXE_EASE }}
          className={`text-sm mt-3 leading-relaxed ${dark ? 'text-ivory/80' : 'text-taupe'}`}
        >
          {subtitle}
        </motion.p>
      )}
    </div>
  );
}

export function MarqueeRibbon() {
  const items = [
    'Balayage & Hair Colours',
    'Precision Haircuts',
    'Men’s Grooming & Kids’ Cuts',
    'Bridal & Groom’s Makeup',
    'Make Up for Moms',
    'Keratin & Hair Spa',
    'SBR Road · Nehrunagar · C.G. Road'
  ];

  const loop = [...items, ...items];

  return (
    <div className="bg-espressoDeep text-champagne border-y border-champagne/20 overflow-hidden py-3.5 select-none">
      <div className="lumiere-marquee flex w-max gap-10 items-center whitespace-nowrap">
        {loop.map((label, idx) => (
          <span key={`${label}-${idx}`} className="inline-flex items-center gap-10">
            <span className="font-serif italic text-lg tracking-[0.06em]">{label}</span>
            <span className="text-[10px] text-ivory/40">✦</span>
          </span>
        ))}
      </div>
    </div>
  );
}

export function BackToTopRing() {
  const [visible, setVisible] = useState(false);
  const { scrollYProgress } = useScroll();
  const smooth = useSpring(scrollYProgress, { stiffness: 200, damping: 32 });

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 360);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  if (!visible) return null;

  return (
    <motion.button
      type="button"
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.8 }}
      onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      aria-label="Back to top"
      className="no-print fixed bottom-6 right-6 z-40 w-12 h-12 rounded-full bg-ivory/95 backdrop-blur border border-borderWarm shadow-lg flex items-center justify-center text-espresso hover:bg-espresso hover:text-ivory transition-colors"
    >
      <svg className="absolute inset-0 -rotate-90 w-12 h-12 pointer-events-none" viewBox="0 0 48 48">
        <motion.circle
          cx="24"
          cy="24"
          r="22"
          fill="none"
          stroke="#C9A96E"
          strokeWidth="2"
          style={{ pathLength: smooth }}
        />
      </svg>
      <ArrowUp className="w-4 h-4 relative z-10" />
    </motion.button>
  );
}
