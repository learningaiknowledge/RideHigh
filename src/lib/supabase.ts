// FILE: src/lib/supabase.ts

import { createClient, SupabaseClient } from '@supabase/supabase-js';

// Load environment variables
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  // We use a console error instead of throwing to allow Next.js to build, 
  // but warn the developer if the environment is not configured.
  console.error("FATAL: Supabase URL and/or Anon Key are missing from environment variables.");
}

/**
 * Creates and exports a single Supabase client instance.
 * This client is suitable for use on both the client side and the server side
 * (in API routes or server components where RLS is managed by the user's session).
 */
export const supabase: SupabaseClient = createClient(
  supabaseUrl || 'http://localhost:54321', // Use fallback for type safety
  supabaseAnonKey || 'dummy_anon_key'
);

/**
 * Server-Side/Edge Function Client (Uses Service Role Key)
 * Use this only where you need to bypass RLS (e.g., Stripe webhooks, Admin tasks).
 * WARNING: Never expose the service role key to the client.
 */
export function getServiceRoleSupabaseClient(): SupabaseClient {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;

  if (!url || !serviceRoleKey) {
    throw new Error('Supabase Service Role Key or URL is missing.');
  }

  return createClient(url, serviceRoleKey, {
    auth: {
      persistSession: false, // Ensure session is not stored client-side
    },
  });
}