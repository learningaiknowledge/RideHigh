# 🏰️ RideHigh.com - Adventure Tour Booking Platform

A high-performance, mobile-first, conversion-optimized PWA built with Next.js, TypeScript, Tailwind CSS, and Supabase.

## Tech Stack

| **Category** | **Stack** | **Notes** | 
| :--- | :--- | :--- | 
| **Frontend** | Next.js (App Router), TypeScript, Tailwind CSS | Mobile-first design, component-based. |
| **Backend/DB** | Supabase (PostgreSQL, Auth, Edge Functions, Storage) | Relational database core, Row Level Security (RLS). |
| **Payments** | Stripe, PayPal (stubs for Coinbase Commerce) | Managed via secure Edge Functions. |

## 🚀 Getting Started

1. **Install dependencies:**

   ```
   npm install
   
   ```

2. **Setup Environment Variables:**
    Copy the example file and fill in your secrets.

   ```
   cp .env.example .env.local
   # Fill in values in .env.local
   
   ```

3. **Setup Supabase:**
    Run the SQL scripts in your Supabase project (SQL Editor -> New Query):

   * `supabase/schema.sql`

   * `supabase/check_availability_lock.sql`

4. **Run locally:**

   ```
   npm run dev
   
   ```
