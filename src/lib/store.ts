import { getDb, hasMongo } from './db';
import { hashPassword } from './auth';
import { SEED_SERVICES, SEED_STYLISTS } from './seedData';
import type { Booking, SalonService, Stylist, UserRecord } from './types';

// In-memory fallback store used automatically when MONGODB_URI is not set locally
interface MemoryStore {
  users: UserRecord[];
  services: SalonService[];
  stylists: Stylist[];
  bookings: Booking[];
  seeded: boolean;
}

const g = globalThis as typeof globalThis & { __lumiereMem?: MemoryStore };
if (!g.__lumiereMem) {
  g.__lumiereMem = {
    users: [],
    services: [...SEED_SERVICES],
    stylists: [...SEED_STYLISTS],
    bookings: [],
    seeded: false
  };
}

let mongoInitPromise: Promise<void> | null = null;

async function ensureMongoReady(): Promise<void> {
  if (!hasMongo()) return;
  if (!mongoInitPromise) {
    mongoInitPromise = (async () => {
      const db = await getDb();
      // Atomic double-booking prevention: unique partial index on active bookings
      // Note: MongoDB partialFilterExpression does not allow $ne, so we use $in
      await db.collection<Booking>('bookings').createIndex(
        { stylistId: 1, date: 1, timeSlot: 1 },
        {
          unique: true,
          partialFilterExpression: {
            status: { $in: ['Confirmed', 'Checked In', 'In Progress', 'Completed'] }
          },
          name: 'unique_active_stylist_slot'
        }
      );

      const serviceCount = await db.collection('services').countDocuments();
      if (serviceCount === 0) {
        await db.collection<SalonService>('services').insertMany(SEED_SERVICES);
      }
      const stylistCount = await db.collection('stylists').countDocuments();
      if (stylistCount === 0) {
        await db.collection<Stylist>('stylists').insertMany(SEED_STYLISTS);
      }
      const adminEmail = (process.env.ADMIN_EMAIL || 'admin@edgesalon.in').trim().toLowerCase();
      const existingAdmin = await db.collection<UserRecord>('users').findOne({ email: adminEmail });
      if (!existingAdmin) {
        const adminPass = process.env.ADMIN_PASSWORD || 'Admin@2026';
        await db.collection<UserRecord>('users').insertOne({
          id: 'usr_admin_edge',
          name: 'EDGE Admin',
          email: adminEmail,
          phone: '9900000000',
          role: 'admin',
          passwordHash: await hashPassword(adminPass),
          createdAt: new Date().toISOString()
        });
      }
    })().catch((err) => {
      mongoInitPromise = null;
      throw err;
    });
  }
  await mongoInitPromise;
}

async function ensureMemoryAdmin(): Promise<void> {
  const mem = g.__lumiereMem!;
  if (mem.seeded) return;
  const adminEmail = (process.env.ADMIN_EMAIL || 'admin@edgesalon.in').trim().toLowerCase();
  if (!mem.users.some((u) => u.email === adminEmail)) {
    const adminPass = process.env.ADMIN_PASSWORD || 'Admin@2026';
    mem.users.push({
      id: 'usr_admin_edge',
      name: 'EDGE Admin',
      email: adminEmail,
      phone: '9900000000',
      role: 'admin',
      passwordHash: await hashPassword(adminPass),
      createdAt: new Date().toISOString()
    });
  }
  mem.seeded = true;
}

// ---------- USERS ----------
export async function findUserByEmail(email: string): Promise<UserRecord | null> {
  const clean = email.trim().toLowerCase();
  if (hasMongo()) {
    await ensureMongoReady();
    const db = await getDb();
    return db.collection<UserRecord>('users').findOne({ email: clean }, { projection: { _id: 0 } });
  }
  await ensureMemoryAdmin();
  return g.__lumiereMem!.users.find((u) => u.email === clean) || null;
}

export async function findUserById(id: string): Promise<UserRecord | null> {
  if (hasMongo()) {
    await ensureMongoReady();
    const db = await getDb();
    return db.collection<UserRecord>('users').findOne({ id }, { projection: { _id: 0 } });
  }
  await ensureMemoryAdmin();
  return g.__lumiereMem!.users.find((u) => u.id === id) || null;
}

export async function createUser(user: UserRecord): Promise<UserRecord> {
  if (hasMongo()) {
    await ensureMongoReady();
    const db = await getDb();
    await db.collection<UserRecord>('users').insertOne({ ...user });
    return user;
  }
  await ensureMemoryAdmin();
  g.__lumiereMem!.users.push(user);
  return user;
}

export async function countCustomers(): Promise<number> {
  if (hasMongo()) {
    await ensureMongoReady();
    const db = await getDb();
    return db.collection<UserRecord>('users').countDocuments({ role: 'user' });
  }
  await ensureMemoryAdmin();
  return g.__lumiereMem!.users.filter((u) => u.role === 'user').length;
}

// ---------- SERVICES ----------
export async function listServices(): Promise<SalonService[]> {
  if (hasMongo()) {
    await ensureMongoReady();
    const db = await getDb();
    return db.collection<SalonService>('services').find({}, { projection: { _id: 0 } }).toArray();
  }
  return [...g.__lumiereMem!.services];
}

export async function createService(service: SalonService): Promise<SalonService> {
  if (hasMongo()) {
    await ensureMongoReady();
    const db = await getDb();
    await db.collection<SalonService>('services').insertOne({ ...service });
    return service;
  }
  g.__lumiereMem!.services.unshift(service);
  return service;
}

export async function updateService(id: string, patch: Partial<SalonService>): Promise<SalonService | null> {
  if (hasMongo()) {
    await ensureMongoReady();
    const db = await getDb();
    await db.collection<SalonService>('services').updateOne({ id }, { $set: patch });
    return db.collection<SalonService>('services').findOne({ id }, { projection: { _id: 0 } });
  }
  const idx = g.__lumiereMem!.services.findIndex((s) => s.id === id);
  if (idx === -1) return null;
  g.__lumiereMem!.services[idx] = { ...g.__lumiereMem!.services[idx], ...patch };
  return g.__lumiereMem!.services[idx];
}

export async function deleteService(id: string): Promise<boolean> {
  if (hasMongo()) {
    await ensureMongoReady();
    const db = await getDb();
    const res = await db.collection<SalonService>('services').deleteOne({ id });
    return res.deletedCount > 0;
  }
  const before = g.__lumiereMem!.services.length;
  g.__lumiereMem!.services = g.__lumiereMem!.services.filter((s) => s.id !== id);
  return g.__lumiereMem!.services.length < before;
}

// ---------- STYLISTS ----------
export async function listStylists(): Promise<Stylist[]> {
  if (hasMongo()) {
    await ensureMongoReady();
    const db = await getDb();
    return db.collection<Stylist>('stylists').find({}, { projection: { _id: 0 } }).toArray();
  }
  return [...g.__lumiereMem!.stylists];
}

// ---------- BOOKINGS ----------
export async function getBookedSlots(stylistId: string, date: string, excludeBookingId?: string): Promise<string[]> {
  if (hasMongo()) {
    await ensureMongoReady();
    const db = await getDb();
    const query: Record<string, unknown> = {
      stylistId,
      date,
      status: { $ne: 'Cancelled' }
    };
    if (excludeBookingId) query.id = { $ne: excludeBookingId };
    const docs = await db
      .collection<Booking>('bookings')
      .find(query, { projection: { _id: 0, timeSlot: 1 } })
      .toArray();
    return docs.map((d) => d.timeSlot);
  }
  return g.__lumiereMem!.bookings
    .filter(
      (b) =>
        b.stylistId === stylistId &&
        b.date === date &&
        b.status !== 'Cancelled' &&
        b.id !== excludeBookingId
    )
    .map((b) => b.timeSlot);
}

export async function insertBooking(booking: Booking): Promise<{ ok: true; booking: Booking } | { ok: false; conflict: true }> {
  if (hasMongo()) {
    await ensureMongoReady();
    const db = await getDb();
    try {
      await db.collection<Booking>('bookings').insertOne({ ...booking });
      return { ok: true, booking };
    } catch (err: unknown) {
      const code = (err as { code?: number })?.code;
      if (code === 11000) return { ok: false, conflict: true };
      throw err;
    }
  }
  const taken = g.__lumiereMem!.bookings.some(
    (b) =>
      b.stylistId === booking.stylistId &&
      b.date === booking.date &&
      b.timeSlot === booking.timeSlot &&
      b.status !== 'Cancelled'
  );
  if (taken) return { ok: false, conflict: true };
  g.__lumiereMem!.bookings.unshift(booking);
  return { ok: true, booking };
}

export async function listUserBookings(userId: string): Promise<Booking[]> {
  if (hasMongo()) {
    await ensureMongoReady();
    const db = await getDb();
    return db
      .collection<Booking>('bookings')
      .find({ userId }, { projection: { _id: 0 } })
      .sort({ createdAt: -1 })
      .toArray();
  }
  return g.__lumiereMem!.bookings
    .filter((b) => b.userId === userId)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function listAllBookings(): Promise<Booking[]> {
  if (hasMongo()) {
    await ensureMongoReady();
    const db = await getDb();
    return db
      .collection<Booking>('bookings')
      .find({}, { projection: { _id: 0 } })
      .sort({ createdAt: -1 })
      .toArray();
  }
  return [...g.__lumiereMem!.bookings].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export async function findBookingById(id: string): Promise<Booking | null> {
  if (hasMongo()) {
    await ensureMongoReady();
    const db = await getDb();
    return db.collection<Booking>('bookings').findOne({ id }, { projection: { _id: 0 } });
  }
  return g.__lumiereMem!.bookings.find((b) => b.id === id) || null;
}

export async function updateBooking(
  id: string,
  patch: Partial<Booking>
): Promise<{ ok: true; booking: Booking } | { ok: false; conflict?: boolean; notFound?: boolean }> {
  if (hasMongo()) {
    await ensureMongoReady();
    const db = await getDb();
    try {
      const res = await db.collection<Booking>('bookings').updateOne({ id }, { $set: patch });
      if (res.matchedCount === 0) return { ok: false, notFound: true };
      const updated = await db.collection<Booking>('bookings').findOne({ id }, { projection: { _id: 0 } });
      if (!updated) return { ok: false, notFound: true };
      return { ok: true, booking: updated };
    } catch (err: unknown) {
      const code = (err as { code?: number })?.code;
      if (code === 11000) return { ok: false, conflict: true };
      throw err;
    }
  }
  const idx = g.__lumiereMem!.bookings.findIndex((b) => b.id === id);
  if (idx === -1) return { ok: false, notFound: true };
  const candidate = { ...g.__lumiereMem!.bookings[idx], ...patch };
  if (candidate.status !== 'Cancelled') {
    const conflict = g.__lumiereMem!.bookings.some(
      (b) =>
        b.id !== id &&
        b.stylistId === candidate.stylistId &&
        b.date === candidate.date &&
        b.timeSlot === candidate.timeSlot &&
        b.status !== 'Cancelled'
    );
    if (conflict) return { ok: false, conflict: true };
  }
  g.__lumiereMem!.bookings[idx] = candidate;
  return { ok: true, booking: candidate };
}
