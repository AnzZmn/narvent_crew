import { createClient } from "@supabase/supabase-js";
import { AppState } from "react-native";

import "react-native-url-polyfill/auto";
import "expo-sqlite/localStorage/install";

const SupabaseUrl = process.env.EXPO_PUBLIC_SUPABASE_URL;
const SupabasePublishableKey = process.env.EXPO_PUBLIC_SUPABASE_KEY;

export const supabase = createClient(SupabaseUrl, SupabasePublishableKey, {
  auth: {
    storage: localStorage,
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
  },
});

AppState.addEventListener("change", (state) => {
  if (state === "active") {
    supabase.auth.stopAutoRefresh();
  } else {
    supabase.auth.stopAutoRefresh();
  }
});
