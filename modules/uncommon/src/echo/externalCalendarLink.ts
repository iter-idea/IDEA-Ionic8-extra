/*
 * The `state` of an external calendar's link (OAuth) is the calendar's id and a random value that the browser starting
 * the link keeps: the echo page binds an account only for a value its own browser kept, so that a crafted link can't
 * bind somebody else's account to a calendar of the user who opens it.
 */
const STORAGE_KEY_PREFIX = 'idea-external-calendar-link:';
const VALIDITY_MS = 60 * 60 * 1000;

/**
 * Start the link of an external calendar: the `state` to send to the external service.
 */
export const startExternalCalendarLink = (calendarId: string): string => {
  const nonce = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
  localStorage.setItem(STORAGE_KEY_PREFIX + calendarId, JSON.stringify({ nonce, expiresAt: Date.now() + VALIDITY_MS }));
  return `${calendarId}.${nonce}`;
};

/**
 * The calendar's id of a `state` that this browser started and that is still valid, once; otherwise `null`.
 */
export const endExternalCalendarLink = (state: string): string => {
  const separator = String(state ?? '').lastIndexOf('.');
  if (separator < 1) return null;
  const calendarId = state.slice(0, separator);
  const key = STORAGE_KEY_PREFIX + calendarId;
  let kept: { nonce: string; expiresAt: number };
  try {
    kept = JSON.parse(localStorage.getItem(key));
  } catch (_) {
    kept = null;
  }
  if (!kept || kept.nonce !== state.slice(separator + 1)) return null;
  localStorage.removeItem(key);
  return kept.expiresAt > Date.now() ? calendarId : null;
};
