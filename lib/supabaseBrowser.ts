import { createClient, SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_KEY, SUPABASE_URL } from "@/lib/supabase";

let client: SupabaseClient;
/** The one Supabase client the browser uses, made the first time it's needed. */
export const supabase = (): SupabaseClient => (client ??= createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { experimental: { passkey: true } } }));
