// ─── Service Registry ─────────────────────────────────────────────────────────
// This is the ONLY file you need to edit to swap integrations.
// Change the adapter import and re-export. No other files change.
//
// To use Supabase:    import from './adapters/supabase.adapter'
// To use Google Cal:  import from './adapters/google-calendar.adapter'

import { supabaseDbAdapter } from './adapters/supabase.adapter';
import { googleCalendarAdapter } from './adapters/google-calendar.adapter';
import { resendNotificationAdapter } from './adapters/resend.adapter';

// ─── Active Adapters ─────────────────────────────────────────────────────────
export const db = supabaseDbAdapter;
export const cal = googleCalendarAdapter;
export const notify = resendNotificationAdapter;

// ─── Re-export interfaces for convenience ────────────────────────────────────
export type { IDbService, ICalendarService, INotificationService } from './services/interfaces';
