// Kept in its own file (no other imports) so middleware.ts — which runs on
// the Edge runtime and can't load firebase-admin or next/headers — can read
// the cookie name without pulling in lib/firebase/session.ts.
export const SESSION_COOKIE_NAME = "cycle_bank_session";
