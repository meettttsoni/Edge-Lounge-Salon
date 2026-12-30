'use client';

import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Printer,
  Star
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useAuth } from '@/context/AuthContext';
import PhoneInput from '@/components/ui/PhoneInput';
import { formatPhoneWithCode, parseStoredPhone, validatePhoneParts } from '@/lib/phoneCountries';
import type { Booking, SalonService, Stylist } from '@/lib/types';
import { cn, formatDuration, formatINR, getNextDays } from '@/lib/utils';

const STEPS = ['Services', 'Stylist', 'Date & Time', 'Confirm'];

function BookingWizardInner() {
  const router = useRouter();
  const params = useSearchParams();
  const { user, loading: authLoading } = useAuth();

  const [step, setStep] = useState(0);
  const [services, setServices] = useState<SalonService[]>([]);
  const [stylists, setStylists] = useState<Stylist[]>([]);
  const [selectedServiceIds, setSelectedServiceIds] = useState<string[]>([]);
  const [stylistId, setStylistId] = useState<string>('');
  const [date, setDate] = useState<string>(() => getNextDays(1)[0].iso);
  const [slots, setSlots] = useState<Array<{ time: string; available: boolean }>>([]);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [timeSlot, setTimeSlot] = useState<string>('');
  const [phoneCountry, setPhoneCountry] = useState('IN');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState<Booking | null>(null);
  const hasMountedRef = useRef(false);
  const hasPrefilledPhoneRef = useRef(false);

  // Smoothly scroll back to top whenever step changes or booking completes
  useEffect(() => {
    if (!hasMountedRef.current) {
      hasMountedRef.current = true;
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, [step, confirmed]);

  const days = useMemo(() => getNextDays(14), []);

  useEffect(() => {
    Promise.all([
      fetch('/api/services').then((r) => r.json()),
      fetch('/api/stylists').then((r) => r.json())
    ])
      .then(([sData, stData]) => {
        const svcList: SalonService[] = sData.services || [];
        const styList: Stylist[] = stData.stylists || [];
        setServices(svcList);
        setStylists(styList);

        const preServices = params.get('services');
        const preService = params.get('service');
        if (preServices) {
          const validIds = preServices
            .split(',')
            .filter((id) => svcList.some((s) => s.id === id));
          if (validIds.length > 0) setSelectedServiceIds(validIds);
        } else if (preService && svcList.some((s) => s.id === preService)) {
          setSelectedServiceIds([preService]);
        }
        const preStylist = params.get('stylist');
        if (preStylist && styList.some((st) => st.id === preStylist)) {
          setStylistId(preStylist);
        } else if (styList[0]) {
          setStylistId(styList[0].id);
        }
      })
      .catch(() => {});
  }, [params]);

  useEffect(() => {
    if (user?.phone && !hasPrefilledPhoneRef.current) {
      hasPrefilledPhoneRef.current = true;
      const parsed = parseStoredPhone(user.phone);
      setPhoneCountry(parsed.iso);
      setPhone(parsed.national);
    }
  }, [user]);

  // Fetch live slot availability whenever stylist or date changes
  useEffect(() => {
    if (!stylistId || !date) return;
    let active = true;
    setSlotsLoading(true);
    setTimeSlot('');
    fetch(`/api/availability?stylistId=${encodeURIComponent(stylistId)}&date=${encodeURIComponent(date)}`, {
      cache: 'no-store'
    })
      .then((r) => r.json())
      .then((data) => {
        if (active) setSlots(data.slots || []);
      })
      .catch(() => {
        if (active) setSlots([]);
      })
      .finally(() => {
        if (active) setSlotsLoading(false);
      });
    return () => {
      active = false;
    };
  }, [stylistId, date]);

  const selectedServices = useMemo(
    () => services.filter((s) => selectedServiceIds.includes(s.id)),
    [services, selectedServiceIds]
  );
  const selectedStylist = stylists.find((st) => st.id === stylistId) || null;
  const subtotal = selectedServices.reduce((sum, s) => sum + s.price, 0);
  const gst = Math.round(subtotal * 0.18);
  const total = subtotal + gst;
  const totalDuration = selectedServices.reduce((sum, s) => sum + s.durationMin, 0);

  const toggleService = (id: string) => {
    setSelectedServiceIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleConfirm = async () => {
    setError('');
    if (!user) {
      router.push(`/signin?next=${encodeURIComponent('/book')}`);
      return;
    }
    const phoneErr = validatePhoneParts(phoneCountry, phone);
    if (phoneErr) {
      setError(phoneErr);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          serviceIds: selectedServiceIds,
          stylistId,
          date,
          timeSlot,
          customerPhone: formatPhoneWithCode(phoneCountry, phone),
          notes: notes.trim()
        })
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.message || 'Could not confirm booking.');
        if (res.status === 409) {
          // Refresh live availability if slot was just taken!
          const avail = await fetch(
            `/api/availability?stylistId=${encodeURIComponent(stylistId)}&date=${encodeURIComponent(date)}`,
            { cache: 'no-store' }
          ).then((r) => r.json());
          setSlots(avail.slots || []);
          setTimeSlot('');
          setStep(2);
        }
        return;
      }
      setConfirmed(data.booking);
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmed) {
    return (
      <div className="max-w-2xl mx-auto px-5 py-16">
        <div className="bg-white border border-borderWarm p-8 sm:p-10 text-center">
          <div className="w-14 h-14 mx-auto rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-800 mb-5">
            <CheckCircle2 className="w-7 h-7" />
          </div>
          <span className="kicker">Confirmed</span>
          <h1 className="font-serif text-4xl font-normal text-espresso mt-2">
            We look forward to seeing you
          </h1>
          <p className="text-sm text-taupe mt-2">
            Booking code <strong className="text-espresso">#{confirmed.bookingCode}</strong> · Confirmation saved to your account
          </p>

          <div className="mt-8 text-left border-t border-b border-borderWarm py-6 space-y-3 text-sm">
            <div className="flex justify-between">
              <span className="text-taupe">Guest</span>
              <span className="font-medium text-espresso">{confirmed.customerName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-taupe">Stylist</span>
              <span className="font-medium text-espresso">{confirmed.stylistName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-taupe">Date &amp; Time</span>
              <span className="font-medium text-espresso">
                {confirmed.date} · {confirmed.timeSlot}
              </span>
            </div>
            <div className="flex justify-between">
              <span className="text-taupe">Services</span>
              <span className="font-medium text-espresso text-right">
                {confirmed.services.map((s) => s.name).join(', ')}
              </span>
            </div>
            <div className="flex justify-between pt-3 border-t border-borderWarm text-base">
              <span className="font-semibold text-espresso">Total (incl. 18% GST)</span>
              <span className="font-semibold text-espresso">{formatINR(confirmed.totalAmount)}</span>
            </div>
          </div>

          <div className="no-print mt-8 flex flex-wrap justify-center gap-3">
            <button type="button" onClick={() => window.print()} className="btn-outline">
              <Printer className="w-4 h-4" />
              Print Slip
            </button>
            <Link href="/appointments" className="btn-primary">
              View My Appointments
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-5 py-12">
      <div className="mb-8">
        <span className="kicker">Online Concierge</span>
        <h1 className="font-serif text-4xl sm:text-5xl font-normal text-espresso mt-1.5">
          Reserve your <em className="italic">appointment</em>
        </h1>
      </div>

      {/* Editorial Hairline Couture Stepper (No numbers, serif luxury) */}
      <nav
        aria-label="Booking steps"
        className="mb-10 border-b border-borderWarm"
      >
        <div className="flex flex-wrap sm:flex-nowrap items-center justify-between gap-2 sm:gap-5">
          {STEPS.map((label, idx) => {
            const done = idx < step;
            const active = idx === step;
            return (
              <React.Fragment key={label}>
                <button
                  type="button"
                  disabled={idx > step}
                  onClick={() => idx < step && setStep(idx)}
                  className={cn(
                    'relative py-3.5 px-1.5 sm:px-2.5 inline-flex items-center gap-2 sm:gap-2.5 transition-colors duration-300 group whitespace-nowrap',
                    idx <= step ? 'cursor-pointer' : 'cursor-default'
                  )}
                >
                  {/* Status emblem — tiny champagne diamond (active) or gold check (done) */}
                  {done ? (
                    <span className="w-5 h-5 rounded-full bg-champagne/20 border border-champagneDark/40 text-champagneDark flex items-center justify-center shrink-0 transition-transform group-hover:scale-105">
                      <Check className="w-3 h-3" strokeWidth={2.5} />
                    </span>
                  ) : active ? (
                    <span className="w-2 h-2 rotate-45 bg-champagneDark ring-4 ring-champagne/30 shrink-0" />
                  ) : (
                    <span className="w-1.5 h-1.5 rotate-45 bg-borderWarm shrink-0" />
                  )}

                  <span
                    className={cn(
                      'font-serif text-base sm:text-[21px] tracking-[0.02em] transition-colors duration-300',
                      active
                        ? 'text-espresso italic font-medium'
                        : done
                          ? 'text-espresso/80 group-hover:text-champagneDark'
                          : 'text-taupe/50'
                    )}
                  >
                    {label}
                  </span>

                  {/* Sliding champagne-gold underline */}
                  {active && (
                    <motion.span
                      layoutId="coutureStepUnderline"
                      transition={{ type: 'spring', stiffness: 320, damping: 30 }}
                      className="absolute left-0 right-0 bottom-0 h-[2px] bg-gradient-to-r from-champagneDark via-champagne to-champagneDark"
                    />
                  )}
                  {done && (
                    <span className="absolute left-0 right-0 bottom-0 h-[1.5px] bg-champagneDark/40" />
                  )}
                </button>

                {idx < STEPS.length - 1 && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      'hidden sm:block flex-1 h-[1px] min-w-[20px] transition-colors duration-500',
                      idx < step
                        ? 'bg-gradient-to-r from-champagneDark/50 to-champagne/40'
                        : 'bg-borderWarm'
                    )}
                  />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </nav>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Main Wizard Panel */}
        <motion.div
          key={step}
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="lg:col-span-8 bg-white border border-borderWarm p-6 sm:p-8"
        >
          {error && (
            <div className="mb-6 flex items-start gap-2.5 bg-rose-50 border border-rose-200 text-rose-800 px-4 py-3 text-sm">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Step 1: Select Services */}
          {step === 0 && (
            <div>
              <h2 className="font-serif text-3xl text-espresso mb-1">Choose your rituals</h2>
              <p className="text-xs text-taupe mb-6">Select one or more services to combine into a single visit.</p>
              <div className="space-y-3">
                {services.map((service) => {
                  const active = selectedServiceIds.includes(service.id);
                  return (
                    <button
                      key={service.id}
                      type="button"
                      onClick={() => toggleService(service.id)}
                      className={cn(
                        'w-full text-left p-4 border flex items-center gap-4 transition-all',
                        active
                          ? 'border-espresso bg-cream/60 shadow-sm'
                          : 'border-borderWarm hover:border-espresso/40'
                      )}
                    >
                      <img
                        src={service.image}
                        alt={service.name}
                        className="w-16 h-16 object-cover shrink-0 bg-cream"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="text-[10px] font-semibold uppercase tracking-[0.14em] text-champagneDark">
                          {service.category} · {formatDuration(service.durationMin)}
                        </div>
                        <div className="font-serif text-xl text-espresso truncate">{service.name}</div>
                        <div className="text-xs text-taupe line-clamp-1">{service.description}</div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-semibold text-sm text-espresso">{formatINR(service.price)}</div>
                        <div
                          className={cn(
                            'mt-1 w-6 h-6 rounded-full border ml-auto flex items-center justify-center',
                            active ? 'bg-espresso border-espresso text-ivory' : 'border-borderWarm'
                          )}
                        >
                          {active && <Check className="w-3.5 h-3.5" />}
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 2: Select Stylist */}
          {step === 1 && (
            <div>
              <h2 className="font-serif text-3xl text-espresso mb-1">Select your specialist</h2>
              <p className="text-xs text-taupe mb-6">Each artist displays real-time open slots in the next step.</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {stylists.map((stylist) => {
                  const active = stylistId === stylist.id;
                  return (
                    <button
                      key={stylist.id}
                      type="button"
                      onClick={() => setStylistId(stylist.id)}
                      className={cn(
                        'text-left border p-4 flex items-start gap-4 transition-all',
                        active ? 'border-espresso bg-cream/60 shadow-sm' : 'border-borderWarm hover:border-espresso/40'
                      )}
                    >
                      <img
                        src={stylist.image}
                        alt={stylist.name}
                        className="w-16 h-20 object-cover object-top shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <div className="font-serif text-xl text-espresso">{stylist.name}</div>
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-champagneDark">
                            <Star className="w-3 h-3 fill-champagne text-champagne" />
                            {stylist.rating.toFixed(1)}
                          </span>
                        </div>
                        <div className="text-[10px] uppercase tracking-[0.14em] text-champagneDark font-semibold">
                          {stylist.role}
                        </div>
                        <p className="text-xs text-taupe mt-1.5 line-clamp-2">{stylist.bio}</p>
                        <div className="text-[11px] text-taupe mt-2">{stylist.workingDays}</div>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Step 3: Date & Live Time Slot */}
          {step === 2 && (
            <div>
              <h2 className="font-serif text-3xl text-espresso mb-1">Choose date &amp; time</h2>
              <p className="text-xs text-taupe mb-6">
                Showing live availability for <strong className="text-espresso">{selectedStylist?.name}</strong>. Already booked slots are automatically disabled.
              </p>

              {/* 14-day horizontal date picker */}
              <div className="flex gap-2 overflow-x-auto pb-3 mb-7">
                {days.map((d) => {
                  const active = d.iso === date;
                  return (
                    <button
                      key={d.iso}
                      type="button"
                      onClick={() => setDate(d.iso)}
                      className={cn(
                        'shrink-0 w-16 py-3 border text-center transition-all',
                        active
                          ? 'bg-espresso text-ivory border-espresso'
                          : 'bg-ivory text-espresso border-borderWarm hover:border-espresso'
                      )}
                    >
                      <div className="text-[10px] uppercase tracking-wider opacity-75">{d.dayShort}</div>
                      <div className="font-serif text-2xl leading-tight">{d.dateNum}</div>
                      <div className="text-[10px] opacity-75">{d.monthShort}</div>
                    </button>
                  );
                })}
              </div>

              <div className="label-luxe">Available Time Slots</div>
              {slotsLoading ? (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="h-11 bg-cream animate-pulse border border-borderWarm" />
                  ))}
                </div>
              ) : (
                <div className="grid grid-cols-3 sm:grid-cols-4 gap-2.5">
                  {slots.map((slot) => {
                    const selected = timeSlot === slot.time;
                    return (
                      <button
                        key={slot.time}
                        type="button"
                        disabled={!slot.available}
                        onClick={() => setTimeSlot(slot.time)}
                        className={cn(
                          'py-3 px-2 border text-xs font-medium transition-all',
                          !slot.available &&
                            'bg-stone-100 text-stone-400 border-stone-200 line-through cursor-not-allowed',
                          slot.available && !selected && 'bg-white text-espresso border-borderWarm hover:border-espresso',
                          selected && 'bg-espresso text-ivory border-espresso font-semibold'
                        )}
                      >
                        {slot.time}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Step 4: Confirm Details */}
          {step === 3 && (
            <div>
              <h2 className="font-serif text-3xl text-espresso mb-1">Confirm your visit</h2>
              <p className="text-xs text-taupe mb-6">
                {user
                  ? `Booking as ${user.name} (${user.email}). Your selected slot will be locked immediately.`
                  : 'Please sign in or create an account to lock your appointment slot.'}
              </p>

              {!authLoading && !user ? (
                <div className="bg-cream border border-borderWarm p-6 text-center">
                  <p className="font-serif text-2xl text-espresso mb-2">Member sign in required</p>
                  <p className="text-xs text-taupe mb-5">
                    Signing in lets you reschedule, cancel, and receive automated confirmation emails.
                  </p>
                  <div className="flex justify-center gap-3">
                    <Link href="/signin?next=/book" className="btn-primary">
                      Sign In
                    </Link>
                    <Link href="/signup?next=/book" className="btn-outline">
                      Create Account
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <div>
                    <label htmlFor="bk-phone" className="label-luxe">Mobile Number</label>
                    <PhoneInput
                      id="bk-phone"
                      countryIso={phoneCountry}
                      nationalNumber={phone}
                      onChange={(iso, national) => {
                        setPhoneCountry(iso);
                        setPhone(national);
                      }}
                    />
                  </div>
                  <div>
                    <label htmlFor="bk-notes" className="label-luxe">Special Notes (Optional)</label>
                    <textarea
                      id="bk-notes"
                      rows={3}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Hair texture, allergies, bridal reference, or preferred beverage..."
                      className="input-luxe"
                    />
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Footer Navigation */}
          <div className="mt-8 pt-6 border-t border-borderWarm flex items-center justify-between gap-4">
            <button
              type="button"
              disabled={step === 0}
              onClick={() => {
                setError('');
                setStep((s) => Math.max(0, s - 1));
              }}
              className="btn-outline disabled:opacity-30"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>

            {step < 3 ? (
              <button
                type="button"
                disabled={
                  (step === 0 && selectedServiceIds.length === 0) ||
                  (step === 1 && !stylistId) ||
                  (step === 2 && !timeSlot)
                }
                onClick={() => {
                  setError('');
                  setStep((s) => s + 1);
                }}
                className="btn-primary"
              >
                Continue
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting || !user}
                onClick={handleConfirm}
                className="btn-gold"
              >
                {submitting ? 'Confirming...' : `Confirm Booking · ${formatINR(total)}`}
                <Check className="w-4 h-4" />
              </button>
            )}
          </div>
        </motion.div>

        {/* Right Sticky Summary */}
        <aside className="lg:col-span-4 bg-cream border border-borderWarm p-6 lg:sticky lg:top-28">
          <h3 className="font-serif text-2xl text-espresso pb-3 border-b border-borderWarm">
            Booking Summary
          </h3>

          {selectedServices.length === 0 ? (
            <p className="text-xs text-taupe py-6">No services selected yet.</p>
          ) : (
            <ul className="divide-y divide-borderWarm text-xs py-2">
              {selectedServices.map((s) => (
                <li key={s.id} className="py-2.5 flex justify-between gap-3">
                  <div>
                    <div className="font-medium text-espresso">{s.name}</div>
                    <div className="text-taupe inline-flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3" /> {formatDuration(s.durationMin)}
                    </div>
                  </div>
                  <span className="font-semibold text-espresso shrink-0">{formatINR(s.price)}</span>
                </li>
              ))}
            </ul>
          )}

          {selectedStylist && (
            <div className="py-3 border-t border-borderWarm text-xs flex justify-between">
              <span className="text-taupe">Specialist</span>
              <span className="font-medium text-espresso">{selectedStylist.name}</span>
            </div>
          )}

          {date && timeSlot && (
            <div className="py-3 border-t border-borderWarm text-xs flex justify-between items-center">
              <span className="text-taupe inline-flex items-center gap-1">
                <Calendar className="w-3.5 h-3.5" /> Slot
              </span>
              <span className="font-medium text-espresso">{date} · {timeSlot}</span>
            </div>
          )}

          <div className="pt-4 border-t border-borderWarm space-y-1.5 text-xs">
            <div className="flex justify-between text-taupe">
              <span>Total Duration</span>
              <span>{formatDuration(totalDuration)}</span>
            </div>
            <div className="flex justify-between text-taupe">
              <span>Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            <div className="flex justify-between text-taupe">
              <span>GST (18%)</span>
              <span>{formatINR(gst)}</span>
            </div>
            <div className="flex justify-between pt-2.5 border-t border-espresso/20 text-base font-semibold text-espresso">
              <span>Total Payable</span>
              <span>{formatINR(total)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}

export default function BookPage() {
  return (
    <Suspense fallback={<div className="max-w-6xl mx-auto px-5 py-20 text-sm text-taupe">Loading booking concierge...</div>}>
      <BookingWizardInner />
    </Suspense>
  );
}
