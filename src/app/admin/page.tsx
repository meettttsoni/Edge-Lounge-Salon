'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import {
  Calendar,
  CheckCircle2,
  IndianRupee,
  Lock,
  Plus,
  RefreshCw,
  Scissors,
  ShieldCheck,
  Trash2,
  Users,
  X
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import type { Booking, BookingStatus, SalonService, ServiceCategory } from '@/lib/types';
import { BOOKING_BADGE_STYLES, BOOKING_STATUS_FLOW, cn, formatDuration, formatINR } from '@/lib/utils';

interface AdminStats {
  totalRevenue: number;
  totalBookings: number;
  todayCount: number;
  completedCount: number;
  activeServices: number;
  activeStylists: number;
  totalCustomers: number;
}

const CATEGORIES: ServiceCategory[] = ['Hair', 'Men & Kids', 'Skin & Facial', 'Bridal & Makeup', 'Nails', 'Spa & Rituals'];

export default function AdminPage() {
  const { user, loading: authLoading, isAdmin } = useAuth();
  const [tab, setTab] = useState<'bookings' | 'services'>('bookings');
  const [stats, setStats] = useState<AdminStats | null>(null);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [services, setServices] = useState<SalonService[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [toast, setToast] = useState('');
  const [showAdd, setShowAdd] = useState(false);
  const [form, setForm] = useState({
    name: '',
    category: 'Hair' as ServiceCategory,
    durationMin: 60,
    price: 2000,
    description: '',
    image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=900&q=80'
  });

  const notify = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(''), 3200);
  };

  const loadAll = useCallback(async () => {
    if (!isAdmin) {
      setLoading(false);
      return;
    }
    setLoading(true);
    try {
      const [stRes, bkRes, svRes] = await Promise.all([
        fetch('/api/admin/stats', { cache: 'no-store' }),
        fetch('/api/admin/bookings', { cache: 'no-store' }),
        fetch('/api/services', { cache: 'no-store' })
      ]);
      const [stData, bkData, svData] = await Promise.all([
        stRes.json(),
        bkRes.json(),
        svRes.json()
      ]);
      setStats(stData.stats || null);
      setBookings(bkData.bookings || []);
      setServices(svData.services || []);
    } finally {
      setLoading(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (!authLoading) loadAll();
  }, [authLoading, loadAll]);

  const updateStatus = async (bookingId: string, status: BookingStatus) => {
    const res = await fetch(`/api/admin/bookings/${bookingId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status })
    });
    const data = await res.json();
    if (res.ok) {
      setBookings((prev) => prev.map((b) => (b.id === bookingId ? data.booking : b)));
      notify(`Updated booking to ${status}.`);
      const stRes = await fetch('/api/admin/stats', { cache: 'no-store' }).then((r) => r.json());
      setStats(stRes.stats || null);
    } else {
      notify(data.message || 'Update failed.');
    }
  };

  const handleAddService = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch('/api/admin/services', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form)
    });
    const data = await res.json();
    if (res.ok) {
      setServices((prev) => [data.service, ...prev]);
      setShowAdd(false);
      setForm({
        name: '',
        category: 'Hair',
        durationMin: 60,
        price: 2000,
        description: '',
        image: 'https://images.unsplash.com/photo-1560066984-138dadb4c035?auto=format&fit=crop&w=900&q=80'
      });
      notify(`Added "${data.service.name}".`);
    } else {
      notify(data.message || 'Could not add service.');
    }
  };

  const handleDeleteService = async (service: SalonService) => {
    if (!window.confirm(`Delete "${service.name}"?`)) return;
    const res = await fetch(`/api/admin/services/${service.id}`, { method: 'DELETE' });
    if (res.ok) {
      setServices((prev) => prev.filter((s) => s.id !== service.id));
      notify('Service deleted.');
    }
  };

  if (!authLoading && (!user || !isAdmin)) {
    return (
      <div className="max-w-lg mx-auto px-5 py-24 text-center">
        <div className="bg-white border border-borderWarm p-10">
          <Lock className="w-8 h-8 text-champagneDark mx-auto mb-4" strokeWidth={1.6} />
          <h1 className="font-serif text-3xl text-espresso">Admin Access Only</h1>
          <p className="text-sm text-taupe mt-2 mb-6">
            This studio console is protected by RBAC. Sign in with an administrator account to continue.
          </p>
          <Link href="/signin?next=/admin" className="btn-primary">
            Sign In as Admin
          </Link>
        </div>
      </div>
    );
  }

  const visibleBookings =
    statusFilter === 'All' ? bookings : bookings.filter((b) => b.status === statusFilter);

  return (
    <div className="min-h-[80vh] bg-ivory">
      <div className="bg-espresso text-ivory py-10 px-5">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-end gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.22em] text-champagne mb-2">
              <ShieldCheck className="w-3.5 h-3.5" />
              RBAC Protected Studio
            </div>
            <h1 className="font-serif text-4xl sm:text-5xl font-normal">EDGE Admin Console</h1>
            <p className="text-xs text-ivory/75 mt-1">
              Signed in as {user?.email} · Manage daily bookings, stylist slots &amp; service menu
            </p>
          </div>
          <div className="flex gap-2">
            <button
              type="button"
              onClick={loadAll}
              className="inline-flex items-center gap-2 border border-ivory/30 px-4 py-2.5 text-xs hover:bg-ivory/10"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Refresh
            </button>
            <button
              type="button"
              onClick={() => {
                setTab('services');
                setShowAdd(true);
              }}
              className="btn-gold py-2.5 px-4 text-[11px]"
            >
              <Plus className="w-3.5 h-3.5" /> Add Service
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-5 py-10">
        {loading ? (
          <div className="h-40 bg-cream animate-pulse border border-borderWarm" />
        ) : (
          <>
            {/* KPIs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
              <div className="bg-white border border-borderWarm p-5">
                <div className="flex justify-between text-[11px] uppercase tracking-[0.14em] text-taupe font-semibold">
                  <span>Revenue</span>
                  <IndianRupee className="w-4 h-4 text-champagneDark" />
                </div>
                <div className="font-serif font-medium tracking-tight text-3xl sm:text-4xl text-espresso mt-2">{formatINR(stats?.totalRevenue || 0)}</div>
                <div className="text-xs text-taupe mt-1">Incl. 18% GST</div>
              </div>
              <div className="bg-white border border-borderWarm p-5">
                <div className="flex justify-between text-[11px] uppercase tracking-[0.14em] text-taupe font-semibold">
                  <span>Bookings Today</span>
                  <Calendar className="w-4 h-4 text-champagneDark" />
                </div>
                <div className="font-serif font-medium tracking-tight text-3xl sm:text-4xl text-espresso mt-2">{stats?.todayCount || 0}</div>
                <div className="text-xs text-taupe mt-1">Out of {stats?.totalBookings || 0} total</div>
              </div>
              <div className="bg-white border border-borderWarm p-5">
                <div className="flex justify-between text-[11px] uppercase tracking-[0.14em] text-taupe font-semibold">
                  <span>Completed</span>
                  <CheckCircle2 className="w-4 h-4 text-emerald-700" />
                </div>
                <div className="font-serif font-medium tracking-tight text-3xl sm:text-4xl text-espresso mt-2">{stats?.completedCount || 0}</div>
                <div className="text-xs text-taupe mt-1">{stats?.totalCustomers || 0} registered guests</div>
              </div>
              <div className="bg-white border border-borderWarm p-5">
                <div className="flex justify-between text-[11px] uppercase tracking-[0.14em] text-taupe font-semibold">
                  <span>Services &amp; Team</span>
                  <Users className="w-4 h-4 text-champagneDark" />
                </div>
                <div className="font-serif font-medium tracking-tight text-3xl sm:text-4xl text-espresso mt-2">{stats?.activeServices || 0}</div>
                <div className="text-xs text-taupe mt-1">{stats?.activeStylists || 0} active specialists</div>
              </div>
            </div>

            {/* Tabs */}
            <div className="flex gap-6 border-b border-borderWarm mb-6">
              <button
                type="button"
                onClick={() => setTab('bookings')}
                className={cn(
                  'pb-3 text-xs font-semibold uppercase tracking-[0.14em] border-b-2 transition-colors',
                  tab === 'bookings' ? 'border-espresso text-espresso' : 'border-transparent text-taupe'
                )}
              >
                Appointments ({bookings.length})
              </button>
              <button
                type="button"
                onClick={() => setTab('services')}
                className={cn(
                  'pb-3 text-xs font-semibold uppercase tracking-[0.14em] border-b-2 transition-colors inline-flex items-center gap-1.5',
                  tab === 'services' ? 'border-espresso text-espresso' : 'border-transparent text-taupe'
                )}
              >
                <Scissors className="w-3.5 h-3.5" />
                Services ({services.length})
              </button>
            </div>

            {tab === 'bookings' && (
              <div>
                <div className="flex flex-wrap gap-2 mb-5">
                  {['All', 'Confirmed', 'Checked In', 'In Progress', 'Completed', 'Cancelled'].map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStatusFilter(st)}
                      className={cn(
                        'px-3.5 py-1.5 text-xs rounded-full border',
                        statusFilter === st ? 'bg-espresso text-ivory border-espresso' : 'bg-white text-taupe border-borderWarm'
                      )}
                    >
                      {st}
                    </button>
                  ))}
                </div>

                {visibleBookings.length === 0 ? (
                  <div className="bg-white border border-borderWarm p-12 text-center text-sm text-taupe">
                    No appointments in this filter yet.
                  </div>
                ) : (
                  <div className="space-y-4">
                    {visibleBookings.map((bk) => {
                      const idx = BOOKING_STATUS_FLOW.indexOf(bk.status as (typeof BOOKING_STATUS_FLOW)[number]);
                      const next = idx !== -1 && idx < BOOKING_STATUS_FLOW.length - 1 ? BOOKING_STATUS_FLOW[idx + 1] : null;
                      return (
                        <article key={bk.id} className="bg-white border border-borderWarm p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                          <div>
                            <div className="flex items-center gap-3 flex-wrap">
                              <span className="font-serif font-medium tracking-wide text-2xl text-espresso">#{bk.bookingCode}</span>
                              <span className={cn('px-2.5 py-0.5 text-[11px] font-semibold rounded-full border', BOOKING_BADGE_STYLES[bk.status])}>
                                {bk.status}
                              </span>
                            </div>
                            <div className="text-xs text-taupe mt-1">
                              <strong className="text-espresso">{bk.customerName}</strong> · {bk.customerEmail} · +91 {bk.customerPhone}
                            </div>
                            <div className="text-xs text-espresso mt-1.5">
                              {bk.services.map((s) => s.name).join(' · ')} — <strong>{bk.stylistName}</strong>
                            </div>
                            <div className="text-xs text-taupe mt-0.5">
                              {bk.date} · {bk.timeSlot} · {formatINR(bk.totalAmount)}
                            </div>
                          </div>

                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            {next && (
                              <button
                                type="button"
                                onClick={() => updateStatus(bk.id, next)}
                                className="btn-primary py-2 px-4 text-[10px]"
                              >
                                Mark {next}
                              </button>
                            )}
                            <select
                              value={bk.status}
                              onChange={(e) => updateStatus(bk.id, e.target.value as BookingStatus)}
                              className="border border-borderWarm bg-ivory px-3 py-2 text-xs outline-none"
                            >
                              {['Confirmed', 'Checked In', 'In Progress', 'Completed', 'Cancelled'].map((st) => (
                                <option key={st} value={st}>{st}</option>
                              ))}
                            </select>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                )}
              </div>
            )}

            {tab === 'services' && (
              <div>
                {showAdd && (
                  <form onSubmit={handleAddService} className="bg-white border border-borderWarm p-6 mb-6">
                    <div className="flex justify-between items-center mb-4">
                      <h3 className="font-serif text-2xl text-espresso">Add New Service</h3>
                      <button type="button" onClick={() => setShowAdd(false)}><X className="w-5 h-5" /></button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div>
                        <label className="label-luxe">Service Name</label>
                        <input
                          required
                          className="input-luxe"
                          value={form.name}
                          onChange={(e) => setForm((p) => ({ ...p, name: e.target.value }))}
                          placeholder="e.g. Organic Hair Spa"
                        />
                      </div>
                      <div>
                        <label className="label-luxe">Category</label>
                        <select
                          className="input-luxe"
                          value={form.category}
                          onChange={(e) => setForm((p) => ({ ...p, category: e.target.value as ServiceCategory }))}
                        >
                          {CATEGORIES.map((c) => (
                            <option key={c} value={c}>{c}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="label-luxe">Price (INR)</label>
                        <input
                          type="number"
                          min={100}
                          required
                          className="input-luxe"
                          value={form.price}
                          onChange={(e) => setForm((p) => ({ ...p, price: Number(e.target.value) }))}
                        />
                      </div>
                      <div>
                        <label className="label-luxe">Duration (Minutes)</label>
                        <input
                          type="number"
                          min={15}
                          required
                          className="input-luxe"
                          value={form.durationMin}
                          onChange={(e) => setForm((p) => ({ ...p, durationMin: Number(e.target.value) }))}
                        />
                      </div>
                      <div className="sm:col-span-2">
                        <label className="label-luxe">Image URL</label>
                        <input
                          type="url"
                          required
                          className="input-luxe"
                          value={form.image}
                          onChange={(e) => setForm((p) => ({ ...p, image: e.target.value }))}
                        />
                      </div>
                      <div className="sm:col-span-2 lg:col-span-3">
                        <label className="label-luxe">Description</label>
                        <input
                          required
                          className="input-luxe"
                          value={form.description}
                          onChange={(e) => setForm((p) => ({ ...p, description: e.target.value }))}
                          placeholder="Short luxury ritual description..."
                        />
                      </div>
                    </div>
                    <div className="mt-5 flex gap-2">
                      <button type="submit" className="btn-primary py-2.5 px-5 text-[11px]">Create Service</button>
                      <button type="button" onClick={() => setShowAdd(false)} className="btn-outline py-2.5 px-5 text-[11px]">Cancel</button>
                    </div>
                  </form>
                )}

                <div className="bg-white border border-borderWarm overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-cream border-b border-borderWarm uppercase tracking-[0.12em] text-taupe">
                      <tr>
                        <th className="py-3 px-4">Service</th>
                        <th className="py-3 px-4">Category</th>
                        <th className="py-3 px-4">Duration</th>
                        <th className="py-3 px-4">Base Price</th>
                        <th className="py-3 px-4 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-borderWarm">
                      {services.map((s) => (
                        <tr key={s.id}>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-3 min-w-[220px]">
                              <img src={s.image} alt={s.name} className="w-10 h-10 object-cover bg-cream shrink-0" />
                              <span className="font-medium text-espresso">{s.name}</span>
                            </div>
                          </td>
                          <td className="py-3 px-4 text-taupe">{s.category}</td>
                          <td className="py-3 px-4 text-taupe">{formatDuration(s.durationMin)}</td>
                          <td className="py-3 px-4 font-semibold text-espresso">{formatINR(s.price)}</td>
                          <td className="py-3 px-4 text-right">
                            <button
                              type="button"
                              onClick={() => handleDeleteService(s)}
                              className="p-2 text-rose-700 hover:bg-rose-50 border border-transparent hover:border-rose-200"
                              aria-label="Delete service"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {toast && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-espresso text-ivory border border-champagne px-5 py-3 text-xs shadow-xl z-50">
          {toast}
        </div>
      )}
    </div>
  );
}
