export type UserRole = 'user' | 'admin';

export type BookingStatus =
  | 'Confirmed'
  | 'Checked In'
  | 'In Progress'
  | 'Completed'
  | 'Cancelled';

export type ServiceCategory =
  | 'Hair'
  | 'Men & Kids'
  | 'Skin & Facial'
  | 'Bridal & Makeup'
  | 'Nails'
  | 'Spa & Rituals';

export interface UserRecord {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  passwordHash: string;
  createdAt: string;
}

export interface SafeUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  createdAt: string;
}

export interface SalonService {
  id: string;
  name: string;
  category: ServiceCategory;
  durationMin: number;
  price: number;
  description: string;
  image: string;
  featured?: boolean;
}

export interface Stylist {
  id: string;
  name: string;
  role: string;
  specialties: ServiceCategory[];
  experienceYears: number;
  rating: number;
  bio: string;
  image: string;
  workingDays: string;
}

export interface BookingStatusEvent {
  status: BookingStatus;
  note: string;
  updatedAt: string;
  updatedBy: string;
}

export interface Booking {
  id: string;
  bookingCode: string;
  userId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  serviceIds: string[];
  services: Array<{ id: string; name: string; durationMin: number; price: number }>;
  stylistId: string;
  stylistName: string;
  date: string; // YYYY-MM-DD
  timeSlot: string; // e.g. "11:00 AM"
  totalDurationMin: number;
  subtotal: number;
  gstAmount: number;
  totalAmount: number;
  notes: string;
  status: BookingStatus;
  statusHistory: BookingStatusEvent[];
  createdAt: string;
  updatedAt: string;
}

export interface ReviewItem {
  id: string;
  author: string;
  service: string;
  rating: number;
  comment: string;
  date: string;
}
