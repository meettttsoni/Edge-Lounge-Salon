'use client';

import React, { useState } from 'react';
import { MoveHorizontal } from 'lucide-react';
import { ScrollReveal } from '@/components/ui/MotionEffects';

const LOOKS = [
  {
    id: 'balayage',
    label: 'Luminous Balayage',
    beforeLabel: 'Before · Natural',
    afterLabel: 'After · Gloss Balayage',
    beforeImg: '/images/balayage-before.jpg',
    afterImg: '/images/balayage-after.jpg',
    duration: '2 hr 30 min · Led by Chittal'
  },
  {
    id: 'bridal',
    label: 'Bridal Soft-Glam',
    beforeLabel: 'Before · Bare Prep',
    afterLabel: 'After · Airbrush Couture',
    beforeImg: '/images/bridal-before.jpg',
    afterImg: '/images/bridal-after.jpg',
    duration: '3 hr · Led by Rita'
  }
];

export default function BeforeAfterSlider() {
  const [activeLook, setActiveLook] = useState(LOOKS[0]);
  const [position, setPosition] = useState(52);

  return (
    <section className="max-w-7xl mx-auto px-5 py-20">
      <ScrollReveal>
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Copy & Switcher */}
          <div className="lg:col-span-5">
            <span className="kicker">Signature Transformations</span>
            <h2 className="font-serif text-4xl sm:text-5xl font-normal text-espresso mt-2 leading-tight">
              Drag to reveal the <em className="italic">EDGE</em> finish
            </h2>
            <p className="text-sm text-taupe mt-4 leading-relaxed">
              Every ritual balances artistry with long-term hair and skin health. Slide the curtain to compare natural tone prep with our studio-finished glow.
            </p>

            <div className="mt-7 flex flex-wrap gap-2">
              {LOOKS.map((look) => (
                <button
                  key={look.id}
                  type="button"
                  onClick={() => {
                    setActiveLook(look);
                    setPosition(52);
                  }}
                  className={`px-4 py-2 text-xs font-medium rounded-full border transition-all ${
                    activeLook.id === look.id
                      ? 'bg-espresso text-ivory border-espresso'
                      : 'bg-white text-taupe border-borderWarm hover:border-espresso hover:text-espresso'
                  }`}
                >
                  {look.label}
                </button>
              ))}
            </div>

            <div className="mt-6 pt-5 border-t border-borderWarm text-xs text-taupe">
              <strong className="text-espresso">{activeLook.label}</strong> · {activeLook.duration}
            </div>
          </div>

          {/* Right Draggable Comparison */}
          <div className="lg:col-span-7">
            <div className="relative aspect-[3/2] w-full overflow-hidden border border-borderWarm bg-cream select-none shadow-sm">
              {/* After image (full base) */}
              <img
                src={activeLook.afterImg}
                alt={activeLook.afterLabel}
                className="absolute inset-0 w-full h-full object-cover"
                draggable={false}
              />

              {/* Before image (clipped left side — exact same pixel alignment!) */}
              <div
                className="absolute inset-0 overflow-hidden"
                style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
              >
                <img
                  src={activeLook.beforeImg}
                  alt={activeLook.beforeLabel}
                  className="w-full h-full object-cover"
                  draggable={false}
                />
              </div>

              {/* Labels */}
              <span className="absolute top-4 left-4 px-3 py-1 bg-espressoDeep/75 backdrop-blur text-[10px] font-semibold uppercase tracking-[0.16em] text-ivory">
                {activeLook.beforeLabel}
              </span>
              <span className="absolute top-4 right-4 px-3 py-1 bg-ivory/90 backdrop-blur text-[10px] font-semibold uppercase tracking-[0.16em] text-espresso">
                {activeLook.afterLabel}
              </span>

              {/* Vertical Divider Handle */}
              <div
                className="absolute top-0 bottom-0 w-[2px] bg-ivory shadow-md pointer-events-none"
                style={{ left: `${position}%` }}
              >
                <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-10 h-10 rounded-full bg-ivory text-espresso shadow-lg border border-champagne flex items-center justify-center">
                  <MoveHorizontal className="w-4 h-4" />
                </div>
              </div>

              {/* Accessible Invisible Range Input for silky drag on desktop & mobile */}
              <input
                type="range"
                min={5}
                max={95}
                value={position}
                onChange={(e) => setPosition(Number(e.target.value))}
                aria-label="Compare before and after transformation"
                className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-20"
              />
            </div>
          </div>
        </div>
      </ScrollReveal>
    </section>
  );
}
