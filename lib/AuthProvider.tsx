// /lib/AuthContext.tsx
"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import type { ReactNode } from "react";
import type { Session, User, AuthResponse } from "@supabase/supabase-js";
import supabase from "@/lib/supabaseClient";

// Define the shape of the authentication context
type AuthContextType = {
  user: User | null; // currently logged-in user or null if not logged in
  session: Session | null; // current Supabase session object
  loading: boolean; // whether auth state is initializing
  // signUp returns AuthResponse
  signUp: (email: string, password: string) => Promise<AuthResponse>;
  // signInWithPassword returns AuthResponse
  signIn: (email: string, password: string) => Promise<AuthResponse>;
  signInWithGoogle: () => Promise<void>; // function to log in via Google OAuth
  signOut: () => Promise<void>; // function to log out user
};

// Create the authentication context
const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Custom hook to use auth context in any component
export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider"); // ensures hook is used within provider
  return ctx;
};

// AuthProvider component wraps the app and provides auth state & functions
export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [session, setSession] = useState<Session | null>(null); // store current session
  const [user, setUser] = useState<User | null>(null); // store logged-in user
  const [loading, setLoading] = useState(true); // loading state while initializing

  // Initialize session and listen for auth state changes
  useEffect(() => {
    let mounted = true;

    // Fetch current session on mount
    async function init() {
      const { data } = await supabase.auth.getSession(); // get current session from Supabase
      if (!mounted) return;
      setSession(data.session ?? null); // update session state
      setUser(data.session?.user ?? null); // update user state
      setLoading(false); // done loading
    }

    init();

    // Subscribe to auth state changes (login/logout)
    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, newSession) => {
        setSession(newSession ?? null); // update session state on change
        setUser(newSession?.user ?? null); // update user state on change
      }
    );

    // Cleanup subscription when component unmounts
    return () => {
      mounted = false;
      listener.subscription.unsubscribe();
    };
  }, []);

  // Register a new user with email and password
  const signUp = async (email: string, password: string) => {
    return supabase.auth.signUp({ email, password });
  };

  // Log in with email and password
  const signIn = async (email: string, password: string) => {
    return supabase.auth.signInWithPassword({ email, password });
  };

  // Sign in with Google OAuth
  const signInWithGoogle = async () => {
    await supabase.auth.signInWithOAuth({ provider: "google" }); // triggers redirect
  };

  // Log out the current user
  const signOut = async () => {
    await supabase.auth.signOut();
    // The onAuthStateChange listener will automatically update session & user state
  };

  // Value provided to all components consuming this context
  const value: AuthContextType = {
    user,
    session,
    loading,
    signUp,
    signIn,
    signInWithGoogle,
    signOut,
  };

  // Provide auth context to children
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
