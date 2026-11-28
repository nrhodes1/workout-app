/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Supabase project URL. Leave unset to run without cloud backup. */
  readonly VITE_SUPABASE_URL?: string;
  /** Supabase anon (public) key. Safe in the browser: row-level security protects the data. */
  readonly VITE_SUPABASE_ANON_KEY?: string;
}

interface ImportMetaEnv {
  /** Public half of the push key pair (npm run vapid). Leave unset to switch reminders off. */
  readonly VITE_VAPID_PUBLIC_KEY?: string;
}
