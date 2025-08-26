import React, { useState, useEffect, createContext, useContext } from "react";
import { supabase } from "../lib/supabaseClient";
const AuthContext = createContext(null);

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === null) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
};

const getCurrentUserProfile = async () => {
  try {
    console.log("getCurrentUserProfile called");
    const sessionResponse = await supabase.auth.getSession();
    console.log("Session response:", sessionResponse);
    const user = sessionResponse.data?.session?.user ?? null;

    if (!user) {
      console.log("No user in session");
      return { user: null, profile: null, error: null };
    }

    const role = user.user_metadata?.role;
    let profile = null;
    let error = null;

    if (role === "faculty") {
      const { data, error: e } = await supabase
        .from("faculty")
        .select("*")
        .eq("id", user.id)
        .single();
      profile = data;
      error = e;
    } else if (role === "student") {
      const { data, error: e } = await supabase
        .from("students")
        .select("*")
        .eq("id", user.id)
        .single();
      profile = data;
      error = e;
    } else if (role === "parent") {
      const { data, error: e } = await supabase
        .from("parents")
        .select("*")
        .eq("id", user.id)
        .single();
      profile = data;
      error = e;
    }

    if (error) throw error;
    return { user, profile, error: null };
  } catch (err) {
    console.error("getCurrentUserProfile error:", err);
    return { user: null, profile: null, error: err.message };
  }
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    console.log("AuthProvider useEffect running");
    let mounted = true;

    const initSession = async () => {
      console.log("Fetching initial session...");
      const { user, profile, error } = await getCurrentUserProfile();
      if (!mounted) return;
      console.log("Initial session result:", { user, profile, error });
      setUser(user);
      setProfile(profile);
      setError(error);
      setLoading(false);
    };

    initSession();

    const { data: authListener } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (!mounted) return;

        console.log("Auth state changed event:", event, "session:", session);

        if (session?.user) {
          const { user, profile, error } = await getCurrentUserProfile();
          if (!mounted) return;
          setUser(user);
          setProfile(profile);
          setError(error);
        } else {
          setUser(null);
          setProfile(null);
          setError(null);
        }
        setLoading(false);
      }
    );

    return () => {
      mounted = false;
      console.log("Unsubscribing auth listener");
      authListener?.subscription?.unsubscribe();
    };
  }, []);

  // Signup
  const signUp = async (email, password, userData) => {
    setLoading(true);
    setError(null);
    try {
      console.log("Signing up:", { email, role: userData.role });
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { role: userData.role, name: userData.name } },
      });
      if (authError) throw authError;

      if (authData.user) {
        let insertError = null;
        if (userData.role === "faculty") {
          const { error } = await supabase
            .from("faculty")
            .insert([{ id: authData.user.id, name: userData.name, email }]);
          insertError = error;
        } else if (userData.role === "student") {
          const { error } = await supabase.from("students").insert([
            {
              id: authData.user.id,
              roll_no: userData.rollNo,
              name: userData.name,
              standard: userData.standard,
              class: userData.class,
            },
          ]);
          insertError = error;
        } else if (userData.role === "parent") {
          const { error } = await supabase.from("parents").insert([
            {
              id: authData.user.id,
              name: userData.name,
              linked_student_roll: userData.studentRollNo,
              password_hash: "handled_by_supabase_auth",
            },
          ]);
          insertError = error;
        }
        if (insertError) {
          console.error("Profile insert failed:", insertError);
          await supabase.auth.signOut();
          throw insertError;
        }
        const { user, profile } = await getCurrentUserProfile();
        setUser(user);
        setProfile(profile);
      }
      return { data: authData, error: null };
    } catch (err) {
      console.error("signUp error:", err);
      setError(err.message);
      return { data: null, error: err };
    } finally {
      setLoading(false);
    }
  };

  // Signin
  const signIn = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      console.log("Signing in:", email);
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      return { data, error: null };
    } catch (err) {
      console.error("signIn error:", err);
      setError(err.message);
      return { data: null, error: err };
    } finally {
      setLoading(false);
    }
  };

  // Signout
  const signOut = async () => {
    setLoading(true);
    setError(null);
    try {
      await supabase.auth.signOut();
      setUser(null);
      setProfile(null);
      console.log("User signed out");
    } catch (err) {
      console.error("signOut error:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const value = {
    user,
    profile,
    loading,
    error,
    signUp,
    signIn,
    signOut,
    isAuthenticated: !!user,
  };

  console.log("AuthProvider state:", { user, profile, loading, error });

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
