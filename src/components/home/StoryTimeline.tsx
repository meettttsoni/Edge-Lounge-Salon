'use client';

import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useScroll, useSpring, useTransform } from 'framer-motion';
import { Instagram } from 'lucide-react';

interface Milestone {
  year: string;
  tag: string;
  title: string;
  copy: string;
  metric: string;
  image: string;
  alt: string;
}

const MILESTONES: Milestone[] = [
  {
    year: '2009',
    tag: 'The Beginning',
    title: 'EDGE opens its doors in Ahmedabad',
    copy: 'Led by Directors Rita & Chittal, EDGE began with one vision — bring luxury, trend-forward unisex hair, skin, and grooming craft to Ahmedabad under one warm lounge roof.',
    metric: 'Est. 2009',
    image: 'https://images.unsplash.com/photo-1521590832167-7bcbfaa6381f?auto=format&fit=crop&w=1000&q=80',
    alt: 'Luxury salon lounge interior'
  },
  {
    year: '2013',
    tag: 'Signature Craft',
    title: 'Balayage, global colour & bridal artistry',
    copy: 'Known across the city for luminous balayage, global hair colours, keratin smoothing, grooming for men, and bespoke bridal & groom makeovers.',
    metric: 'Unisex Luxury',
    image: 'https://images.unsplash.com/photo-1522337360788-8b13dee7a37e?auto=format&fit=crop&w=1000&q=80',
    alt: 'Signature hair styling and balayage colour'
  },
  {
    year: '2016',
    tag: 'Central Hub',
    title: 'Navrangpura · C.G. Road lounge',
    copy: 'Princess Lane Complex near Swastik Cross Road brings full hair, skin, nail, and party-glam services to the heart of Ahmedabad.',
    metric: '4.6 ★ · 300+ Reviews',
    image: 'https://images.unsplash.com/photo-1562322140-8baeececf3df?auto=format&fit=crop&w=1000&q=80',
    alt: 'Salon styling station and mirrors'
  },
  {
    year: '2019',
    tag: 'West Ahmedabad',
    title: 'Nehrunagar · Ambawadi lounge',
    copy: 'Serving Ambawadi and L Colony near Nehru Nagar Circle with highly rated stylists, relaxing hair spa rituals, and bridal prep.',
    metric: '4.8 ★ · 230+ Reviews',
    image: 'https://images.unsplash.com/photo-1570172619644-dfd03ed5d881?auto=format&fit=crop&w=1000&q=80',
    alt: 'Luxury skincare and facial ritual'
  },
  {
    year: '2022',
    tag: 'Flagship Address',
    title: 'Bodakdev · Sindhu Bhavan Marg',
    copy: 'Our flagship lounge at Shilp Aaron on SBR Road — a celebrity-trusted destination with 10K+ followers and 1,650+ looks showcased on Instagram.',
    metric: '4.7 ★ · 900+ Reviews',
    image: 'https://images.unsplash.com/photo-1595476108010-b4d1f102b1b1?auto=format&fit=crop&w=1000&q=80',
    alt: 'Flagship salon precision haircut and blowout'
  },
  {
    year: '2026',
    tag: 'Digital Lounge',
    title: 'Live online slot booking experience',
    copy: 'Browse real services, explore stylists, and reserve appointments seamlessly across SBR Road, Nehrunagar, and C.G. Road with instant slot locking.',
    metric: '3 Lounges · 10K+ IG',
    image: 'https://images.unsplash.com/photo-1487412912498-0447578fcca8?auto=format&fit=crop&w=1000&q=80',
    alt: 'Bridal makeup artistry finish'
  }
];

function OdometerYears({ target }: { target: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [display, setDisplay] = useState(0);

  useEffect(() => {
    if (!inView) return;
    const duration = 1400;
    const start = performance.now();
    let raf = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(eased * target));
      if (progress < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [inView, target]);

  return (
    <div ref={ref} className="inline-flex flex-col lg:items-end">
      <div className="font-serif text-5xl sm:text-6xl xl:text-7xl font-light text-ivory tabular-nums tracking-tight leading-none">
        {display}
        <span className="text-champagne">+</span>
      </div>
      <div className="text-[10px] font-semibold uppercase tracking-[0.26em] text-champagne mt-2">
        Years in Ahmedabad · Since 2009
      </div>
    </div>
  );
}

export default function StoryTimeline() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ['start start', 'end end']
  });

  // Smooth spring physics for buttery horizontal rail
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 95,
    damping: 24,
    restDelta: 0.0005
  });

  const x = useTransform(smoothProgress, [0, 1], ['0%', '-66%']);
  const threadScale = useTransform(smoothProgress, [0, 1], [0, 1]);
  const markerLeft = useTransform(smoothProgress, [0, 1], ['0%', '100%']);
  const watermarkX = useTransform(smoothProgress, [0, 1], ['6%', '-18%']);

  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    return scrollYProgress.on('change', (v) => {
      const idx = Math.min(
        MILESTONES.length - 1,
        Math.max(0, Math.round(v * (MILESTONES.length - 1)))
      );
      setActiveIndex(idx);
    });
  }, [scrollYProgress]);

  const activeYear = MILESTONES[activeIndex]?.year || '2009';

  return (
    <section
      className="relative text-ivory overflow-x-clip border-y border-champagne/20"
      style={{
        background:
          'radial-gradient(ellipse 70% 55% at 78% 18%, rgba(201,169,110,0.14), transparent 65%), linear-gradient(180deg, #17110E 0%, #1F1612 50%, #140E0B 100%)'
      }}
    >
      {/* Desktop: Cinematic Pinned Horizontal Story Gallery */}
      <div ref={containerRef} className="hidden lg:block relative h-[360vh]">
        <div className="sticky top-0 h-screen flex flex-col justify-center overflow-hidden">
          {/* Giant Parallax Watermark Year in Background */}
          <motion.div
            style={{ x: watermarkX }}
            aria-hidden="true"
            className="pointer-events-none select-none absolute right-[-4vw] top-[14vh] font-serif text-[22vw] leading-none font-light text-champagne/5 tabular-nums whitespace-nowrap"
          >
            {activeYear}
          </motion.div>

          {/* Header */}
          <div className="relative z-10 max-w-7xl mx-auto px-5 w-full mb-10 flex items-end justify-between gap-8">
            <div>
              <div className="inline-flex items-center gap-3 mb-2">
                <span className="h-[1px] w-10 bg-champagne" />
                <span className="text-[11px] font-semibold uppercase tracking-[0.24em] text-champagne">
                  Our Story · 2009 — 2026
                </span>
              </div>
              <h2 className="font-serif text-5xl xl:text-6xl font-normal text-ivory leading-[1.04]">
                From one lounge to{' '}
                <em className="italic text-champagne">three landmarks</em>
              </h2>
              <p className="text-sm text-ivory/70 mt-3 max-w-xl">
                Directed by <strong className="text-ivory font-medium">Rita &amp; Chittal</strong> — trusted by Ahmedabad celebrities, brides, and thousands of loyal guests.
              </p>
            </div>
            <OdometerYears target={17} />
          </div>

          {/* Interactive Year-Tick Progress Rail */}
          <div className="relative z-10 max-w-7xl mx-auto px-5 w-full mb-9">
            <div className="relative h-[1px] w-full bg-ivory/15">
              <motion.div
                style={{ scaleX: threadScale }}
                className="absolute inset-0 bg-gradient-to-r from-champagneDark via-champagne to-champagne origin-left"
              />
              {/* Year Tick Dots */}
              {MILESTONES.map((m, idx) => {
                const pct = (idx / (MILESTONES.length - 1)) * 100;
                const lit = idx <= activeIndex;
                return (
                  <div
                    key={m.year}
                    style={{ left: `${pct}%` }}
                    className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center"
                  >
                    <span
                      className={`block rounded-full transition-all duration-300 ${
                        idx === activeIndex
                          ? 'w-3 h-3 bg-champagne ring-4 ring-champagne/25'
                          : lit
                            ? 'w-2 h-2 bg-champagne'
                            : 'w-2 h-2 bg-ivory/30'
                      }`}
                    />
                    <span
                      className={`absolute -top-6 text-[10px] font-semibold tracking-[0.2em] tabular-nums transition-colors duration-300 ${
                        idx === activeIndex
                          ? 'text-champagne'
                          : lit
                            ? 'text-ivory/80'
                            : 'text-ivory/40'
                      }`}
                    >
                      {m.year}
                    </span>
                  </div>
                );
              })}
              {/* Gliding Gold Needle */}
              <motion.div
                style={{ left: markerLeft }}
                className="absolute top-1/2 -translate-x-1/2 -translate-y-1/2 w-2.5 h-2.5 rotate-45 bg-ivory border border-champagne shadow-[0_0_16px_rgba(201,169,110,0.8)] pointer-events-none"
              />
            </div>
          </div>

          {/* Horizontal Editorial Milestone Cards */}
          <div className="relative z-10 overflow-hidden w-full">
            <motion.div
              style={{ x }}
              className="flex items-stretch gap-7 pl-[max(1.25rem,calc((100vw-80rem)/2+1.25rem))] pr-[26vw] w-max py-3"
            >
              {MILESTONES.map((item, idx) => {
                const isActive = idx === activeIndex;
                const isSeen = idx < activeIndex;
                return (
                  <article
                    key={item.year}
                    className={`group w-[440px] xl:w-[490px] shrink-0 overflow-hidden flex flex-col transition-all duration-500 border ${
                      isActive
                        ? 'bg-[#231914] border-champagne shadow-[0_24px_60px_-15px_rgba(0,0,0,0.7)] opacity-100 -translate-y-2 scale-100'
                        : isSeen
                          ? 'bg-[#1D1511] border-ivory/20 opacity-80 scale-[0.97]'
                          : 'bg-[#1B1410] border-ivory/15 opacity-70 scale-[0.95]'
                    }`}
                  >
                    {/* Editorial Photo Header */}
                    <div className="relative h-48 xl:h-52 overflow-hidden bg-[#120D0A]">
                      <img
                        src={item.image}
                        alt={item.alt}
                        className={`w-full h-full object-cover transition-transform duration-700 ${
                          isActive ? 'scale-105' : 'scale-100 group-hover:scale-105'
                        }`}
                      />
                      <div
                        className="absolute inset-0"
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(20,14,11,0.18) 0%, rgba(20,14,11,0.28) 45%, rgba(20,14,11,0.88) 100%)'
                        }}
                      />
                      <div className="absolute top-4 left-4 right-4 flex items-center justify-between gap-2">
                        <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-ivory bg-[#140E0B]/80 backdrop-blur px-2.5 py-1 border border-champagne/40">
                          {item.metric}
                        </span>
                        <span className="font-serif text-sm text-champagne tracking-[0.16em] tabular-nums">
                          {String(idx + 1).padStart(2, '0')}
                        </span>
                      </div>
                      <div className="absolute bottom-3 left-5 flex items-baseline gap-3">
                        <span className="font-serif text-5xl xl:text-6xl font-light text-ivory leading-none tabular-nums">
                          {item.year}
                        </span>
                        <span className="text-[10px] font-semibold uppercase tracking-[0.22em] text-champagne">
                          {item.tag}
                        </span>
                      </div>
                    </div>

                    {/* Content */}
                    <div className="p-6 xl:p-7 flex-1 flex flex-col justify-between">
                      <div>
                        <h3 className="font-serif text-2xl xl:text-[26px] font-normal text-ivory leading-snug mb-2.5">
                          {item.title}
                        </h3>
                        <p className="text-sm text-ivory/75 leading-relaxed">
                          {item.copy}
                        </p>
                      </div>
                      <div className="mt-5 pt-3 border-t border-ivory/10 flex items-center justify-between text-[10px] uppercase tracking-[0.2em]">
                        <span className={isActive ? 'text-champagne' : 'text-ivory/50'}>
                          {isActive ? '● Active Chapter' : isSeen ? 'Completed' : 'Upcoming'}
                        </span>
                        <span className="text-ivory/50 tabular-nums">
                          {String(idx + 1).padStart(2, '0')} / {String(MILESTONES.length).padStart(2, '0')}
                        </span>
                      </div>
                    </div>
                  </article>
                );
              })}
            </motion.div>
          </div>

          {/* Bottom Bar */}
          <div className="relative z-10 max-w-7xl mx-auto px-5 w-full mt-7 flex items-center justify-between text-[11px] uppercase tracking-[0.2em] text-ivory/60">
            <span>Scroll to explore EDGE&apos;s journey · 2009 — 2026</span>
            <div className="flex items-center gap-6">
              <a
                href="https://www.instagram.com/edge_theloungesalon/?hl=en"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-champagne hover:text-ivory transition-colors"
              >
                <Instagram className="w-3.5 h-3.5" />
                @edge_theloungesalon
              </a>
              <span className="tabular-nums font-semibold text-ivory">
                {String(activeIndex + 1).padStart(2, '0')} / {String(MILESTONES.length).padStart(2, '0')}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile / Tablet: Rich Vertical Timeline */}
      <div className="lg:hidden max-w-2xl mx-auto px-5 py-20">
        <div className="inline-flex items-center gap-2.5 mb-2">
          <span className="h-[1px] w-7 bg-champagne" />
          <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-champagne">
            Our Story · 2009 — 2026
          </span>
        </div>
        <h2 className="font-serif text-4xl font-normal text-ivory mt-1 mb-3">
          From one lounge to <em className="italic text-champagne">three landmarks</em>
        </h2>
        <p className="text-xs text-ivory/70 mb-6">
          Directed by <strong className="text-ivory">Rita &amp; Chittal</strong> · Trusted across Ahmedabad.
        </p>
        <div className="mb-10">
          <OdometerYears target={17} />
        </div>

        <div className="relative border-l border-champagne/40 pl-6 space-y-7">
          {MILESTONES.map((item) => (
            <motion.article
              key={item.year}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.25 }}
              transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
              className="relative bg-[#221914] border border-champagne/25 overflow-hidden shadow-lg"
            >
              <span className="absolute -left-[31px] top-6 w-2.5 h-2.5 rotate-45 bg-champagne border-2 border-[#17110E]" />
              <div className="relative h-40 overflow-hidden">
                <img src={item.image} alt={item.alt} className="w-full h-full object-cover" />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, rgba(20,14,11,0.15) 0%, rgba(20,14,11,0.88) 100%)'
                  }}
                />
                <div className="absolute bottom-3 left-4 right-4 flex items-end justify-between">
                  <span className="font-serif text-4xl font-light text-ivory leading-none tabular-nums">
                    {item.year}
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-[0.16em] text-champagne">
                    {item.metric}
                  </span>
                </div>
              </div>
              <div className="p-5">
                <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-champagne mb-1">
                  {item.tag}
                </div>
                <h3 className="font-serif text-2xl font-normal text-ivory mb-1.5">
                  {item.title}
                </h3>
                <p className="text-xs text-ivory/75 leading-relaxed">{item.copy}</p>
              </div>
            </motion.article>
          ))}
        </div>
      </div>
    </section>
  );
}
