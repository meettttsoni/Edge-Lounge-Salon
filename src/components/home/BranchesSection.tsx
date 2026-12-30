'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowUpRight, Calendar, MapPin, Phone } from 'lucide-react';
import { ScrollReveal } from '@/components/ui/MotionEffects';

const BRANCHES = [
  {
    id: 'bodakdev',
    name: 'Bodakdev · Sindhu Bhavan',
    badge: 'Flagship · 4.7 ★',
    reviews: '900+ Ratings',
    address: 'Block-A, Shilp Aaron, A/6, Sindhu Bhavan Marg, Bodakdev, Ahmedabad 380059',
    phone: '+91 76008 18768',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Edge+The+Lounge+Salon+Shilp+Aaron+Sindhu+Bhavan+Bodakdev+Ahmedabad'
  },
  {
    id: 'nehrunagar',
    name: 'Nehrunagar · Ambawadi',
    badge: 'West · 4.8 ★',
    reviews: '230+ Ratings',
    address: '19, Saptkiran Society, Nehru Nagar Circle, L Colony, Ambawadi, Ahmedabad 380015',
    phone: '+91 95586 11184',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Edge+The+Lounge+Salon+Nehru+Nagar+Circle+Ambawadi+Ahmedabad'
  },
  {
    id: 'navrangpura',
    name: 'Navrangpura · C.G. Road',
    badge: 'Central · 4.6 ★',
    reviews: '300+ Ratings',
    address: '102, Princess Lane Complex, Swastik Cross Road, C.G. Road, Navrangpura, Ahmedabad 380009',
    phone: '+91 74330 21482',
    mapUrl: 'https://www.google.com/maps/search/?api=1&query=Edge+The+Lounge+Salon+Princess+Lane+CG+Road+Navrangpura+Ahmedabad'
  }
];

export default function BranchesSection() {
  return (
    <section className="max-w-7xl mx-auto px-5 py-20">
      <ScrollReveal>
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
          <div>
            <span className="kicker">Our Ahmedabad Lounges</span>
            <h2 className="font-serif text-4xl sm:text-5xl font-normal text-espresso mt-2">
              Visit <em className="italic text-champagneDark">EDGE</em> near you
            </h2>
          </div>
          <span className="text-xs uppercase tracking-[0.16em] text-taupe">
            Open Daily · 10:00 AM – 8:30 PM
          </span>
        </div>
      </ScrollReveal>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {BRANCHES.map((branch, idx) => (
          <ScrollReveal key={branch.id} delay={idx * 0.08}>
            <article className="bg-white border border-borderWarm p-7 h-full flex flex-col justify-between transition-all duration-300 hover:border-champagneDark hover:shadow-lg">
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="text-[10px] font-semibold uppercase tracking-[0.2em] text-champagneDark bg-cream px-2.5 py-1 border border-borderWarm">
                    {branch.badge}
                  </span>
                  <span className="text-[10px] uppercase tracking-[0.14em] text-taupe">{branch.reviews}</span>
                </div>
                <h3 className="font-serif text-2xl font-medium text-espresso mb-3">
                  {branch.name}
                </h3>
                <p className="text-xs text-taupe leading-relaxed flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-champagneDark shrink-0 mt-0.5" />
                  <span>{branch.address}</span>
                </p>
                <a
                  href={`tel:${branch.phone.replace(/\s+/g, '')}`}
                  className="mt-3 inline-flex items-center gap-2 text-xs font-medium text-espresso hover:text-champagneDark transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-champagneDark" />
                  {branch.phone}
                </a>
              </div>

              <div className="mt-6 pt-4 border-t border-borderWarm flex items-center justify-between gap-3">
                <a
                  href={branch.mapUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-taupe hover:text-espresso"
                >
                  Directions
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
                <Link href="/book" className="btn-primary py-2 px-4 text-[10px]">
                  <Calendar className="w-3 h-3" />
                  Book Slot
                </Link>
              </div>
            </article>
          </ScrollReveal>
        ))}
      </div>
    </section>
  );
}
