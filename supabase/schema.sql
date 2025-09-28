-- FILE: supabase/schema.sql
-- Run this script in the Supabase SQL editor to set up the relational database structure.

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "moddatetime"; -- Useful for automatically updating updated_at columns

-- ---------------------------------------------------------------------------
-- 1. TOURS Table
-- ---------------------------------------------------------------------------
CREATE TABLE public.tours (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    title VARCHAR(255) NOT NULL,
    slug VARCHAR(255) UNIQUE NOT NULL, -- For SSG pages: /tours/[slug]
    summary TEXT,
    difficulty VARCHAR(50) NOT NULL, -- e.g., 'moderate', 'challenging'
    duration_days INTEGER NOT NULL,
    base_price NUMERIC(10, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL, -- e.g., 'USD'
    gallery TEXT[] NOT NULL DEFAULT '{}', -- Array of Storage URLs
    hero_video_url TEXT,
    itinerary JSONB NOT NULL DEFAULT '[]'::jsonb, -- Store complex itinerary as JSONB
    route_geojson JSONB,
    capacity INTEGER NOT NULL,
    seasonal_pricing_rules JSONB NOT NULL DEFAULT '[]'::jsonb,
    tags TEXT[] NOT NULL DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Index on slug for fast lookups (SSG/SEO)
CREATE UNIQUE INDEX tours_slug_idx ON public.tours (slug);

-- RLS: Public read access; only service role or admins can write
ALTER TABLE public.tours ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable read access for all users" ON public.tours FOR SELECT USING (true);
-- Write policies for admins will be handled via user roles/functions

-- ---------------------------------------------------------------------------
-- 2. AVAILABILITY Slots Table
-- ---------------------------------------------------------------------------
CREATE TABLE public.availability_slots (
    id BIGSERIAL PRIMARY KEY,
    tour_id UUID REFERENCES public.tours(id) ON DELETE CASCADE NOT NULL,
    slot_date DATE NOT NULL, -- YYYY-MM-DD
    seats_available INTEGER NOT NULL,
    price_override NUMERIC(10, 2),
    -- Concurrency lock mechanism
    locked_until TIMESTAMP WITH TIME ZONE,
    UNIQUE (tour_id, slot_date) -- Only one slot per tour per date
);

-- Index for quick lookups by date and tour
CREATE INDEX availability_tour_date_idx ON public.availability_slots (tour_id, slot_date);

-- RLS: Public read access; write/update strictly controlled by functions/triggers
ALTER TABLE public.availability_slots ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable read access for all users" ON public.availability_slots FOR SELECT USING (true);
CREATE POLICY "Deny all direct writes" ON public.availability_slots FOR ALL USING (auth.role() = 'service_role'); -- Edge functions use service role

-- ---------------------------------------------------------------------------
-- 3. BOOKINGS Table
-- ---------------------------------------------------------------------------
CREATE TABLE public.bookings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES auth.users(id), -- Nullable for guest bookings
    tour_id UUID REFERENCES public.tours(id) ON DELETE RESTRICT NOT NULL,
    slot_date DATE NOT NULL,
    travelers JSONB NOT NULL,
    price_total NUMERIC(10, 2) NOT NULL,
    currency VARCHAR(3) NOT NULL,
    payment_status VARCHAR(50) NOT NULL DEFAULT 'pending', -- 'pending'/'paid'/'failed'
    payment_provider_id TEXT, -- Stripe Payment Intent ID
    status VARCHAR(50) NOT NULL DEFAULT 'pending', -- 'pending'/'confirmed'/'cancelled'
    promo_code_used VARCHAR(50),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- RLS: Users can only see their own bookings; admins can see all
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own bookings" ON public.bookings FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Enable service role writes" ON public.bookings FOR ALL USING (auth.role() = 'service_role');
-- Guests can create, but confirmation requires function (service role)
CREATE POLICY "Allow authenticated inserts" ON public.bookings FOR INSERT WITH CHECK (auth.uid() IS NOT NULL OR user_id IS NULL);


-- ---------------------------------------------------------------------------
-- 4. USERS Table (Custom profile data, linking to auth.users)
-- ---------------------------------------------------------------------------
CREATE TABLE public.user_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE, -- Link to Supabase Auth user
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    phone VARCHAR(50),
    role VARCHAR(50) NOT NULL DEFAULT 'user', -- 'user' or 'admin'
    profile_pic TEXT, -- Storage URL
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Function to automatically create a user profile when a new user signs up
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.user_profiles (id, email, name)
  VALUES (NEW.id, NEW.email, NEW.raw_user_meta_data->>'full_name');
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger the function on new user sign-ups
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE PROCEDURE public.handle_new_user();

-- RLS: Users can only view/update their own profile; admins can manage all
ALTER TABLE public.user_profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users can view their own profile" ON public.user_profiles FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update their own profile" ON public.user_profiles FOR UPDATE USING (auth.uid() = id);
-- Admin policies handled by functions/service_role

-- ---------------------------------------------------------------------------
-- 5. SETTINGS Table (Feature Flags, Exchange Rates)
-- ---------------------------------------------------------------------------
CREATE TABLE public.settings (
    key VARCHAR(255) PRIMARY KEY,
    value JSONB NOT NULL
);
ALTER TABLE public.settings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable read access for all users" ON public.settings FOR SELECT USING (true);
-- Writes only for admins/service_role