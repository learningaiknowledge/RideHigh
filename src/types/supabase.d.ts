/**
 * ====================================================================
 * Supabase Data Models (Interfaces for strong typing)
 * Note: Uses snake_case to match PostgreSQL table column names
 * ====================================================================
 */

// --- Tour Model (public.tours) ---

export interface ItineraryDay {
  day: number;
  title: string;
  text: string;
  image_url?: string;
}

export interface SeasonalPricingRule {
  start_date: string; // YYYY-MM-DD
  end_date: string;   // YYYY-MM-DD
  multiplier: number;
  name: string;
}

export interface Tour {
  id: string; // UUID
  title: string;
  slug: string;
  summary: string;
  difficulty: 'easy' | 'moderate' | 'challenging' | 'expert';
  duration_days: number;
  base_price: number;
  currency: 'USD' | 'EUR' | 'CAD' | 'GBP';
  gallery: string[]; // Supabase Storage URLs
  hero_video_url?: string;
  itinerary: ItineraryDay[]; // JSONB
  route_geojson?: any; // JSONB (GeoJSON object)
  capacity: number;
  seasonal_pricing_rules: SeasonalPricingRule[]; // JSONB
  tags: string[];
  created_at: string; // TIMESTAMP WITH TIME ZONE (ISO string)
  updated_at: string;
}

// --- Availability Model (public.availability_slots) ---

export interface AvailabilitySlot {
  id: number;
  tour_id: string; // UUID
  slot_date: string; // YYYY-MM-DD
  seats_available: number;
  price_override?: number;
  locked_until?: string; // TIMESTAMP WITH TIME ZONE (ISO string)
}

// --- Booking Model (public.bookings) ---

export interface Traveler {
  name: string;
  email: string;
  phone?: string;
  is_primary: boolean;
}

export interface Booking {
  id: string; // UUID
  user_id: string | null; // UUID (Nullable for guest bookings)
  tour_id: string;
  slot_date: string; // YYYY-MM-DD
  travelers: Traveler[]; // JSONB
  price_total: number;
  currency: string;
  payment_status: 'pending' | 'paid' | 'failed' | 'refunded';
  payment_provider_id?: string;
  status: 'pending' | 'confirmed' | 'cancelled';
  promo_code_used?: string;
  created_at: string;
  updated_at: string;
}

// --- User Profile Model (public.user_profiles) ---

export interface UserProfile {
  id: string; // UUID (Matches auth.users.id)
  name: string;
  email: string;
  phone?: string;
  role: 'user' | 'admin';
  profile_pic?: string; // Supabase Storage URL
  created_at: string;
  updated_at: string;
}