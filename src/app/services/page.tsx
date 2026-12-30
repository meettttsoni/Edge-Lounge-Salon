'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Eye,
  Plus,
  Search,
  Sparkles,
  X
} from 'lucide-react';
import type { SalonService } from '@/lib/types';
import { SERVICE_CATEGORIES } from '@/lib/seedData';
import { LUXE_EASE } from '@/components/ui/MotionEffects';
import { cn, formatDuration, formatINR } from '@/lib/utils';

type SortKey = 'featured' | 'price-asc' | 'price-desc' | 'duration-asc';

const RITUAL_INCLUDES = [
  'Private 1-on-1 artist consultation',
  'Ammonia-free & botanical luxury products',
  'Precision finishing & tailored styling',
  'Aftercare guidance for lasting results'
];

export default function ServicesPage() {
  const [allServices, setAllServices] = useState<SalonService[]>([]);
  const [category, setCategory] = useState<'All' | SalonService['category']>('All');
  const [search, setSearch] = useState('');
  const [sortBy, setSortBy] = useState<SortKey>('featured');
  const [loading, setLoading] = useState(true);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [activeModal, setActiveModal] = useState<SalonService | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/services', { cache: 'no-store' })
      .then((r) => r.json())
      .then((data) => {
        if (active) setAllServices(data.services || []);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!activeModal) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveModal(null);
    };
    window.addEventListener('keydown', onKey);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = '';
    };
  }, [activeModal]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { All: allServices.length };
    for (const s of allServices) {
      counts[s.category] = (counts[s.category] || 0) + 1;
    }
    return counts;
  }, [allServices]);

  const visibleServices = useMemo(() => {
    const q = search.trim().toLowerCase();
    const filtered = allServices.filter((s) => {
      if (category !== 'All' && s.category !== category) return false;
      if (!q) return true;
      return (
        s.name.toLowerCase().includes(q) ||
        s.description.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q)
      );
    });

    const sorted = [...filtered];
    if (sortBy === 'price-asc') sorted.sort((a, b) => a.price - b.price);
    else if (sortBy === 'price-desc') sorted.sort((a, b) => b.price - a.price);
    else if (sortBy === 'duration-asc') sorted.sort((a, b) => a.durationMin - b.durationMin);
    else sorted.sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));

    return sorted;
  }, [allServices, category, search, sortBy]);

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const selectedServices = useMemo(
    () => allServices.filter((s) => selectedIds.includes(s.id)),
    [allServices, selectedIds]
  );
  const selectedSubtotal = selectedServices.reduce((sum, s) => sum + s.price, 0);
  const selectedDuration = selectedServices.reduce((sum, s) => sum + s.durationMin, 0);

  return (
    <div className="min-h-[85vh] bg-ivory pb-24">
      {/* Editorial Hero Header */}
      <section className="relative bg-espresso text-ivory overflow-hidden">
        <img
          src="https://images.unsplash.com/photo-1519699047748-de8e457a634e?auto=format&fit=crop&w=1800&q=80"
          alt="EDGE Salon Menu"
          className="absolute inset-0 w-full h-full object-cover opacity-25"
        />
        <div
          className="absolute inset-0"
          style={{
            background:
              'linear-gradient(90deg, rgba(23,16,13,0.94) 0%, rgba(35,25,20,0.82) 55%, rgba(35,25,20,0.55) 100%)'
          }}
        />

        <div className="relative z-10 max-w-7xl mx-auto px-5 py-16 sm:py-20">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
            <div className="max-w-2xl">
              <span className="inline-flex items-center gap-2.5 text-[11px] font-semibold uppercase tracking-[0.26em] text-champagne mb-3">
                <span className="w-6 h-[1px] bg-champagne" />
                The Ritual Menu
              </span>
              <h1 className="font-serif text-4xl sm:text-6xl font-normal leading-[1.06]">
                Curated care for <em className="italic text-champagne">hair, skin &amp; soul</em>
              </h1>
              <p className="text-sm text-ivory/75 mt-4 leading-relaxed max-w-xl">
                Click any ritual to inspect what&apos;s included, or combine multiple treatments into a single bespoke appointment.
              </p>
            </div>

            <div className="flex flex-wrap gap-3 text-[11px] tracking-[0.14em] uppercase text-ivory/80">
              <span className="border border-champagne/40 bg-ivory/5 backdrop-blur px-4 py-2">
                {allServices.length} Signature Rituals
              </span>
              <span className="border border-ivory/20 bg-ivory/5 backdrop-blur px-4 py-2">
                Free Consultation Included
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Filter & Sort Toolbar (Sticky on desktop; horizontal chip scroll on mobile) */}
      <div className="lg:sticky lg:top-[99px] z-30 bg-ivory/95 backdrop-blur border-b border-borderWarm">
        <div className="max-w-7xl mx-auto px-5 py-3.5 sm:py-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4">
          <div className="flex flex-nowrap overflow-x-auto no-scrollbar lg:flex-wrap lg:overflow-visible gap-2 pb-0.5 lg:pb-0">
            {SERVICE_CATEGORIES.map((cat) => {
              const active = category === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={cn(
                    'shrink-0 px-4 py-2 text-xs font-medium rounded-full border transition-all inline-flex items-center gap-1.5 whitespace-nowrap',
                    active
                      ? 'bg-espresso text-ivory border-espresso shadow-sm'
                      : 'bg-white text-taupe border-borderWarm hover:border-espresso hover:text-espresso'
                  )}
                >
                  <span>{cat}</span>
                  <span className={cn('text-[10px]', active ? 'text-champagne' : 'text-taupe/60')}>
                    {categoryCounts[cat] || 0}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <div className="relative flex-1 sm:w-64">
              <Search className="w-4 h-4 text-taupe absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search rituals..."
                className="input-luxe pl-10 py-2 text-xs bg-white"
              />
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortKey)}
              className="border border-borderWarm bg-white px-3.5 py-2 text-xs text-espresso outline-none focus:border-espresso"
              aria-label="Sort rituals"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
              <option value="duration-asc">Duration: Shortest</option>
            </select>
          </div>
        </div>
      </div>

      {/* Cards Grid */}
      <div className="max-w-7xl mx-auto px-5 pt-10">
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {Array.from({ length: 6 }).map((_, i) => (
              <div key={i} className="h-[430px] bg-cream animate-pulse border border-borderWarm" />
            ))}
          </div>
        ) : visibleServices.length === 0 ? (
          <div className="text-center py-20 bg-white border border-borderWarm">
            <p className="font-serif text-3xl text-espresso">No rituals matched your search</p>
            <p className="text-sm text-taupe mt-2 mb-5">Try another keyword or clear your filters.</p>
            <button
              type="button"
              onClick={() => {
                setCategory('All');
                setSearch('');
              }}
              className="btn-outline py-2.5 px-5 text-[11px]"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {visibleServices.map((service, idx) => {
              const isAdded = selectedIds.includes(service.id);
              return (
                <motion.article
                  key={service.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: Math.min(idx * 0.05, 0.35), ease: LUXE_EASE }}
                  className={cn(
                    'group bg-white border flex flex-col overflow-hidden transition-all duration-500 hover:-translate-y-1.5 hover:shadow-xl',
                    isAdded ? 'border-espresso ring-1 ring-espresso/20' : 'border-borderWarm'
                  )}
                >
                  {/* Image + Floating Badges + Hover Overlay */}
                  <button
                    type="button"
                    onClick={() => setActiveModal(service)}
                    className="relative aspect-[4/3] w-full overflow-hidden bg-cream text-left"
                  >
                    <img
                      src={service.image}
                      alt={service.name}
                      className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-espressoDeep/60 via-transparent to-transparent opacity-60 group-hover:opacity-90 transition-opacity" />

                    {/* Top Floating Pills */}
                    <span className="absolute top-3.5 left-3.5 px-3 py-1 bg-ivory/90 backdrop-blur text-[10px] font-semibold uppercase tracking-[0.16em] text-espresso">
                      {service.category}
                    </span>

                    {service.featured && (
                      <span className="absolute top-3.5 right-3.5 inline-flex items-center gap-1 px-2.5 py-1 bg-espresso/90 backdrop-blur text-[10px] font-semibold uppercase tracking-[0.14em] text-champagne border border-champagne/40">
                        <Sparkles className="w-3 h-3" />
                        Signature
                      </span>
                    )}

                    {/* Bottom Duration Pill + Hover Hint */}
                    <div className="absolute bottom-3.5 left-3.5 right-3.5 flex items-center justify-between">
                      <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-espressoDeep/75 backdrop-blur text-[11px] font-medium text-ivory">
                        <Clock className="w-3 h-3 text-champagne" />
                        {formatDuration(service.durationMin)}
                      </span>
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-ivory/95 text-[10px] font-semibold uppercase tracking-[0.14em] text-espresso opacity-100 sm:opacity-0 sm:translate-y-2 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 transition-all duration-300">
                        <Eye className="w-3 h-3" /> Quick View
                      </span>
                    </div>
                  </button>

                  {/* Card Body */}
                  <div className="p-6 flex-1 flex flex-col">
                    <button
                      type="button"
                      onClick={() => setActiveModal(service)}
                      className="text-left"
                    >
                      <h2 className="font-serif text-[26px] font-medium text-espresso leading-snug group-hover:text-champagneDark transition-colors">
                        {service.name}
                      </h2>
                    </button>
                    <p className="text-xs text-taupe leading-relaxed mt-2.5 line-clamp-2 flex-1">
                      {service.description}
                    </p>

                    <div className="mt-4 flex flex-wrap gap-1.5 text-[10px] text-taupe">
                      <span className="bg-cream px-2.5 py-1 border border-borderWarm">Consultation</span>
                      <span className="bg-cream px-2.5 py-1 border border-borderWarm">Finishing</span>
                    </div>

                    <div className="mt-5 pt-4 border-t border-borderWarm flex items-center justify-between gap-3">
                      <div>
                        <div className="font-serif text-2xl font-medium text-espresso leading-none">
                          {formatINR(service.price)}
                        </div>
                        <div className="text-[10px] text-taupe uppercase tracking-wider mt-1">
                          Base · +18% GST
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => toggleSelect(service.id)}
                          className={cn(
                            'inline-flex items-center gap-1 px-3 py-2.5 text-[10px] font-semibold uppercase tracking-[0.12em] border transition-all',
                            isAdded
                              ? 'bg-espresso text-ivory border-espresso'
                              : 'bg-ivory text-espresso border-borderWarm hover:border-espresso'
                          )}
                        >
                          {isAdded ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />}
                          {isAdded ? 'Added' : 'Add'}
                        </button>
                        <Link
                          href={`/book?service=${service.id}`}
                          className="btn-gold py-2.5 px-3.5 text-[10px]"
                        >
                          Book
                        </Link>
                      </div>
                    </div>
                  </div>
                </motion.article>
              );
            })}
          </div>
        )}
      </div>

      {/* Luxury Quick-View Ritual Detail Modal */}
      <AnimatePresence>
        {activeModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setActiveModal(null)}
            className="fixed inset-0 z-50 bg-espressoDeep/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ opacity: 0, y: 24, scale: 0.97 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 16, scale: 0.98 }}
              transition={{ duration: 0.28, ease: LUXE_EASE }}
              onClick={(e) => e.stopPropagation()}
              className="relative bg-ivory border border-champagne/40 shadow-2xl max-w-4xl w-full grid grid-cols-1 md:grid-cols-12 overflow-y-auto md:overflow-hidden max-h-[90vh]"
            >
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Close ritual modal"
                className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-ivory/90 border border-borderWarm flex items-center justify-center text-espresso hover:bg-espresso hover:text-ivory transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Left Editorial Photo */}
              <div className="md:col-span-5 relative min-h-[240px] bg-cream">
                <img
                  src={activeModal.image}
                  alt={activeModal.name}
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-espressoDeep/60 via-transparent to-transparent" />
                {activeModal.featured && (
                  <span className="absolute top-4 left-4 inline-flex items-center gap-1 px-3 py-1 bg-espresso/90 text-[10px] font-semibold uppercase tracking-[0.16em] text-champagne border border-champagne/40">
                    <Sparkles className="w-3 h-3" /> Signature Ritual
                  </span>
                )}
              </div>

              {/* Right Details */}
              <div className="md:col-span-7 p-6 sm:p-9 overflow-y-auto flex flex-col">
                <div className="flex items-center gap-3 text-[11px] font-semibold uppercase tracking-[0.18em] text-champagneDark">
                  <span>{activeModal.category}</span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-1 text-taupe">
                    <Clock className="w-3.5 h-3.5" />
                    {formatDuration(activeModal.durationMin)}
                  </span>
                </div>

                <h2 className="font-serif text-3xl sm:text-4xl font-normal text-espresso mt-2 leading-tight">
                  {activeModal.name}
                </h2>
                <p className="text-sm text-taupe leading-relaxed mt-3">
                  {activeModal.description}
                </p>

                <div className="mt-6 pt-5 border-t border-borderWarm">
                  <div className="text-[10px] font-semibold uppercase tracking-[0.2em] text-champagneDark mb-3">
                    Included In This Ritual
                  </div>
                  <ul className="space-y-2">
                    {RITUAL_INCLUDES.map((item) => (
                      <li key={item} className="flex items-center gap-2.5 text-xs text-espresso">
                        <span className="w-4 h-4 rounded-full bg-cream border border-champagne/60 flex items-center justify-center shrink-0">
                          <Check className="w-2.5 h-2.5 text-champagneDark" strokeWidth={2.6} />
                        </span>
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Transparent Price Box */}
                <div className="mt-6 bg-cream border border-borderWarm p-4 space-y-1.5 text-xs">
                  <div className="flex justify-between text-taupe">
                    <span>Base Rate</span>
                    <span>{formatINR(activeModal.price)}</span>
                  </div>
                  <div className="flex justify-between text-taupe">
                    <span>GST (18%)</span>
                    <span>{formatINR(Math.round(activeModal.price * 0.18))}</span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-borderWarm text-base font-semibold text-espresso">
                    <span>Total Payable</span>
                    <span>{formatINR(activeModal.price + Math.round(activeModal.price * 0.18))}</span>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap gap-3">
                  <Link
                    href={`/book?service=${activeModal.id}`}
                    className="btn-primary flex-1 min-w-[160px]"
                  >
                    <Calendar className="w-4 h-4" />
                    Reserve This Ritual
                  </Link>
                  <button
                    type="button"
                    onClick={() => toggleSelect(activeModal.id)}
                    className="btn-outline px-5"
                  >
                    {selectedIds.includes(activeModal.id) ? (
                      <>
                        <Check className="w-4 h-4" /> Added
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" /> Add to Visit
                      </>
                    )}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Multi-Service Selection Bar */}
      <AnimatePresence>
        {selectedServices.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 40 }}
            transition={{ duration: 0.3, ease: LUXE_EASE }}
            className="fixed bottom-4 sm:bottom-5 left-1/2 -translate-x-1/2 z-40 w-[94vw] max-w-3xl bg-espresso text-ivory border border-champagne/60 shadow-2xl px-4 sm:px-5 py-3 sm:py-3.5 flex flex-wrap items-center justify-between gap-3"
          >
            <div>
              <div className="text-[10px] font-semibold uppercase tracking-[0.18em] text-champagne">
                {selectedServices.length} {selectedServices.length === 1 ? 'Ritual' : 'Rituals'} Selected
              </div>
              <div className="text-xs sm:text-sm font-medium">
                {formatDuration(selectedDuration)} · <strong>{formatINR(selectedSubtotal)}</strong>{' '}
                <span className="text-ivory/60 text-xs">+ GST</span>
              </div>
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3 w-full sm:w-auto">
              <button
                type="button"
                onClick={() => setSelectedIds([])}
                className="text-xs text-ivory/70 hover:text-ivory underline underline-offset-4"
              >
                Clear
              </button>
              <Link
                href={`/book?services=${encodeURIComponent(selectedIds.join(','))}`}
                className="btn-gold py-2.5 px-5 text-[11px]"
              >
                Continue to Booking
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
