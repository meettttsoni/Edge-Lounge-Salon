'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const LUXE_EASE = [0.22, 1, 0.36, 1] as const;

let hasPlayedIntro = false;

export default function IntroPreloader() {
  const [stage, setStage] = useState<'draw' | 'fill' | 'zoom' | 'done'>('done');

  useEffect(() => {
    if (hasPlayedIntro) return;
    hasPlayedIntro = true;
    setStage('draw');

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const t1 = setTimeout(() => setStage('fill'), 850);
    const t2 = setTimeout(() => setStage('zoom'), 1950);
    const t3 = setTimeout(() => {
      setStage('done');
      document.body.style.overflow = prevOverflow;
    }, 3100);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      document.body.style.overflow = prevOverflow;
    };
  }, []);

  return (
    <AnimatePresence>
      {stage !== 'done' && (
        <motion.div
          key="edge-intro"
          initial={{ opacity: 1 }}
          animate={{ opacity: stage === 'zoom' ? 0 : 1 }}
          exit={{ opacity: 0 }}
          transition={{
            duration: 0.72,
            delay: stage === 'zoom' ? 0.38 : 0,
            ease: [0.4, 0, 0.2, 1]
          }}
          className="no-print fixed inset-0 z-[200] bg-espressoDeep flex flex-col items-center justify-center overflow-hidden select-none"
        >
          {/* Ambient warm champagne radial glow */}
          <motion.div
            animate={{
              opacity: stage === 'fill' ? 0.34 : stage === 'zoom' ? 0 : 0.14,
              scale: stage === 'zoom' ? 1.8 : 1
            }}
            transition={{ duration: 0.9, ease: LUXE_EASE }}
            className="w-[320px] h-[320px] sm:w-[560px] sm:h-[560px] rounded-full bg-champagne/25 blur-[80px] sm:blur-[140px] pointer-events-none absolute will-change-transform"
          />

          <div className="relative w-[min(84vw,48rem)] flex flex-col items-center">
            {/* Architectural Square E Crest Draw (fades gently as camera flies into D) */}
            <motion.svg
              viewBox="0 0 64 64"
              animate={{
                opacity: stage === 'zoom' ? 0 : 1,
                y: stage === 'zoom' ? -24 : 0
              }}
              transition={{ duration: 0.45, ease: LUXE_EASE }}
              className="w-12 h-12 sm:w-14 sm:h-14 mb-5"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <motion.rect
                x="5"
                y="5"
                width="54"
                height="54"
                stroke="#C9A96E"
                strokeWidth="1.2"
                initial={{ pathLength: 0, opacity: 0.4 }}
                animate={{ pathLength: 1, opacity: 1 }}
                transition={{ duration: 0.85, ease: LUXE_EASE }}
              />
              <motion.path
                d="M42 19H22V45H42"
                stroke="#E5C98B"
                strokeWidth="2.2"
                strokeLinecap="square"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.7, delay: 0.18, ease: LUXE_EASE }}
              />
              <motion.path
                d="M22 32H38"
                stroke="#C9A96E"
                strokeWidth="2"
                strokeLinecap="square"
                initial={{ pathLength: 0 }}
                animate={{ pathLength: 1 }}
                transition={{ duration: 0.5, delay: 0.4, ease: LUXE_EASE }}
              />
            </motion.svg>

            {/* Giant EDGE Wordmark: Gold Foil Sweep + Camera Fly-Through Inside Letter "D" */}
            <motion.svg
              viewBox="0 0 760 165"
              animate={{
                scale: stage === 'zoom' ? 32 : stage === 'fill' ? 1.03 : 1,
                opacity: stage === 'zoom' ? 0 : 1
              }}
              transition={{
                scale: {
                  duration: stage === 'zoom' ? 1.1 : 0.8,
                  ease: stage === 'zoom' ? [0.65, 0, 0.35, 1] : LUXE_EASE
                },
                opacity: {
                  duration: 0.55,
                  delay: stage === 'zoom' ? 0.52 : 0,
                  ease: LUXE_EASE
                }
              }}
              style={{ transformOrigin: '41.5% 50%' }}
              className="w-full h-auto overflow-visible will-change-transform"
              role="img"
              aria-label="EDGE"
            >
              <defs>
                {/* Brushed champagne-gold metallic gradient (instead of flat white) */}
                <linearGradient id="edge-liquid-gold" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#9C7A3C" />
                  <stop offset="32%" stopColor="#DFC082" />
                  <stop offset="55%" stopColor="#F4E2B8" />
                  <stop offset="78%" stopColor="#C9A96E" />
                  <stop offset="100%" stopColor="#8A692E" />
                </linearGradient>

                {/* Smooth diagonal liquid curtain wipe */}
                <clipPath id="edge-gold-reveal">
                  <motion.rect
                    x="0"
                    y="0"
                    height="170"
                    initial={{ width: 0 }}
                    animate={
                      stage === 'fill' || stage === 'zoom'
                        ? { width: 780 }
                        : { width: 0 }
                    }
                    transition={{ duration: 0.95, ease: LUXE_EASE }}
                  />
                </clipPath>
              </defs>

              {/* Layer 1: Fine Hairline Outline Draw */}
              <motion.text
                x="50%"
                y="128"
                textAnchor="middle"
                fill="none"
                stroke="#C9A96E"
                strokeWidth="1.3"
                strokeDasharray="1400"
                initial={{ strokeDashoffset: 1400, opacity: 0.45 }}
                animate={{ strokeDashoffset: 0, opacity: 1 }}
                transition={{ duration: 0.95, ease: LUXE_EASE }}
                style={{
                  fontFamily: 'var(--font-cormorant), Georgia, serif',
                  fontSize: '154px',
                  fontWeight: 500,
                  letterSpacing: '0.22em'
                }}
              >
                EDGE
              </motion.text>

              {/* Layer 2: Smooth Liquid Brushed-Gold Foil Fill */}
              <text
                x="50%"
                y="128"
                textAnchor="middle"
                fill="url(#edge-liquid-gold)"
                clipPath="url(#edge-gold-reveal)"
                style={{
                  fontFamily: 'var(--font-cormorant), Georgia, serif',
                  fontSize: '154px',
                  fontWeight: 500,
                  letterSpacing: '0.22em'
                }}
              >
                EDGE
              </text>
            </motion.svg>

            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{
                opacity: stage === 'fill' ? 0.95 : stage === 'zoom' ? 0 : 0.35,
                y: stage === 'zoom' ? 18 : 0
              }}
              transition={{ duration: 0.55, delay: stage === 'zoom' ? 0 : 0.4, ease: LUXE_EASE }}
              className="mt-4 text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.42em] text-champagne"
            >
              The Lounge Salon · Est. 2009 · Ahmedabad
            </motion.div>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
