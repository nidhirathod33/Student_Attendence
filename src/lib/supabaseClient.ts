import { createClient, SupabaseClient, User } from "@supabase/supabase-js";

// Ensure environment variables exist
const supabaseUrl: string = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey: string = import.meta.env.VITE_SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error("Missing Supabase environment variables");
}

// Supabase client
export const supabase: SupabaseClient = createClient(
  supabaseUrl,
  supabaseAnonKey,
  {
    auth: {
      autoRefreshToken: true,
      persistSession: true,
      detectSessionInUrl: true,
    },
  }
);

// Type for profile fetch result
interface UserProfileResult<T = any> {
  user: User | null;
  profile: T | null;
  error: any;
}

// Helper function to get current user profile
export const getCurrentUserProfile = async (): Promise<UserProfileResult> => {
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return { user: null, profile: null, error: authError };
  }

  const userRole = user.user_metadata?.role as string | undefined;
  let profile = null;
  let error = null;

  try {
    if (userRole === "faculty") {
      const { data, error: profileError } = await supabase
        .from("faculty")
        .select("*")
        .eq("id", user.id)
        .single();
      profile = data;
      error = profileError;
    } else if (userRole === "student") {
      const { data, error: profileError } = await supabase
        .from("students")
        .select("*")
        .eq("id", user.id)
        .single();
      profile = data;
      error = profileError;
    } else if (userRole === "parent") {
      const { data, error: profileError } = await supabase
        .from("parents")
        .select("*")
        .eq("id", user.id)
        .single();
      profile = data;
      error = profileError;
    }
  } catch (err) {
    error = err;
  }

  return { user, profile, error };
};
