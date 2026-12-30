'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { motion, useScroll, useSpring, useTransform } from 'framer-motion';
import { ArrowDown, ArrowLeft, ArrowRight, Calendar } from 'lucide-react';
import { LUXE_EASE } from '@/components/ui/MotionEffects';

export default function ParallaxHero() {
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end end']
  });

  const smooth = useSpring(scrollYProgress, { stiffness: 110, damping: 26, restDelta: 0.001 });

  // Phase 1 media & copy (visible at 0 → 0.45)
  const bg1Scale = useTransform(smooth, [0, 0.55], [1.03, 1.14]);
  const bg1Opacity = useTransform(smooth, [0.32, 0.62], [1, 0]);
  const copy1Y = useTransform(smooth, [0, 0.48], ['0%', '-18%']);
  const copy1Opacity = useTransform(smooth, [0.22, 0.48], [1, 0]);

  // Phase 2 media & copy (crossfades in from 0.42 → 1)
  const bg2Scale = useTransform(smooth, [0.38, 1], [1.1, 1.0]);
  const bg2Opacity = useTransform(smooth, [0.35, 0.68], [0, 1]);
  const copy2Y = useTransform(smooth, [0.42, 0.78], ['34px', '0px']);
  const copy2Opacity = useTransform(smooth, [0.45, 0.72], [0, 1]);

  // Scroll hint fades right as user starts scrolling
  const scrollHintOpacity = useTransform(smooth, [0, 0.14], [1, 0]);

  return (
    <section ref={heroRef} className="relative h-[195vh] bg-espressoDeep text-ivory">
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex items-center">
        {/* PHASE 1: Warm Luxury Lounge Interior */}
        <motion.img
          src="https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1800&q=85"
          alt="EDGE - The Lounge Salon Ahmedabad"
          style={{ scale: bg1Scale, opacity: bg1Opacity }}
          className="absolute inset-0 w-full h-full object-cover will-change-transform"
        />

        {/* PHASE 2: Editorial Hair & Colour Transformation */}
        <motion.img
          src="https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=1800&q=85"
          alt="EDGE Hair & Colour Craft"
          style={{ scale: bg2Scale, opacity: bg2Opacity }}
          className="absolute inset-0 w-full h-full object-cover will-change-transform"
        />

        {/* Strong explicit gradient overlay (guaranteed readable in Tailwind v3) */}
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, rgba(16,11,8,0.92) 0%, rgba(23,16,13,0.72) 48%, rgba(23,16,13,0.30) 100%)'
          }}
        />
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(180deg, rgba(16,11,8,0.35) 0%, rgba(16,11,8,0.0) 35%, rgba(16,11,8,0.65) 100%)'
          }}
        />

        {/* PHASE 1 COPY */}
        <motion.div
          style={{ y: copy1Y, opacity: copy1Opacity }}
          className="relative z-10 max-w-7xl mx-auto px-5 sm:px-8 w-full"
        >
          <div className="max-w-2xl">
            <motion.span
              initial={{ opacity: 0, x: -16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.75, ease: LUXE_EASE }}
              className="inline-flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.26em] text-champagne mb-5"
            >
              <motion.span
                initial={{ scaleX: 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.8, ease: LUXE_EASE }}
                className="w-10 h-[1px] bg-champagne origin-left"
              />
              Ahmedabad&apos;s Luxury Celebrity Salon · Est. 2009
            </motion.span>

            <motion.h1
              initial={{ opacity: 0, y: 28 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9, delay: 0.1, ease: LUXE_EASE }}
              className="font-serif text-[42px] sm:text-6xl lg:text-[78px] font-normal leading-[1.04] text-ivory drop-shadow-sm"
            >
              Crafting bold style,{' '}
              <em className="italic text-champagne">since 2009.</em>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.24, ease: LUXE_EASE }}
              className="mt-6 text-base sm:text-lg leading-relaxed max-w-xl"
              style={{ color: 'rgba(250, 247, 242, 0.88)' }}
            >
              Signature balayage, precision cuts, men&apos;s &amp; kids&apos; grooming, bridal &amp; groom makeup across SBR Road, Nehrunagar, and C.G. Road — directed by Rita &amp; Chittal.
            </motion.p>

            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.36, ease: LUXE_EASE }}
              className="mt-9 flex flex-wrap gap-3"
            >
              <Link href="/book" className="btn-gold">
                <Calendar className="w-4 h-4" />
                Book Appointment
              </Link>
              <Link
                href="/services"
                className="inline-flex items-center gap-2 border border-ivory/50 text-ivory px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] hover:bg-ivory hover:text-espressoDeep transition-all"
              >
                Explore Menu
                <ArrowRight className="w-4 h-4" />
              </Link>
            </motion.div>
          </div>
        </motion.div>

        {/* PHASE 2 COPY (scrolls in as Phase 1 fades away) */}
        <motion.div
          style={{ y: copy2Y, opacity: copy2Opacity }}
          className="absolute inset-0 z-10 flex items-center justify-center px-5 pointer-events-none"
        >
          <div className="max-w-3xl text-center pointer-events-auto">
            <span className="inline-block text-[11px] font-semibold uppercase tracking-[0.3em] text-champagne mb-4">
              Unisex Hair · Colour · Skin · Bridal
            </span>
            <h2 className="font-serif text-[40px] sm:text-6xl lg:text-7xl font-normal leading-[1.05] text-ivory">
              Three lounges, <em className="italic text-champagne">one standard.</em>
            </h2>
            <p
              className="mt-5 text-sm sm:text-base max-w-xl mx-auto leading-relaxed"
              style={{ color: 'rgba(250, 247, 242, 0.88)' }}
            >
              From Sindhu Bhavan flagship suites to Nehrunagar Circle and C.G. Road — every visit locks your exact stylist slot in real time.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link
                href="/services"
                className="inline-flex items-center gap-2 border border-ivory/50 bg-espressoDeep/50 backdrop-blur px-6 py-3 text-xs font-semibold uppercase tracking-[0.16em] text-ivory hover:bg-ivory hover:text-espressoDeep transition-all"
              >
                <ArrowLeft className="w-4 h-4" />
                View Rate Card
              </Link>
              <Link href="/book" className="btn-gold">
                Reserve Your Slot
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </motion.div>

        {/* Bottom Scroll Indicator */}
        <motion.div
          style={{ opacity: scrollHintOpacity }}
          className="absolute bottom-7 left-1/2 -translate-x-1/2 z-20 flex flex-col items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.3em] text-champagne pointer-events-none"
        >
          <span>Scroll</span>
          <motion.span
            animate={{ y: [0, 6, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
          >
            <ArrowDown className="w-4 h-4" />
          </motion.span>
        </motion.div>
      </div>
    </section>
  );
}
