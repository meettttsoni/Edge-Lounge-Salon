import Link from 'next/link';
import { ArrowRight, Check, Clock, ShieldCheck, Star } from 'lucide-react';
import { listStylists } from '@/lib/store';
import { SALON_FAQS, SEED_REVIEWS } from '@/lib/seedData';
import IntroPreloader from '@/components/home/IntroPreloader';
import ParallaxHero from '@/components/home/ParallaxHero';
import StoryTimeline from '@/components/home/StoryTimeline';
import BeforeAfterSlider from '@/components/home/BeforeAfterSlider';
import BranchesSection from '@/components/home/BranchesSection';
import GiftVoucherSection from '@/components/home/GiftVoucherSection';
import {
  AnimatedSectionHeading,
  ClipCurtainReveal,
  MarqueeRibbon,
  ScrollReveal
} from '@/components/ui/MotionEffects';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const stylists = await listStylists();

  return (
    <div>
      {/* 0. Opening EDGE Stroke-Draw → Silk-Fill → Zoom Portal */}
      <IntroPreloader />

      {/* 1. Two-Beat Pinned Parallax Hero (HMG-inspired scroll crossfade) */}
      <ParallaxHero />

      {/* 2. Infinite Marquee Ritual Ribbon */}
      <MarqueeRibbon />

      {/* 3. Trust Info Strip */}
      <div className="bg-cream border-b border-borderWarm">
        <div className="max-w-7xl mx-auto px-5 py-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-center text-xs tracking-[0.12em] uppercase text-taupe font-medium">
          <div className="inline-flex items-center justify-center gap-2">
            <ShieldCheck className="w-4 h-4 text-champagneDark" />
            4.7★ Rated · 10K+ on Instagram
          </div>
          <div className="inline-flex items-center justify-center gap-2">
            <Clock className="w-4 h-4 text-champagneDark" />
            SBR Road · Nehrunagar · C.G. Road
          </div>
          <div className="inline-flex items-center justify-center gap-2">
            <Check className="w-4 h-4 text-champagneDark" />
            Balayage · Bridal · Men &amp; Kids
          </div>
        </div>
      </div>

      {/* 4. Interactive Same-Person Before / After Transformation Curtain */}
      <BeforeAfterSlider />

      {/* 5. Pinned Horizontal Storytelling Timeline (2009 — 2026) + Odometer */}
      <StoryTimeline />

      {/* 7. Real 3 Ahmedabad Lounges */}
      <BranchesSection />

      {/* 8. Master Stylists with Curtain Reveal */}
      <section className="bg-cream border-y border-borderWarm py-24">
        <div className="max-w-7xl mx-auto px-5">
          <div className="mb-14">
            <AnimatedSectionHeading
              kicker="The Collective"
              title="Meet our senior"
              accent="stylists"
              subtitle="Select your preferred specialist during booking to view their exact live schedule."
              align="center"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {stylists.map((stylist, idx) => (
              <ClipCurtainReveal key={stylist.id} delay={idx * 0.1}>
                <article className="group bg-ivory border border-borderWarm overflow-hidden h-full flex flex-col transition-all duration-500 hover:-translate-y-1.5 hover:shadow-lg">
                  <div className="aspect-[4/4.6] overflow-hidden bg-cream">
                    <img
                      src={stylist.image}
                      alt={stylist.name}
                      className="w-full h-full object-cover object-top transition-transform duration-700 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-5 flex-1 flex flex-col">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-serif text-2xl font-medium text-espresso">{stylist.name}</h3>
                      <span className="inline-flex items-center gap-1 text-xs font-semibold text-champagneDark">
                        <Star className="w-3.5 h-3.5 fill-champagne text-champagne" />
                        {stylist.rating.toFixed(1)}
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-champagneDark mt-0.5">
                      {stylist.role}
                    </p>
                    <p className="text-xs text-taupe mt-2.5 leading-relaxed flex-1">{stylist.bio}</p>
                    <div className="mt-4 pt-3 border-t border-borderWarm flex items-center justify-between text-xs text-taupe">
                      <span>{stylist.experienceYears} yrs · {stylist.workingDays}</span>
                      <Link
                        href={`/book?stylist=${stylist.id}`}
                        className="font-semibold text-espresso hover:text-champagneDark"
                      >
                        Book →
                      </Link>
                    </div>
                  </div>
                </article>
              </ClipCurtainReveal>
            ))}
          </div>
        </div>
      </section>

      {/* 9. Interactive Digital Gift Voucher Card */}
      <GiftVoucherSection />

      {/* 10. Guest Reviews */}
      <section className="max-w-7xl mx-auto px-5 py-24">
        <div className="mb-14">
          <AnimatedSectionHeading
            kicker="Guest Stories"
            title="Loved across"
            accent="Ahmedabad"
            align="center"
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {SEED_REVIEWS.map((rev, idx) => (
            <ScrollReveal key={rev.id} delay={idx * 0.1}>
              <div className="bg-white border border-borderWarm p-7 flex flex-col h-full transition-all duration-300 hover:-translate-y-1 hover:shadow-md">
                <div className="flex gap-1 mb-4">
                  {Array.from({ length: rev.rating }).map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-champagne text-champagne" />
                  ))}
                </div>
                <p className="text-sm text-espresso/80 leading-relaxed italic flex-1">
                  &ldquo;{rev.comment}&rdquo;
                </p>
                <div className="mt-5 pt-4 border-t border-borderWarm">
                  <div className="font-serif text-xl text-espresso">{rev.author}</div>
                  <div className="text-xs text-taupe">{rev.service} · {rev.date}</div>
                </div>
              </div>
            </ScrollReveal>
          ))}
        </div>
      </section>

      {/* 11. FAQ + CTA Band */}
      <section className="bg-cream border-t border-borderWarm py-24">
        <div className="max-w-5xl mx-auto px-5 grid grid-cols-1 md:grid-cols-12 gap-10">
          <div className="md:col-span-5">
            <AnimatedSectionHeading
              kicker="Before Your Visit"
              title="Booking with"
              accent="EDGE"
              subtitle="Simple scheduling across Bodakdev, Nehrunagar, and C.G. Road with real-time slot locking — no phone calls required."
            />
            <div className="mt-7">
              <Link href="/book" className="btn-primary">
                Reserve Your Slot
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
          <div className="md:col-span-7 space-y-3">
            {SALON_FAQS.map((item, idx) => (
              <ScrollReveal key={item.q} delay={idx * 0.06}>
                <details className="group bg-ivory border border-borderWarm px-5 py-4 open:shadow-sm transition-shadow">
                  <summary className="cursor-pointer font-medium text-sm text-espresso list-none flex justify-between items-center gap-4">
                    <span>{item.q}</span>
                    <span className="text-champagneDark text-lg leading-none group-open:rotate-45 transition-transform">
                      +
                    </span>
                  </summary>
                  <p className="mt-3 text-xs text-taupe leading-relaxed">{item.a}</p>
                </details>
              </ScrollReveal>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
