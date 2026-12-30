# Lumière Salon — Full-Stack Appointment Booking Platform

A luxury salon appointment booking platform built with **Next.js (App Router)**, **TypeScript**, **Tailwind CSS**, and **MongoDB Atlas**. Features real-time stylist slot availability, **atomic double-booking prevention**, JWT + bcrypt authentication, an **RBAC Admin Studio**, rescheduling/cancellations, and automated email confirmations.

## Tech Stack
- **Frontend:** Next.js 15, React 19, TypeScript, Tailwind CSS, Lucide Icons
- **Backend:** Next.js App Router API Routes, Zod Validation, JWT (httpOnly cookies), bcryptjs, Nodemailer
- **Database:** MongoDB Atlas (unique partial index preventing double-booking on `{ stylistId, date, timeSlot }`)

## Local Setup
```bash
npm install
cp .env.example .env.local   # Add optional MONGODB_URI & SMTP_*
npm run dev                  # Runs on http://localhost:3001
```

## Demo Admin Account
- **Email:** `admin@edgesalon.in`
- **Password:** `Admin@2026`

## Key Features
- Editorial landing page with signature rituals, master specialists, guest reviews, and FAQs
- Filterable Service Menu (`/services`) with live search & category chips
- **4-Step Interactive Booking Wizard (`/book`)** with real-time slot locking & 18% GST summary
- Customer **My Appointments (`/appointments`)** with live **Reschedule** modal & cancel flow
- **RBAC Admin Console (`/admin`)** with revenue KPIs, appointment workflow controls, and service CRUD
