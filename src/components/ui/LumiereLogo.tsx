import React from 'react';
import { cn } from '@/lib/utils';

interface LumiereLogoProps {
  variant?: 'dark' | 'light';
  showSubline?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

export default function LumiereLogo({
  variant = 'dark',
  showSubline = false,
  size = 'md',
  className
}: LumiereLogoProps) {
  const isLight = variant === 'light';
  const strokeMain = isLight ? '#FAF7F2' : '#231914';
  const strokeGold = isLight ? '#C9A96E' : '#9D7B3E';

  const markSize = size === 'sm' ? 30 : size === 'lg' ? 46 : 36;
  const wordSize =
    size === 'sm' ? 'text-xl' : size === 'lg' ? 'text-4xl' : 'text-2xl';

  return (
    <span className={cn('inline-flex items-center gap-2.5 select-none', className)}>
      {/* Minimal Architectural Razor-Arch Monogram for EDGE */}
      <svg
        width={markSize}
        height={markSize}
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Outer fine hairline square-diamond frame */}
        <rect
          x="3"
          y="3"
          width="42"
          height="42"
          stroke={strokeGold}
          strokeWidth="1"
          opacity="0.7"
        />
        {/* Crisp angled inner corner accent */}
        <path d="M3 13L13 3" stroke={strokeGold} strokeWidth="1" opacity="0.75" />
        <path d="M35 45L45 35" stroke={strokeGold} strokeWidth="1" opacity="0.75" />
        {/* Clean architectural E monogram */}
        <path
          d="M31 14H17V34H31"
          stroke={strokeMain}
          strokeWidth="2"
          strokeLinecap="square"
          strokeLinejoin="miter"
        />
        <path
          d="M17 24H28.5"
          stroke={strokeGold}
          strokeWidth="1.8"
          strokeLinecap="square"
        />
      </svg>

      <span className="flex flex-col leading-none">
        <span
          className={cn(
            'font-serif font-medium tracking-[0.22em] uppercase',
            wordSize,
            isLight ? 'text-ivory' : 'text-espresso'
          )}
        >
          Edge
        </span>
        {showSubline && (
          <span
            className={cn(
              'text-[8px] font-semibold tracking-[0.28em] uppercase mt-1',
              isLight ? 'text-champagne' : 'text-champagneDark'
            )}
          >
            The Lounge Salon · Est. 2009
          </span>
        )}
      </span>
    </span>
  );
}
