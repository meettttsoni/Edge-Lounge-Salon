'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Calendar, Clock, RefreshCw, X } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import type { Booking } from '@/lib/types';
import {
  BOOKING_BADGE_STYLES,
  cn,
  formatDuration,
  formatINR,
  getNextDays
} from '@/lib/utils';

export default function AppointmentsPage() {
  const { user, loading: authLoading } = useAuth();
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [rescheduleTarget, setRescheduleTarget] = useState<Booking | null>(null);
  const [newDate, setNewDate] = useState(getNextDays(1)[0].iso);
  const [slots, setSlots] = useState<Array<{ time: string; available: boolean }>>([]);
  const [newSlot, setNewSlot] = useState('');
  const [busyId, setBusyId] = useState('');
  const [message, setMessage] = useState('');

  const days = getNextDays(14);

  const fetchBookings = useCallback(async () => {
    if (!user) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const res = await fetch('/api/bookings', { cache: 'no-store' });
      const data = await res.json();
      setBookings(data.bookings || []);
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    if (!authLoading) fetchBookings();
  }, [authLoading, fetchBookings]);

  useEffect(() => {
    if (!rescheduleTarget) return;
    setNewSlot('');
    fetch(
      `/api/availability?stylistId=${encodeURIComponent(rescheduleTarget.stylistId)}&date=${encodeURIComponent(newDate)}&excludeId=${encodeURIComponent(rescheduleTarget.id)}`,
      { cache: 'no-store' }
    )
      .then((r) => r.json())
      .then((d) => setSlots(d.slots || []))
      .catch(() => setSlots([]));
  }, [rescheduleTarget, newDate]);

  const handleCancel = async (booking: Booking) => {
    if (!window.confirm(`Cancel appointment #${booking.bookingCode}?`)) return;
    setBusyId(booking.id);
    try {
      const res = await fetch(`/api/bookings/${booking.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'cancel' })
      });
      const data = await res.json();
      if (res.ok) {
        setBookings((prev) => prev.map((b) => (b.id === booking.id ? data.booking : b)));
        setMessage(`Appointment #${booking.bookingCode} cancelled.`);
      } else {
        setMessage(data.message || 'Could not cancel.');
      }
    } finally {
      setBusyId('');
    }
  };

  const handleReschedule = async () => {
    if (!rescheduleTarget || !newSlot) return;
    setBusyId(rescheduleTarget.id);
    try {
      const res = await fetch(`/api/bookings/${rescheduleTarget.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'reschedule', date: newDate, timeSlot: newSlot })
      });
      const data = await res.json();
      if (res.ok) {
        setBookings((prev) => prev.map((b) => (b.id === rescheduleTarget.id ? data.booking : b)));
        setMessage(`Rescheduled #${rescheduleTarget.bookingCode} to ${newDate} at ${newSlot}.`);
        setRescheduleTarget(null);
      } else {
        setMessage(data.message || 'Slot unavailable.');
      }
    } finally {
      setBusyId('');
    }
  };

  if (!authLoading && !user) {
    return (
      <div className="max-w-lg mx-auto px-5 py-24 text-center">
        <div className="bg-white border border-borderWarm p-10">
          <Calendar className="w-8 h-8 text-champagneDark mx-auto mb-4" strokeWidth={1.5} />
          <h1 className="font-serif text-3xl text-espresso">Sign in to view appointments</h1>
          <p className="text-sm text-taupe mt-2 mb-6">
            Access your upcoming bookings, reschedule open slots, or review past visits.
          </p>
          <Link href="/signin?next=/appointments" className="btn-primary">
            Sign In
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-5 py-14">
      <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
        <div>
          <span className="kicker">Member Schedule</span>
          <h1 className="font-serif text-4xl sm:text-5xl font-normal text-espresso mt-1.5">
            My <em className="italic">Appointments</em>
          </h1>
        </div>
        <div className="flex gap-2">
          <button type="button" onClick={fetchBookings} className="btn-outline py-2.5 px-4 text-[10px]">
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
          <Link href="/book" className="btn-primary py-2.5 px-4 text-[10px]">
            + New Booking
          </Link>
        </div>
      </div>

      {message && (
        <div className="mb-6 bg-cream border border-champagne px-4 py-3 text-sm text-espresso flex justify-between items-center">
          <span>{message}</span>
          <button type="button" onClick={() => setMessage('')}><X className="w-4 h-4" /></button>
        </div>
      )}

      {loading ? (
        <div className="h-48 bg-cream animate-pulse border border-borderWarm" />
      ) : bookings.length === 0 ? (
        <div className="bg-white border border-borderWarm p-14 text-center">
          <p className="font-serif text-3xl text-espresso">No appointments yet</p>
          <p className="text-sm text-taupe mt-2 mb-6">
            Your confirmed bookings and stylist schedule will appear right here.
          </p>
          <Link href="/book" className="btn-primary">
            Reserve Your First Ritual
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {bookings.map((bk) => {
            const modifiable = !['Completed', 'Cancelled'].includes(bk.status);
            return (
              <article key={bk.id} className="bg-white border border-borderWarm overflow-hidden">
                <div className="bg-cream/80 px-6 py-4 border-b border-borderWarm flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="font-serif font-medium tracking-wide text-2xl text-espresso">
                      Booking #{bk.bookingCode}
                    </div>
                    <div className="text-xs text-taupe flex items-center gap-3 mt-0.5">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="w-3.5 h-3.5" /> {bk.date}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> {bk.timeSlot}
                      </span>
                    </div>
                  </div>
                  <span
                    className={cn(
                      'px-3 py-1 text-[11px] font-semibold rounded-full border',
                      BOOKING_BADGE_STYLES[bk.status]
                    )}
                  >
                    {bk.status}
                  </span>
                </div>

                <div className="p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
                  <div className="space-y-1.5 text-sm">
                    <div className="text-espresso font-medium">
                      {bk.services.map((s) => s.name).join(' · ')}
                    </div>
                    <div className="text-xs text-taupe">
                      Specialist: <strong className="text-espresso">{bk.stylistName}</strong> · Duration:{' '}
                      {formatDuration(bk.totalDurationMin)}
                    </div>
                    {bk.notes && (
                      <div className="text-xs text-taupe italic">Note: &ldquo;{bk.notes}&rdquo;</div>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 shrink-0">
                    <div className="text-right mr-2">
                      <div className="text-lg font-semibold text-espresso">{formatINR(bk.totalAmount)}</div>
                      <div className="text-[10px] text-taupe uppercase">incl. 18% GST</div>
                    </div>
                    {modifiable && (
                      <>
                        <button
                          type="button"
                          disabled={busyId === bk.id}
                          onClick={() => {
                            setRescheduleTarget(bk);
                            setNewDate(bk.date);
                          }}
                          className="btn-outline py-2 px-4 text-[10px]"
                        >
                          Reschedule
                        </button>
                        <button
                          type="button"
                          disabled={busyId === bk.id}
                          onClick={() => handleCancel(bk)}
                          className="px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.14em] border border-rose-200 text-rose-800 hover:bg-rose-50"
                        >
                          Cancel
                        </button>
                      </>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Reschedule Modal */}
      {rescheduleTarget && (
        <div className="fixed inset-0 z-50 bg-espressoDeep/60 flex items-center justify-center p-4">
          <div className="bg-ivory border border-borderWarm max-w-lg w-full p-5 sm:p-6 max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="font-serif text-2xl text-espresso">Reschedule Appointment</h3>
                <p className="text-xs text-taupe">
                  #{rescheduleTarget.bookingCode} with {rescheduleTarget.stylistName}
                </p>
              </div>
              <button type="button" onClick={() => setRescheduleTarget(null)}>
                <X className="w-5 h-5 text-taupe" />
              </button>
            </div>

            <div className="flex gap-2 overflow-x-auto pb-3 mb-4">
              {days.map((d) => (
                <button
                  key={d.iso}
                  type="button"
                  onClick={() => setNewDate(d.iso)}
                  className={cn(
                    'shrink-0 w-14 py-2 border text-center text-xs',
                    newDate === d.iso ? 'bg-espresso text-ivory border-espresso' : 'bg-white border-borderWarm'
                  )}
                >
                  <div className="text-[9px] uppercase opacity-75">{d.dayShort}</div>
                  <div className="font-serif text-lg">{d.dateNum}</div>
                </button>
              ))}
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-52 overflow-y-auto mb-5">
              {slots.map((slot) => (
                <button
                  key={slot.time}
                  type="button"
                  disabled={!slot.available}
                  onClick={() => setNewSlot(slot.time)}
                  className={cn(
                    'py-2 border text-xs',
                    !slot.available && 'bg-stone-100 text-stone-400 line-through cursor-not-allowed',
                    slot.available && newSlot !== slot.time && 'bg-white border-borderWarm hover:border-espresso',
                    newSlot === slot.time && 'bg-espresso text-ivory border-espresso font-semibold'
                  )}
                >
                  {slot.time}
                </button>
              ))}
            </div>

            <div className="flex justify-end gap-2">
              <button type="button" onClick={() => setRescheduleTarget(null)} className="btn-outline py-2 px-4 text-[10px]">
                Close
              </button>
              <button
                type="button"
                disabled={!newSlot || busyId === rescheduleTarget.id}
                onClick={handleReschedule}
                className="btn-primary py-2 px-5 text-[10px]"
              >
                Confirm New Slot
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
