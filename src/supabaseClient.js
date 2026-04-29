import { createClient } from '@supabase/supabase-js';

const SUPABASE_URL = "https://mlcafxdhctqybjheuyyu.supabase.co";
const SUPABASE_KEY = "sb_publishable_HihOMRkq_bUFPaPtgN5aqA_Ht07wnIG";

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
