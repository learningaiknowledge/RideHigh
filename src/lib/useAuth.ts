// FILE: src/lib/useAuth.ts
// Custom hook to manage Supabase Authentication state and provide helper functions.

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { User, Session, Provider } from '@supabase/supabase-js';

// Define the shape of our authentication state
interface AuthState {
  user: User | null;
  session: Session | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (name: string, email: string, password: string) => Promise<void>;
  signInWithOAuth: (provider: Provider) => Promise<void>;
  signOut: () => Promise<void>;
}

export const useAuth = (): AuthState => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  // 1. Initial Load and State Listener
  useEffect(() => {
    // Fetches the initial session and sets up the listener for auth changes
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (_event, currentSession) => {
        setSession(currentSession);
        setUser(currentSession?.user ?? null);
        setLoading(false);
      }
    );

    // Initial check for session (important for server-side initial rendering logic, though this hook is client-side)
    supabase.auth.getSession().then(({ data: { session: initialSession } }) => {
        setSession(initialSession);
        setUser(initialSession?.user ?? null);
        setLoading(false);
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  // 2. Sign In Function (Email/Password)
  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw new Error(error.message);
  };

  // 3. Sign Up Function (Email/Password + Profile Creation)
  const signUp = async (name: string, email: string, password: string) => {
    const { data, error } = await supabase.auth.signUp({ 
        email, 
        password,
        // Optionally pass user metadata here, though profile creation is better handled via database trigger
        options: {
            data: { display_name: name }
        }
    });

    if (error) throw new Error(error.message);

    // In a production setup, we would rely on a Supabase trigger/Edge Function 
    // to automatically create a user_profile entry upon successful auth.
    if (data.user) {
        console.log("User signed up. Profile creation via trigger assumed.");
    }
  };

  // 4. Sign In with OAuth (Google)
  const signInWithOAuth = async (provider: Provider) => {
    const { error } = await supabase.auth.signInWithOAuth({
      provider: provider,
      options: {
        // Redirect to the current page after successful sign-in
        redirectTo: window.location.origin, 
      }
    });
    if (error) throw new Error(error.message);
  };

  // 5. Sign Out Function
  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw new Error(error.message);
  };

  return { user, session, loading, signIn, signUp, signInWithOAuth, signOut };
};